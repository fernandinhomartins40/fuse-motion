// Fontes da marca: todo o acervo sem serifa do Google Fonts (licença OFL). O catálogo vem do Google e fica guardado;
// a fonte escolhida baixa uma vez para <DADOS>/fontes e é copiada para public/fontes do vídeo (render sem internet).
import { copyFileSync, existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DADOS, gravarJson, lerJson } from "./config.js";

/** As que vêm no molde (molde/public/fontes): valem sem internet. */
export const EMBUTIDAS = ["Anton", "Inter", "JetBrains Mono"];
const CATALOGO = join(DADOS, "fontes-google.json");
const PASTA = join(DADOS, "fontes");
const SEMANA = 7 * 86400_000;
// O Google só manda woff2 para navegador moderno.
const NAVEGADOR = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

interface Familia { family: string; category: string; stroke: string | null; subsets: string[]; isNoto?: boolean; popularity: number; fonts: Record<string, unknown>; axes: { tag: string; min: number; max: number }[] }
export interface Fonte { nome: string; pesos: string } // pesos: "100..900" (variável) ou "400;700"

/** Só sem serifa: sans, display sem serifa e monoespaçada sem serifa; nada manuscrito. Com alfabeto latino. */
export function filtrarCatalogo(lista: Familia[]): Fonte[] {
  return lista
    .filter((f) => f.category !== "Handwriting" && f.stroke !== "Serif" && f.stroke !== "Slab Serif" && (f.category === "Sans Serif" || f.category === "Monospace" || f.stroke === "Sans Serif"))
    .filter((f) => f.subsets.includes("latin") && (!f.isNoto || f.family === "Noto Sans"))
    .sort((a, b) => a.popularity - b.popularity)
    .map((f) => {
      const w = f.axes.find((a) => a.tag === "wght");
      const fixos = Object.keys(f.fonts).filter((k) => /^\d+$/.test(k));
      return { nome: f.family, pesos: w ? `${w.min}..${w.max}` : fixos.join(";") || "400" };
    });
}

let lista: Fonte[] = existsSync(CATALOGO) ? lerJson<Fonte[]>(CATALOGO) : [];
/** Busca o catálogo no Google uma vez por semana. Sem internet fica o guardado (ou só as embutidas). */
export async function atualizarFontes(): Promise<void> {
  if (lista.length && existsSync(CATALOGO) && Date.now() - statSync(CATALOGO).mtimeMs < SEMANA) return;
  try {
    const r = await fetch("https://fonts.google.com/metadata/fonts", { signal: AbortSignal.timeout(15_000) });
    const novas = filtrarCatalogo(((await r.json()) as { familyMetadataList: Familia[] }).familyMetadataList);
    if (novas.length > 100) gravarJson(CATALOGO, (lista = novas));
  } catch {
    /* fica o que tinha */
  }
}
export const nomesDasFontes = (): string[] => [...new Set([...EMBUTIDAS, ...lista.map((f) => f.nome)])];

const pastaDa = (nome: string) => join(PASTA, nome.replace(/[^\w]+/g, "-").toLowerCase());
export type Face = [familia: string, arquivo: string, descritores: { weight?: string; unicodeRange?: string }];

/** Baixa a fonte (latin e latin-ext) uma vez. Devolve as faces, com arquivos relativos à pasta dela. */
async function baixar(nome: string): Promise<Face[]> {
  const pasta = pastaDa(nome);
  const indice = join(pasta, "faces.json");
  if (existsSync(indice)) return lerJson<Face[]>(indice);
  const f = lista.find((x) => x.nome === nome);
  if (!f) throw new Error("Fonte fora do catálogo.");
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${encodeURIComponent(nome).replace(/%20/g, "+")}:wght@${f.pesos}&display=swap`, { headers: { "user-agent": NAVEGADOR }, signal: AbortSignal.timeout(20_000) })).text();
  const faces: Face[] = [];
  mkdirSync(pasta, { recursive: true });
  for (const [, subset, bloco] of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]+)\}/g)) {
    if (subset !== "latin" && subset !== "latin-ext") continue;
    if (/font-style:\s*italic/.test(bloco)) continue;
    const url = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/.exec(bloco)?.[1];
    if (!url) continue;
    const peso = /font-weight:\s*([\d ]+);/.exec(bloco)?.[1].trim();
    const arquivo = `${subset}-${(peso ?? "400").replace(/ /g, "-")}.woff2`;
    const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
    if (!r.ok) throw new Error(`Falha ao baixar a fonte ${nome}.`);
    writeFileSync(join(pasta, arquivo), Buffer.from(await r.arrayBuffer()));
    faces.push([nome, arquivo, { weight: peso, unicodeRange: /unicode-range:\s*([^;]+);/.exec(bloco)?.[1].trim() }]);
  }
  if (!faces.length) throw new Error(`O Google não mandou a fonte ${nome}.`);
  gravarJson(indice, faces);
  return faces;
}

/**
 * Deixa as fontes da marca dentro do vídeo: copia os arquivos para public/fontes/google e escreve
 * public/fontes/marca.json, que src/fontes.ts carrega junto com as embutidas.
 */
export async function fontesNoProjeto(pastaProjeto: string, nomes: string[]): Promise<void> {
  const destino = join(pastaProjeto, "public", "fontes", "google");
  const faces: Face[] = [];
  for (const nome of new Set(nomes.filter((n) => !EMBUTIDAS.includes(n)))) {
    const origem = pastaDa(nome);
    for (const [familia, arquivo, d] of await baixar(nome)) {
      const pasta = join(destino, origem.split(/[\\/]/).at(-1)!);
      mkdirSync(pasta, { recursive: true });
      copyFileSync(join(origem, arquivo), join(pasta, arquivo));
      faces.push([familia, `google/${origem.split(/[\\/]/).at(-1)}/${arquivo}`, d]);
    }
  }
  mkdirSync(join(pastaProjeto, "public", "fontes"), { recursive: true });
  gravarJson(join(pastaProjeto, "public", "fontes", "marca.json"), faces);
}
