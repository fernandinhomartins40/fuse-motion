// Render final no próprio PC: Remotion -> MP4, depois o áudio é masterizado (-16 dB RMS com limitador suave),
// como nos scripts de masterização usados nos vídeos anteriores.
import { execFile, spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { OFICINA, pastaProjeto } from "./config.js";

const BIN = () => join(OFICINA, "node_modules", "@remotion", "compositor-win32-x64-msvc");
const ffmpeg = (args: string[]) => promisify(execFile)(join(BIN(), "ffmpeg.exe"), ["-loglevel", "error", "-y", ...args], { windowsHide: true, maxBuffer: 1 << 26 });

/** Ganho até o alvo de RMS e limitador suave (linear até 0,7, curva tanh até 0,89). Amostras em -1..1, no lugar. */
export function masterizar(a: Float64Array, alvoDb = -16, teto = 0.89, joelho = 0.7): void {
  let soma = 0;
  for (const x of a) soma += x * x;
  const rmsDb = 20 * Math.log10(Math.sqrt(soma / Math.max(1, a.length)) + 1e-12);
  const ganho = 10 ** ((alvoDb - rmsDb) / 20);
  for (let i = 0; i < a.length; i++) {
    const v = a[i] * ganho;
    const m = Math.abs(v);
    a[i] = m > joelho ? Math.sign(v) * (joelho + (teto - joelho) * Math.tanh((m - joelho) / (teto - joelho))) : v;
  }
}

export async function masterizarVideo(bruto: string, final: string): Promise<void> {
  // O ffmpeg que vem com o Remotion não grava PCM cru: WAV de 16 bits, e as amostras são trocadas dentro do bloco "data".
  const wav = bruto.replace(/\.mp4$/, ".wav");
  await ffmpeg(["-i", bruto, "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", wav]);
  const b = readFileSync(wav);
  const inicio = b.indexOf("data", 12) + 8;
  if (inicio < 8) throw new Error("O áudio do vídeo veio num formato inesperado.");
  const a = new Float64Array(Math.floor((b.length - inicio) / 2));
  for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(inicio + i * 2) / 32768;
  masterizar(a);
  for (let i = 0; i < a.length; i++) b.writeInt16LE(Math.round(a[i] * 32767), inicio + i * 2);
  writeFileSync(wav, b);
  await ffmpeg(["-i", bruto, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", final]);
  rmSync(wav, { force: true });
}

/** Renderiza o vídeo. aoAvancar recebe o quadro atual e o total. Devolve o caminho do MP4 final. */
export function renderizar(id: string, aoAvancar: (quadro: number, total: number) => void, sinal: AbortSignal): Promise<string> {
  const pasta = pastaProjeto(id);
  const out = join(pasta, "out");
  mkdirSync(out, { recursive: true });
  const bruto = join(out, "video-bruto.mp4");
  const final = join(out, `${id}.mp4`);
  return new Promise((ok, falha) => {
    const cli = join(OFICINA, "node_modules", "@remotion", "cli", "remotion-cli.js");
    const args = [cli, "render", join(pasta, "src", "index.ts"), "Video", bruto, `--public-dir=${join(pasta, "public")}`, "--gl=angle", "--codec=h264", "--crf=18", "--audio-bitrate=192k"];
    const proc = spawn(process.execPath, args, { cwd: pasta, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
    const aoParar = () => proc.kill();
    sinal.addEventListener("abort", aoParar, { once: true });
    let erro = "";
    const ler = (d: Buffer) => {
      const t = d.toString();
      for (const m of t.matchAll(/(\d+)\/(\d+)/g)) aoAvancar(Number(m[1]), Number(m[2]));
      erro = (erro + t).slice(-2000);
    };
    proc.stdout.on("data", ler);
    proc.stderr.on("data", ler);
    proc.on("error", falha);
    proc.on("close", async (codigo) => {
      sinal.removeEventListener("abort", aoParar);
      if (sinal.aborted) return falha(new Error("Render parado."));
      if (codigo !== 0) return falha(new Error(`O render falhou: ${erro.trim().split("\n").slice(-4).join(" ")}`));
      try {
        await masterizarVideo(bruto, final);
        rmSync(bruto, { force: true });
        ok(final);
      } catch (e) {
        falha(e as Error);
      }
    });
  });
}
