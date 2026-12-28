// Tipos e chamadas ao servidor local (src/servidor.ts).
export interface Estilo { id: string; nome: string; categoria: string; resumo: string; pacote?: string; liberado: boolean }
export interface Pacote { id: string; nome: string; preco: number; resumo: string; comprado: boolean }
export interface Conta { id: string; nome: string; provedor: "claude" | "codex" | "antigravity"; logado: boolean; email?: string; plano?: string }
/** Ids das contas; sem roteiro = a mesma da animação, sem revisor = sem revisão, sem imagens = nenhuma imagem gerada. */
export interface Equipe { roteiro?: string; autor: string; revisor?: string; imagens?: string }
/** Licença anual (src/licenca.ts). */
export interface Licenca { exigida: boolean; ativa: boolean; email?: string; licencaAte?: string; validoAte?: string; erro?: string }

export interface Estado {
  versao: string;
  versaoNova?: { versao: string; link: string };
  oficina: "pronta" | "instalando" | "erro";
  erroOficina?: string;
  previa: string;
  contas: Conta[];
  equipe: Equipe;
  chaves: { elevenlabs: boolean; openai: boolean; higgsfield: boolean };
  vozPadrao: { elevenlabs: string; openai: string };
  estilos: Estilo[];
  pacotes: Pacote[];
  galeria: string; // pasta das prévias no site: <id>.mp4 e <id>.webp
  fontes: string[]; // nomes do Google Fonts sem serifa (src/fontes.ts)
  projetos: { id: string; nome: string; estilo: string; video: boolean; marcaId?: string }[];
  marcas: MarcaSalva[];
}
/** Marca de cliente guardada na biblioteca (src/marcas.ts). */
export interface MarcaSalva { id: string; nome: string; cores: { principal: string; clara: string; escura: string; fundo: string }; logo?: string; videos: number }

export interface Projeto {
  id: string;
  nome: string;
  estilo: string;
  marca: { nome: string; site: string; cores: { principal: string; clara: string; escura: string; fundo: string }; regras: string; fontes: { titulos: string; textos: string }; sobre?: string; tipos?: Record<string, "tela" | "produto" | "foto"> };
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: Equipe;
  cenas: boolean[]; // uma por cena, true = a IA já criou; vazio = ainda não gerado
  video?: string;
  legenda?: string;
  marcaId?: string;
  videos: { arquivo: string; segundos: number; fala?: { de: number; ate: number; texto: string }[] }[]; // vídeos gravados pelo dono
  telas: string[];
  logos: string[];
  segundos: number[];
  trabalhando: boolean;
}
export type Agente = "roteiro" | "voz" | "autor" | "imagens" | "clipes" | "revisor" | "render";
export type Evento =
  | { tipo: "etapa"; agente: Agente; status: "trabalhando" | "feito" | "erro"; frase: string }
  | { tipo: "log"; agente: Agente; texto: string; arquivo?: string }
  | { tipo: "mensagem"; agente: Agente | "dono"; texto: string; naFila?: boolean }
  | { tipo: "cena"; n: number; ativa: boolean; pronta: boolean }
  | { tipo: "plano"; cenas: string[] }
  | { tipo: "legenda"; texto: string }
  | { tipo: "codigo"; arquivo: string; texto: string }
  | { tipo: "parcial"; agente: Agente; texto: string }
  | { tipo: "permissao"; id: string; agente: Agente; ferramenta: string; resumo: string }
  | { tipo: "permissaoRespondida"; id: string }
  | { tipo: "render"; quadro: number; total: number }
  | { tipo: "fim"; ok: boolean; erro?: string; video?: string }
  | { tipo: "aoVivo"; trabalhando: boolean };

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
