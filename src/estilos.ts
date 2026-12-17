// Estilos da galeria: o catálogo vem do site (site/estilos/estilos.json), sem versão nova do app. Sem internet vale a
// última cópia baixada e, na falta dela, a que foi embutida no app. A "direcao" vai para a IA montar as cenas.
// As prévias (<id>.mp4 e <id>.webp) saem de previas/gerar.mjs.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { DADOS, enderecoSite, gravarJson, lerJson } from "./config.js";
// direcao explica o estilo; codigo é a animação dele (previas/extrair.mjs): é com os dois que a IA acerta o visual.
import codigos from "../site/estilos/codigo.json" with { type: "json" };
import embutidos from "../site/estilos/estilos.json" with { type: "json" };
import pacotesEmbutidos from "../site/estilos/pacotes.json" with { type: "json" };
import { pedirAoSite } from "./licenca.js";

export interface Estilo {
  id: string;
  nome: string;
  categoria: string;
  resumo: string;
  direcao: string; // vazia nos premium ainda não comprados: o texto só vem do servidor para quem comprou
  pacote?: string;
}
export interface Pacote { id: string; nome: string; preco: number; resumo: string }

const COPIA = join(DADOS, "estilos.json");

/** Confere o que veio de fora: o id vira endereço de arquivo e a direção vai para o pedido da IA. */
export function lerCatalogo(dado: unknown): Estilo[] {
  const texto = (v: unknown, max: number) => typeof v === "string" && v.trim() !== "" && v.length <= max;
  const ids = new Set<string>();
  return (Array.isArray(dado) ? dado : []).filter((e): e is Estilo => {
    const premium = e?.pacote !== undefined;
    const ok = !!e && texto(e.id, 40) && /^[a-z0-9-]+$/.test(e.id) && !ids.has(e.id) && texto(e.nome, 60) && texto(e.categoria, 30) && texto(e.resumo, 200) &&
      (premium ? texto(e.pacote, 30) && e.direcao === undefined : texto(e.direcao, 4000));
    if (ok) ids.add(e.id);
    return ok;
  }).map((e) => ({ ...e, direcao: e.direcao ?? "" }));
}

const guardados = (): Estilo[] => {
  try {
    return lerCatalogo(lerJson(COPIA));
  } catch {
    return []; // ainda não baixou
  }
};
let atuais = guardados();
if (!atuais.length) atuais = lerCatalogo(embutidos);

// Premium: direções dos pacotes que esta licença comprou, guardadas para usar sem internet.
const PREMIUM = join(DADOS, "premium.json");
const PACOTES = join(DADOS, "pacotes.json");
let comprados: { pacotes: string[]; estilos: { id: string; direcao: string; codigo?: string }[] } = existsSync(PREMIUM) ? lerJson(PREMIUM) : { pacotes: [], estilos: [] };
let pacotes: Pacote[] = existsSync(PACOTES) ? lerJson(PACOTES) : pacotesEmbutidos;

const direcaoPremium = (id: string) => comprados.estilos.find((x) => x.id === id && typeof x.direcao === "string")?.direcao;
export const estilos = (): Estilo[] => atuais.map((e) => (e.pacote ? { ...e, direcao: direcaoPremium(e.id) ?? "" } : e));
/** A animação do estilo, para a IA ler. Nunca é executada pelo app. Vazia: premium não comprado ou estilo novo do site. */
export const codigoDoEstilo = (id: string): string => comprados.estilos.find((x) => x.id === id)?.codigo ?? (codigos as Record<string, string>)[id] ?? "";
export const liberado = (e: Estilo) => !e.pacote || !!direcaoPremium(e.id);
export const estiloPorId = (id: string) => estilos().find((e) => e.id === id && liberado(e)) ?? estilos()[0];
export const listarPacotes = () => pacotes.map((p) => ({ ...p, comprado: comprados.pacotes.includes(p.id) }));

/** Pergunta ao site quais pacotes esta licença tem e baixa as direções deles. Sem licença ou sem internet, fica o que tinha. */
export async function atualizarPremium(): Promise<void> {
  const r = await pedirAoSite<{ pacotes?: string[]; estilos?: { id: string; direcao: string; codigo?: string }[] }>("/api/estilos-premium", {}).catch(() => undefined);
  if (!r || !Array.isArray(r.pacotes) || !Array.isArray(r.estilos)) return;
  comprados = { pacotes: r.pacotes.map(String), estilos: r.estilos.filter((x) => typeof x?.id === "string" && typeof x.direcao === "string" && x.direcao.length <= 4000 && (x.codigo === undefined || (typeof x.codigo === "string" && x.codigo.length <= 40_000))) };
  gravarJson(PREMIUM, comprados);
}

/** Busca o catálogo no site. Sem internet ou com resposta estranha, fica o que já tinha. */
export async function atualizarEstilos(): Promise<void> {
  try {
    const r = await fetch(`${enderecoSite()}/estilos/estilos.json`, { signal: AbortSignal.timeout(4000) });
    const novos = r.ok ? lerCatalogo(await r.json()) : [];
    if (!novos.length) return;
    atuais = novos;
    gravarJson(COPIA, novos);
    const p = await fetch(`${enderecoSite()}/estilos/pacotes.json`, { signal: AbortSignal.timeout(4000) }).then((x) => x.json()).catch(() => undefined);
    if (Array.isArray(p) && p.every((x) => typeof x?.id === "string" && typeof x.nome === "string" && typeof x.preco === "number")) gravarJson(PACOTES, (pacotes = p));
  } catch {
    /* tenta de novo na próxima vez */
  }
}

