// O que a IA recebe para entender o estilo e conferir o próprio trabalho: a animação de verdade do estilo da galeria
// (src/estilo/referencia.tsx), fotos do vídeo dele (estilo/quadro-N.jpg) e fotos das cenas prontas (revisao/).
import { execFile, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { DADOS, enderecoSite, OFICINA, pastaProjeto } from "./config.js";
import { codigoDoEstilo, estiloPorId } from "./estilos.js";

const ffmpeg = (args: string[]) => promisify(execFile)(join(OFICINA, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffmpeg.exe"), ["-v", "error", "-y", ...args], { windowsHide: true });
const fotosDe = (dir: string) => (existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(".jpg")).sort() : []);

/** Fotos do vídeo da galeria, guardadas para os próximos vídeos do mesmo estilo. Sem internet: nenhuma. */
async function quadrosDoEstilo(id: string): Promise<string> {
  const dir = join(DADOS, "estilos", id);
  if (fotosDe(dir).length >= 5) return dir;
  const r = await fetch(`${enderecoSite()}/estilos/${id}.mp4`, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`vídeo do estilo: ${r.status}`);
  mkdirSync(dir, { recursive: true });
  const mp4 = join(dir, "video.mp4");
  writeFileSync(mp4, Buffer.from(await r.arrayBuffer()));
  // Toda prévia tem 6 s: abertura, meio e fecho.
  for (const [i, s] of [0.35, 1.2, 2.5, 3.4, 5.2].entries()) await ffmpeg(["-ss", String(s), "-i", mp4, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4", join(dir, `quadro-${i + 1}.jpg`)]);
  rmSync(mp4, { force: true });
  return dir;
}

/** Põe na pasta do vídeo o material do estilo escolhido. Devolve o que conseguiu. */
export async function prepararEstilo(id: string, estilo: string): Promise<{ codigo: boolean; quadros: string[] }> {
  const pasta = pastaProjeto(id), e = estiloPorId(estilo), codigo = codigoDoEstilo(e.id);
  const fotos = join(pasta, "estilo");
  rmSync(fotos, { recursive: true, force: true });
  rmSync(join(pasta, "src", "estilo"), { recursive: true, force: true });
  if (codigo) {
    mkdirSync(join(pasta, "src", "estilo"), { recursive: true });
    writeFileSync(join(pasta, "src", "estilo", "referencia.tsx"), codigo);
  }
  try {
    const origem = await quadrosDoEstilo(e.id);
    cpSync(origem, fotos, { recursive: true });
  } catch {
    /* sem internet na primeira vez deste estilo: a animação e a direção já bastam */
  }
  return { codigo: !!codigo, quadros: fotosDe(fotos) };
}

export interface Fotografada { cena: number; total: number; fotos: { nome: string; quadro: number }[]; erro?: string }

/** Fotografa todas as cenas em revisao/. Uma cena com erro volta com o erro, para a IA corrigir. */
export function fotografar(id: string, sinal: AbortSignal): Promise<Fotografada[]> {
  return new Promise((ok, falha) => {
    const proc = spawn(process.execPath, [join(OFICINA, "fotos.mjs"), pastaProjeto(id), join(pastaProjeto(id), "revisao")], { cwd: OFICINA, windowsHide: true, env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" } });
    const parar = () => proc.kill();
    sinal.addEventListener("abort", parar, { once: true });
    let saida = "", erro = "";
    proc.stdout.on("data", (d) => (saida += d));
    proc.stderr.on("data", (d) => (erro = (erro + d).slice(-1500)));
    proc.on("error", falha);
    proc.on("close", () => {
      sinal.removeEventListener("abort", parar);
      if (sinal.aborted) return falha(new Error("Parado."));
      const lista = saida.split("\n").flatMap((l) => {
        try {
          const c = JSON.parse(l);
          return typeof c?.cena === "number" ? [c as Fotografada] : [];
        } catch {
          return [];
        }
      });
      if (lista.length) ok(lista);
      else falha(new Error(erro.trim().split("\n").slice(0, 6).join(" ") || "As cenas não abriram."));
    });
  });
}
