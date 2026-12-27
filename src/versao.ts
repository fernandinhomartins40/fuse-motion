// Aviso de versão nova: compara a versão instalada com a última Release. Só avisa; quem baixa e instala é o dono.
import { join } from "node:path";
import { lerJson, RAIZ } from "./config.js";
import { licencaExigida } from "./licenca.js";

const RELEASES = "https://github.com/fernandinhomartins40/fuse-motion/releases/latest";
const INSTALADOR = `${RELEASES}/download/Fusemotion-Setup.exe`;

export const VERSAO = lerJson<{ version: string }>(join(RAIZ, "package.json")).version;

const partes = (v: string) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number);
/** "v0.10.0" é mais nova que "0.9.2". Versão em formato estranho nunca é mais nova. */
export function maisNova(outra: string, atual: string): boolean {
  const a = partes(outra), b = partes(atual);
  if (!a || !b) return false;
  const i = a.findIndex((n, k) => n !== b[k]);
  return i >= 0 && a[i] > b[i];
}

let nova: { versao: string; link: string } | undefined;
export const versaoNova = () => nova;

/** O endereço "latest" redireciona para a página da última versão (…/tag/v0.8.4). Sem internet, não avisa. */
export async function procurarVersao(buscar: typeof fetch = fetch, atual = VERSAO, instalado = licencaExigida()): Promise<void> {
  if (!instalado) return; // no desenvolvimento a versão do package.json não é a de verdade
  try {
    const r = await buscar(RELEASES, { method: "HEAD", redirect: "manual", signal: AbortSignal.timeout(10_000) });
    const tag = /\/tag\/(v\d+\.\d+\.\d+)$/.exec(r.headers.get("location") ?? "")?.[1];
    if (tag) nova = maisNova(tag, atual) ? { versao: tag.slice(1), link: INSTALADOR } : undefined;
  } catch {
    /* tenta de novo na próxima vez */
  }
}
