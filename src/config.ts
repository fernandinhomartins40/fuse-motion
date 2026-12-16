// Pastas, contas do Claude e do Codex e projetos de vídeo.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmdirSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Provedor } from "./motores/contrato.js";
import { motorClaude } from "./motores/claude.js";
import { motorCodex } from "./motores/codex.js";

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

export function gravarJson(arquivo: string, dado: unknown): void {
  mkdirSync(dirname(arquivo), { recursive: true });
  const temp = `${arquivo}.${process.pid}.tmp`;
  writeFileSync(temp, JSON.stringify(dado, null, 2) + "\n", "utf8");
  renameSync(temp, arquivo);
}
export const lerJson = <T>(arquivo: string): T => JSON.parse(readFileSync(arquivo, "utf8").replace(/^﻿/, ""));

// ---------- Contas do Claude Code e do Codex neste PC ----------

export interface Conta {
  id: string;
  nome: string;
  pasta: string;
  provedor: Provedor;
  logado: boolean;
}

const logado = (c: { id: string; pasta: string; provedor: Provedor }) => {
  const login = (c.provedor === "claude" ? motorClaude : motorCodex).arquivoLogin(c);
  return login ? existsSync(login) : false; // só a existência do arquivo, nunca o conteúdo
};

/**
 * Contas que já existem no PC: as pastas padrão (~/.claude, ~/.codex) e, se houver, as contas cadastradas no
 * Fuseco (%APPDATA%\codefuse\config\perfis.json). Só nomes e pastas, nunca credenciais.
 */
export function contasDoPc(): Conta[] {
  const casa = process.env.USERPROFILE || homedir();
  const lista: Omit<Conta, "logado">[] = [
    { id: "claude", nome: "Claude", pasta: join(casa, ".claude"), provedor: "claude" },
    { id: "codex", nome: "Codex", pasta: join(casa, ".codex"), provedor: "codex" },
  ];
  const perfis = join(process.env.FUSECO_DADOS || join(process.env.APPDATA ?? join(casa, "AppData", "Roaming"), "codefuse"), "config", "perfis.json");
  if (existsSync(perfis))
    for (const p of lerJson<{ id: string; nome: string; pasta: string; provedor?: Provedor }[]>(perfis)) {
      const provedor = p.provedor ?? "claude";
      const pasta = expandirCaminho(p.pasta);
      if (provedor !== "claude" && provedor !== "codex") continue;
      const igual = lista.findIndex((c) => c.pasta.toLowerCase() === pasta.toLowerCase());
      const conta = { id: p.id, nome: p.nome.replace(/\s+/g, " "), pasta, provedor };
      if (igual >= 0) lista[igual] = conta; // o nome dado lá é melhor que "Claude"
      else lista.push(conta);
    }
  return lista.map((c) => ({ ...c, logado: logado(c) }));
}

// ---------- Projetos de vídeo ----------

export interface Marca {
  nome: string;
  site: string;
  cores: { principal: string; clara: string; escura: string; fundo: string };
  regras: string; // ex.: "nunca fonte com serifa"
  fontes: { titulos: string; textos: string }; // só sem serifa: FONTES em estilos.ts
}

export interface Projeto {
  id: string;
  nome: string;
  criadoEm: number;
  estilo: string; // id em estilos.ts
  marca: Marca;
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: { roteiro?: string; autor: string; revisor?: string }; // ids de contasDoPc
  sessoes?: Record<string, string>; // conta -> conversa, para o ajuste continuar de onde parou
  video?: string; // último MP4 pronto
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

/** Grava o projeto e o que o vídeo lê: src/marca.json e roteiro.json. */
export function salvarProjeto(p: Projeto): void {
  const pasta = pastaProjeto(p.id);
  gravarJson(arquivoProjeto(p.id), p);
  gravarJson(join(pasta, "src", "marca.json"), { nome: p.marca.nome, site: p.marca.site, cores: p.marca.cores, fontes: p.marca.fontes });
  gravarJson(join(pasta, "roteiro.json"), { falas: p.roteiro.falas, pronuncia: p.roteiro.pronuncia });
}

export function criarProjeto(nome: string, padrao: Omit<Projeto, "id" | "nome" | "criadoEm">): Projeto {
  const id = idDoNome(nome, existsSync(OFICINA) ? readdirSync(OFICINA) : []);
  cpSync(MOLDE, pastaProjeto(id), { recursive: true });
  const p: Projeto = { id, nome, criadoEm: Date.now(), ...padrao };
  salvarProjeto(p);
  return p;
}
