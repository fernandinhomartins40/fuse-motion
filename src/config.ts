// Pastas e projetos de vídeo. As contas de IA ficam em contas.ts.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmdirSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Cria a pasta e devolve o caminho sem nome curto do Windows (FULANO~1): o Vite recusa qualquer caminho com "~". */
export function nomeLongo(pasta: string): string {
  mkdirSync(pasta, { recursive: true });
  return realpathSync.native(pasta);
}
/** Onde ficam os projetos e a oficina. O app do Windows aponta para %APPDATA%\fuse-motion. */
export const DADOS = nomeLongo(process.env.MOTION_DADOS || join(RAIZ, "data"));
/** Pasta com um node_modules para todos os vídeos (Remotion, Player, Vite); cada vídeo é uma subpasta. */
export const OFICINA = join(DADOS, "oficina");
/** Arquivos que o app instalado leva fora do asar (molde, oficina com node_modules). No desenvolvimento, a própria pasta. */
export const RECURSOS = process.env.MOTION_RECURSOS || RAIZ;
export const MOLDE = join(RECURSOS, "molde");

export function ehAtalho(caminho: string): boolean {
  try {
    return lstatSync(caminho).isSymbolicLink();
  } catch {
    return false;
  }
}

/** Faz `link` apontar para `alvo` (junction no Windows, sem precisar de administrador); refaz se apontava para outro lugar. */
export function ligarAtalho(alvo: string, link: string): void {
  if (ehAtalho(link)) {
    if (resolve(readlinkSync(link)) === resolve(alvo)) return;
    rmdirSync(link);
  }
  symlinkSync(alvo, link, "junction");
}

export function expandirCaminho(caminho: string): string {
  return caminho
    .replace(/%([^%]+)%/g, (_, nome) => process.env[nome] ?? process.env[nome.toUpperCase()] ?? (nome.toUpperCase() === "USERPROFILE" ? homedir() : ""))
    .replace(/^~(?=$|[\\/])/, homedir());
}

/** Tenta de novo (até 3 s, no padrão) enquanto o Windows diz que o arquivo está em uso. */
export function esperarArquivos(fazer: () => void, tentativas = 10, pausa = 300): void {
  for (let i = 1; ; i++) {
    try {
      return fazer();
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code;
      if (i >= tentativas || (codigo !== "EPERM" && codigo !== "EBUSY" && codigo !== "EACCES")) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, pausa);
    }
  }
}

export function gravarJson(arquivo: string, dado: unknown): void {
  mkdirSync(dirname(arquivo), { recursive: true });
  const temp = `${arquivo}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(dado, null, 2) + "\n", "utf8");
  try {
    // A prévia ou o antivírus pode estar lendo o arquivo: no Windows a troca falha por um instante.
    esperarArquivos(() => renameSync(temp, arquivo), 150, 20);
  } catch (e) {
    rmSync(temp, { force: true });
    throw e;
  }
}
/** Site do Fusemotion: login da licença e catálogo de estilos. */
export const enderecoSite = (): string => (process.env.MOTION_LICENCAS || lerJson<{ fusemotion?: { licencas?: string } }>(join(RAIZ, "package.json")).fusemotion?.licencas || "").replace(/\/$/, "");
export const lerJson = <T>(arquivo: string): T => JSON.parse(readFileSync(arquivo, "utf8").replace(/^﻿/, ""));

// ---------- Projetos de vídeo ----------

export interface Marca {
  nome: string;
  site: string;
  cores: { principal: string; clara: string; escura: string; fundo: string };
  regras: string; // ex.: "nunca fonte com serifa"
  fontes: { titulos: string; textos: string }; // só sem serifa: FONTES em estilos.ts
  sobre?: string; // o que a marca faz e para quem: base do roteiro
  tipos?: Record<string, TipoImagem>; // o que é cada arquivo de public/telas; sem tipo = a IA olha e decide
}
export const TIPOS_IMAGEM = ["tela", "produto", "foto"] as const;
export type TipoImagem = (typeof TIPOS_IMAGEM)[number];

export interface Projeto {
  id: string;
  nome: string;
  criadoEm: number;
  estilo: string; // id em estilos.ts
  marca: Marca;
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: { roteiro?: string; autor: string; revisor?: string; imagens?: string }; // ids de contas.ts; imagens só ChatGPT
  sessoes?: Record<string, string>; // conta -> conversa, para o ajuste continuar de onde parou
  video?: string; // último MP4 pronto
  legenda?: string; // texto do post nas redes, escrito pela IA no fim da geração
  marcaId?: string; // marca do cliente na biblioteca (marcas.ts)
}

export const pastaProjeto = (id: string) => join(OFICINA, id);
const arquivoProjeto = (id: string) => join(pastaProjeto(id), "fuse-motion.json");

/** Nome da pasta: minúsculas sem acento, com número se já existir. */
export function idDoNome(nome: string, existentes: string[]): string {
  const base =
    nome.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "video";
  const usados = new Set(existentes.concat(["node_modules"]));
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

/** Relê e grava só os campos dados: o dono pode ter mudado o projeto enquanto a IA trabalhava. */
export function atualizarProjeto(id: string, campos: Partial<Projeto>): void {
  const p = lerProjeto(id);
  if (p) salvarProjeto({ ...p, ...campos });
}

export function listarProjetos(): Projeto[] {
  if (!existsSync(OFICINA)) return [];
  return readdirSync(OFICINA)
    .filter((n) => existsSync(arquivoProjeto(n)))
    .map((n) => lerJson<Projeto>(arquivoProjeto(n)))
    .sort((a, b) => b.criadoEm - a.criadoEm);
}

export function lerProjeto(id: string): Projeto | undefined {
  if (!/^[a-z0-9-]+$/.test(id) || !existsSync(arquivoProjeto(id))) return undefined;
  const p = lerJson<Projeto>(arquivoProjeto(id));
  p.marca.fontes ??= { titulos: "Anton", textos: "Inter" }; // projetos da primeira versão
  return p;
}

/** Durações das falas (src/narracao.json), para os tempos do roteiro. */
export function segundosDasFalas(id: string): number[] {
  const arquivo = join(pastaProjeto(id), "src", "narracao.json");
  return existsSync(arquivo) ? lerJson<{ segundos: number[] }>(arquivo).segundos : [];
}

/** Tela de exemplo do molde (vídeos antigos guardam cópia em public/telas): não é do dono, nunca aparece como dele. */
export const deExemplo = (arquivo: string): boolean => {
  const exemplo = join(MOLDE, "public", "exemplo", basename(arquivo));
  return existsSync(exemplo) && statSync(exemplo).size === statSync(arquivo).size;
};
/** Arquivos que o dono enviou: "telas" (fotos, telas, produtos) ou "marca" (logo). */
export const arquivosDoDono = (id: string, pasta: "telas" | "marca"): string[] => imagensDaPasta(join(pastaProjeto(id), "public", pasta));
export function imagensDaPasta(dir: string): string[] {
  return existsSync(dir) ? readdirSync(dir).filter((n) => /\.(png|jpe?g|webp|svg)$/i.test(n) && !deExemplo(join(dir, n))) : [];
}

/** As imagens do dono com o que cada uma é, telas do app primeiro (o celular do molde usa as primeiras). */
export function imagensDoDono(p: Projeto): { nome: string; tipo?: TipoImagem }[] {
  const lista = arquivosDoDono(p.id, "telas").map((nome) => ({ nome, tipo: p.marca.tipos?.[nome] }));
  return [...lista.filter((i) => i.tipo === "tela"), ...lista.filter((i) => i.tipo !== "tela")];
}

/** Grava o projeto e o que o vídeo lê: src/marca.json (com a logo e as imagens do dono) e roteiro.json. */
export function salvarProjeto(p: Projeto): void {
  const pasta = pastaProjeto(p.id);
  gravarJson(arquivoProjeto(p.id), p);
  const logo = arquivosDoDono(p.id, "marca")[0];
  gravarJson(join(pasta, "src", "marca.json"), { nome: p.marca.nome, site: p.marca.site, cores: p.marca.cores, fontes: p.marca.fontes, logo: logo ? `marca/${logo}` : "", telas: imagensDoDono(p).map((i) => `telas/${i.nome}`) });
  gravarJson(join(pasta, "roteiro.json"), { falas: p.roteiro.falas, pronuncia: p.roteiro.pronuncia });
}

export function criarProjeto(nome: string, padrao: Omit<Projeto, "id" | "nome" | "criadoEm">): Projeto {
  const id = idDoNome(nome, existsSync(OFICINA) ? readdirSync(OFICINA) : []);
  cpSync(MOLDE, pastaProjeto(id), { recursive: true });
  const p: Projeto = { id, nome, criadoEm: Date.now(), ...padrao };
  salvarProjeto(p);
  return p;
}
