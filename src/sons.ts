// Biblioteca de sons (trilhas e efeitos CC0, montada por sons/montar.mjs). O catálogo vai junto com o app; cada som
// fica no release "sons-v1" do GitHub e baixa uma vez para <DADOS>/sons quando a IA usa. A IA não baixa nada: ela só
// escreve 'biblioteca/<id>.mp3' no código, e o app copia o arquivo para public/audio/biblioteca do vídeo.
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import catalogo from "../sons/catalogo.json" with { type: "json" };
import { DADOS, gravarJson } from "./config.js";

export interface Som { id: string; tipo: string; grupo: string; titulo?: string; descricao: string; segundos: number; autor: string; fonte: string; licenca: string }
export const SONS = catalogo as Som[];
const RELEASE = "https://github.com/fernandinhomartins40/fuse-motion/releases/download/sons-v1/";
const CACHE = join(DADOS, "sons");
const USO = /biblioteca\/([a-z0-9-]+)\.mp3/g;

/** O que a IA lê no prompt: as trilhas uma por linha e os efeitos por grupo. A lista inteira vai em sons.json. */
export function resumoDosSons(): string {
  const trilhas = SONS.filter((s) => s.tipo === "trilha").map((s) => `  ${s.id}: ${s.descricao} (${Math.round(s.segundos)} s)`);
  const grupos = new Map<string, Som[]>();
  for (const s of SONS.filter((x) => x.tipo === "efeito")) grupos.set(s.grupo, [...(grupos.get(s.grupo) ?? []), s]);
  // Ids por prefixo ("whoosh-1 a whoosh-16, whoosh-largo-1 a whoosh-largo-3"): a IA nunca inventa um que não existe.
  const faixas = (l: Som[]) => {
    const por = new Map<string, number[]>();
    for (const s of l) {
      const [, prefixo, n] = /^(.*)-(\d+)$/.exec(s.id) ?? [, s.id, "1"];
      por.set(prefixo!, [...(por.get(prefixo!) ?? []), Number(n)]);
    }
    return [...por].map(([pr, ns]) => (ns.length === 1 ? `${pr}-${ns[0]}` : `${pr}-${Math.min(...ns)} a ${pr}-${Math.max(...ns)}`)).join(", ");
  };
  const efeitos = [...grupos].map(([, l]) => `  ${faixas(l)}: ${l[0].descricao} (${Math.min(...l.map((x) => x.segundos)).toFixed(1)} a ${Math.max(...l.map((x) => x.segundos)).toFixed(1)} s)`);
  return [`Trilhas:`, ...trilhas, `Efeitos:`, ...efeitos].join("\n");
}

/** Vai em todo pedido do chat: a conversa da IA pode ter começado antes da biblioteca existir. */
export const REGRA_SONS = `Sons: a biblioteca CC0 do Fusemotion tem ${SONS.filter((s) => s.tipo === "trilha").length} trilhas e ${SONS.filter((s) => s.tipo === "efeito").length} efeitos, listados em sons.json (id, grupo, descrição, segundos). Trilha e som de corte ficam em src/sons.ts (TRILHA = 'biblioteca/<id>.mp3'); nas cenas, efeitos: [[quadro, 'biblioteca/<id>.mp3', volume]]. Escreva só o id da lista: o app copia o arquivo para public/audio/biblioteca sozinho, sem você baixar nada.`;

/** Os ids de som da biblioteca escritos no código do vídeo. */
export function sonsUsados(pasta: string): string[] {
  const src = join(pasta, "src");
  if (!existsSync(src)) return [];
  const ids = new Set<string>();
  for (const f of readdirSync(src, { recursive: true }) as string[]) {
    if (!/\.(tsx?|json)$/.test(f)) continue;
    for (const m of readFileSync(join(src, f), "utf8").matchAll(USO)) ids.add(m[1]);
  }
  return [...ids];
}

async function noCache(id: string): Promise<string> {
  const arquivo = join(CACHE, `${id}.mp3`);
  if (existsSync(arquivo)) return arquivo;
  mkdirSync(CACHE, { recursive: true });
  const r = await fetch(RELEASE + `${id}.mp3`, { signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`O som ${id} não baixou (${r.status}).`);
  writeFileSync(`${arquivo}.parte`, Buffer.from(await r.arrayBuffer()));
  renameSync(`${arquivo}.parte`, arquivo); // download pela metade nunca vira som
  return arquivo;
}

/**
 * Deixa dentro do vídeo cada som da biblioteca que o código usa (render e prévia sem internet depois) e grava
 * sons.json com a lista inteira, para a IA consultar. Devolve os ids que não existem na biblioteca.
 */
export async function sonsNoProjeto(pasta: string): Promise<string[]> {
  gravarJson(join(pasta, "sons.json"), SONS.map(({ id, grupo, titulo, descricao, segundos }) => ({ id, grupo, titulo, descricao, segundos })));
  const destino = join(pasta, "public", "audio", "biblioteca");
  const faltam: string[] = [];
  for (const id of sonsUsados(pasta)) {
    if (!SONS.some((s) => s.id === id)) {
      faltam.push(id);
      continue;
    }
    if (existsSync(join(destino, `${id}.mp3`))) continue;
    mkdirSync(destino, { recursive: true });
    copyFileSync(await noCache(id), join(destino, `${id}.mp3`));
  }
  return faltam;
}
