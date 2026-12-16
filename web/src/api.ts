// Tipos e chamadas ao servidor local (src/servidor.ts).
export interface Estilo { id: string; nome: string; categoria: "produto" | "tipografia" | "3d"; fonte: string; resumo: string; direcao: string }
export interface Conta { id: string; nome: string; provedor: "claude" | "codex"; logado: boolean }
/** Licença anual (src/licenca.ts). */
export interface Licenca { exigida: boolean; ativa: boolean; email?: string; licencaAte?: string; validoAte?: string; erro?: string }

export interface Estado {
  oficina: "pronta" | "instalando" | "erro";
  erroOficina?: string;
  previa: string;
  contas: Conta[];
  chaves: { elevenlabs: boolean; openai: boolean };
  vozPadrao: { elevenlabs: string; openai: string };
  estilos: Estilo[];
  fontes: { titulos: string[]; textos: string[] };
  projetos: { id: string; nome: string; estilo: string; video: boolean }[];
}
export interface Projeto {
  id: string;
  nome: string;
  estilo: string;
  marca: { nome: string; site: string; cores: { principal: string; clara: string; escura: string; fundo: string }; regras: string; fontes: { titulos: string; textos: string } };
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: { roteiro?: string; autor: string; revisor?: string };
  video?: string;
  telas: string[];
  logos: string[];
  segundos: number[];
  trabalhando: boolean;
}
export type Agente = "roteiro" | "voz" | "autor" | "revisor" | "render";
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
  // O passe venceu no meio do uso: recarrega para cair na tela de login.
  if (r.status === 401 && j.licenca) location.reload();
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

/** Endereço de um arquivo do projeto no servidor da prévia (public/...). */
export const arquivoPublico = (e: Estado, p: { id: string }, caminho: string) => `${e.previa}/${p.id}/public/${caminho}`;

/** Segundos em mm:ss. */
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
