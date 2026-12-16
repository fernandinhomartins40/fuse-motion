// Estilos da galeria: o catálogo vem do site (site/estilos/estilos.json), sem versão nova do app. Sem internet vale a
// última cópia baixada e, na falta dela, a que foi embutida no app. A "direcao" vai para a IA montar as cenas.
// As prévias (<id>.mp4 e <id>.webp) saem de previas/gerar.mjs.
import { join } from "node:path";
import { DADOS, enderecoSite, gravarJson, lerJson } from "./config.js";
import embutidos from "../site/estilos/estilos.json" with { type: "json" };

export interface Estilo {
  id: string;
  nome: string;
  categoria: string;
  resumo: string;
  direcao: string;
}

const COPIA = join(DADOS, "estilos.json");

/** Confere o que veio de fora: o id vira endereço de arquivo e a direção vai para o pedido da IA. */
export function lerCatalogo(dado: unknown): Estilo[] {
  const texto = (v: unknown, max: number) => typeof v === "string" && v.trim() !== "" && v.length <= max;
  const ids = new Set<string>();
  return (Array.isArray(dado) ? dado : []).filter((e): e is Estilo => {
    const ok = !!e && texto(e.id, 40) && /^[a-z0-9-]+$/.test(e.id) && !ids.has(e.id) && texto(e.nome, 60) && texto(e.categoria, 30) && texto(e.resumo, 200) && texto(e.direcao, 4000);
    if (ok) ids.add(e.id);
    return ok;
  });
}

const guardados = (): Estilo[] => {
  try {
    return lerCatalogo(lerJson(COPIA));
  } catch {
    return []; // ainda não baixou
  }
};
let atuais = guardados();
if (!atuais.length) atuais = embutidos;

export const estilos = () => atuais;
export const estiloPorId = (id: string) => atuais.find((e) => e.id === id) ?? atuais[0];

/** Busca o catálogo no site. Sem internet ou com resposta estranha, fica o que já tinha. */
export async function atualizarEstilos(): Promise<void> {
  try {
    const r = await fetch(`${enderecoSite()}/estilos/estilos.json`, { signal: AbortSignal.timeout(4000) });
    const novos = r.ok ? lerCatalogo(await r.json()) : [];
    if (!novos.length) return;
    atuais = novos;
    gravarJson(COPIA, novos);
  } catch {
    /* tenta de novo na próxima vez */
  }
}

/** Fontes que o vídeo carrega (molde/public/fontes). Nunca fonte com serifa. */
export const FONTES = { titulos: ["Anton", "Inter", "JetBrains Mono"], textos: ["Inter", "JetBrains Mono"] };
