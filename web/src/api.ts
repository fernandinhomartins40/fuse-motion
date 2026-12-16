// Tipos e chamadas ao servidor local (src/servidor.ts).
export interface Estilo { id: string; nome: string; fonte: string; resumo: string; direcao: string }
export interface Conta { id: string; nome: string; provedor: "claude" | "codex"; logado: boolean }
export interface Estado {
  oficina: "pronta" | "instalando" | "erro";
  erroOficina?: string;
  previa: string;
  contas: Conta[];
  chaves: { elevenlabs: boolean; openai: boolean };
  vozPadrao: { elevenlabs: string; openai: string };
  estilos: Estilo[];
  projetos: { id: string; nome: string; estilo: string; video: boolean }[];
}
export interface Projeto {
  id: string;
  nome: string;
  estilo: string;
  marca: { nome: string; site: string; cores: { principal: string; clara: string; escura: string; fundo: string }; regras: string };
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: { autor: string; revisor?: string };
  video?: string;
  telas: string[];
  logos: string[];
  trabalhando: boolean;
}
export type Agente = "voz" | "autor" | "revisor" | "render";
export type Evento =
  | { tipo: "etapa"; agente: Agente; status: "trabalhando" | "feito" | "erro"; frase: string }
  | { tipo: "log"; agente: Agente; texto: string; arquivo?: string }
  | { tipo: "arquivo"; agente: Agente; arquivo: string }
  | { tipo: "parcial"; agente: Agente; texto: string }
  | { tipo: "permissao"; id: string; agente: Agente; ferramenta: string; resumo: string }
  | { tipo: "permissaoRespondida"; id: string }
  | { tipo: "render"; quadro: number; total: number }
  | { tipo: "fim"; ok: boolean; erro?: string; video?: string };

export async function api<T = unknown>(caminho: string, metodo = "GET", corpo?: unknown): Promise<T> {
  const r = await fetch(`/api${caminho}`, {
    method: metodo,
    headers: corpo === undefined ? undefined : { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.erro ?? `Erro ${r.status}`);
  return j as T;
}

/** Arquivo -> base64 sem o prefixo data:. */
export const emBase64 = (f: File) =>
  new Promise<string>((ok, falha) => {
    const l = new FileReader();
    l.onload = () => ok(String(l.result).split(",")[1] ?? "");
    l.onerror = () => falha(l.error);
    l.readAsDataURL(f);
  });
