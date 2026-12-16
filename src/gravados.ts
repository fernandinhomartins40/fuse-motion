// Vídeos que o dono gravou (public/videos): a IA corta as pausas e erros e põe o motion por cima.
// Para ela decidir os cortes, cada vídeo ganha a duração e a fala com tempos em videos.json (na pasta do projeto).
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { gravarJson, lerJson, OFICINA } from "./config.js";
import type { Ouvido, Transcritor } from "./transcricao.js";

const rodar = promisify(execFile);
// O Remotion já traz ffmpeg e ffprobe (o mesmo do render): nada para instalar no PC do cliente.
const binario = (nome: string) => join(OFICINA, "node_modules", "@remotion", "compositor-win32-x64-msvc", `${nome}.exe`);
const TRECHO = 25; // segundos por vez na transcrição: o modelo erra menos e não estoura a memória
const MAX_SEGUNDOS = 20 * 60;

export const EXTENSOES = /\.(mp4|mov|m4v|webm)$/i;
export interface Frase { de: number; ate: number; texto: string }
export interface Gravado { arquivo: string; segundos: number; fala?: Frase[]; quadros?: string[] }

/**
 * Junta os pedaços de palavra (o espaço no começo marca palavra nova) em frases com início e fim.
 * Frase nova depois de ponto, de pausa maior que 0,6 s ou a cada 14 palavras.
 */
export function frases({ tokens, tempos }: Pick<Ouvido, "tokens" | "tempos">, desloc = 0): Frase[] {
  const lista: Frase[] = [];
  let atual: Frase | undefined;
  let palavras = 0;
  tokens.forEach((tk, i) => {
    const t = tempos[i] + desloc;
    const novaPalavra = tk.startsWith(" ") || !atual;
    const pausa = atual && i > 0 && tempos[i] - tempos[i - 1] > 0.6;
    if (!atual || (novaPalavra && (pausa || palavras >= 14))) {
      if (atual) lista.push(atual);
      atual = { de: t, ate: t, texto: "" };
      palavras = 0;
    }
    atual.texto += tk;
    // A palavra vai até a próxima começar, sem atravessar uma pausa: aí termina 0,4 s depois de começar.
    const proxima = tempos[i + 1];
    atual.ate = (proxima !== undefined && proxima - tempos[i] <= 0.6 ? proxima : tempos[i] + 0.4) + desloc;
    if (novaPalavra) palavras++;
    if (/[.!?]$/.test(tk)) {
      lista.push(atual);
      atual = undefined;
    }
  });
  if (atual) lista.push(atual);
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return lista.map((f) => ({ de: r2(f.de), ate: r2(f.ate), texto: f.texto.trim() })).filter((f) => f.texto);
}

async function duracao(arquivo: string): Promise<number> {
  const { stdout } = await rodar(binario("ffprobe"), ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arquivo], { windowsHide: true });
  return Math.round(Number(stdout.trim()) * 100) / 100 || 0;
}

/** Som do vídeo em 16 kHz mono (o que o modelo ouve), um trecho por vez. */
async function trechoDeSom(arquivo: string, de: number, segundos: number): Promise<Float32Array> {
  // O ffmpeg do Remotion só escreve WAV (16 bits): o som começa depois do bloco "data" do cabeçalho.
  const { stdout } = await rodar(binario("ffmpeg"), ["-v", "error", "-ss", String(de), "-t", String(segundos), "-i", arquivo, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-f", "wav", "pipe:1"], { encoding: "buffer", maxBuffer: 64 * 1024 * 1024, windowsHide: true });
  const inicio = stdout.indexOf("data");
  const dados = stdout.subarray(inicio < 0 ? 44 : inicio + 8);
  const amostras = new Float32Array(Math.floor(dados.length / 2));
  for (let i = 0; i < amostras.length; i++) amostras[i] = dados.readInt16LE(i * 2) / 32768;
  return amostras;
}

/** Mede e transcreve os vídeos da pasta e grava videos.json. Sem o modelo de voz baixado, só a duração. */
export async function analisarGravados(pasta: string, transcritor: Transcritor): Promise<Gravado[]> {
  const dir = join(pasta, "public", "videos");
  const arquivos = existsSync(dir) ? readdirSync(dir).filter((n) => EXTENSOES.test(n)) : [];
  // O que já foi medido e transcrito não se refaz: só os vídeos novos.
  const indice = join(pasta, "videos.json");
  const anterior = new Map<string, Gravado>(existsSync(indice) ? lerJson<Gravado[]>(indice).map((g) => [g.arquivo, g]) : []);
  const lista: Gravado[] = [];
  for (const arquivo of arquivos) {
    const caminho = join(dir, arquivo);
    const g: Gravado = anterior.get(arquivo) ?? { arquivo, segundos: await duracao(caminho) };
    // Três fotos do vídeo (começo, meio e fim) para a IA ver onde está a pessoa antes de pôr texto por cima.
    if (!g.quadros) {
      mkdirSync(join(pasta, "quadros"), { recursive: true });
      g.quadros = [];
      for (const [i, t] of [0.15, 0.5, 0.85].entries()) {
        const foto = `quadros/${arquivo.replace(/\.\w+$/, "")}-${i + 1}.jpg`;
        await rodar(binario("ffmpeg"), ["-v", "error", "-y", "-ss", String(g.segundos * t), "-i", caminho, "-frames:v", "1", "-vf", "scale=540:-2", "-q:v", "4", join(pasta, foto)], { windowsHide: true })
          .then(() => g.quadros!.push(foto), () => {});
      }
    }
    if (!g.fala && transcritor.estadoModelo().estado === "pronto") {
      g.fala = [];
      for (let de = 0; de < Math.min(g.segundos, MAX_SEGUNDOS); de += TRECHO) g.fala.push(...frases(await transcritor.ouvir(await trechoDeSom(caminho, de, TRECHO)), de));
    }
    lista.push(g);
  }
  gravarJson(join(pasta, "videos.json"), lista);
  return lista;
}
