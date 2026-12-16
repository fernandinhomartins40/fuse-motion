// Pastas, contas (lidas do Fuseco) e projetos de vídeo.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Provedor } from "./motores/contrato.js";
import { motorClaude } from "./motores/claude.js";
import { motorCodex } from "./motores/codex.js";

export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
/** Onde ficam os projetos e a oficina. O app do Windows aponta para %APPDATA%\fuseco-motion. */
export const DADOS = process.env.MOTION_DADOS || join(RAIZ, "data");
/** Pasta com um node_modules para todos os vídeos (Remotion, Player, Vite); cada vídeo é uma subpasta. */
export const OFICINA = join(DADOS, "oficina");
export const MOLDE = join(RAIZ, "molde");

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

// ---------- Contas: as mesmas do Fuseco ----------

export interface Conta {
  id: string;
  nome: string;
  pasta: string;
  provedor: Provedor;
  logado: boolean;
}

/** perfis.json do Fuseco: app instalado (%APPDATA%\codefuse) ou FUSECO_DADOS. Só lê nomes e pastas, nunca credenciais. */
export function contasDoFuseco(): Conta[] {
  const base = process.env.FUSECO_DADOS || join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "codefuse");
  const arquivo = join(base, "config", "perfis.json");
  if (!existsSync(arquivo)) return [];
  const lista = lerJson<{ id: string; nome: string; pasta: string; provedor?: Provedor }[]>(arquivo);
  return lista
    .map((p) => ({ id: p.id, nome: p.nome.replace(/\s+/g, " "), pasta: expandirCaminho(p.pasta), provedor: p.provedor ?? "claude" }))
    .filter((p) => p.provedor === "claude" || p.provedor === "codex")
    .map((p) => {
      const motor = p.provedor === "claude" ? motorClaude : motorCodex;
      const login = motor.arquivoLogin(p);
      return { ...p, logado: login ? existsSync(login) : false }; // só a existência do arquivo
    });
}

// ---------- Projetos de vídeo ----------

export interface Marca {
  nome: string;
  site: string;
  cores: { principal: string; clara: string; escura: string; fundo: string };
  regras: string; // ex.: "nunca fonte com serifa"
}

export interface Projeto {
  id: string;
  nome: string;
  criadoEm: number;
  estilo: string; // id em estilos.ts
  marca: Marca;
  roteiro: { falas: string[]; pronuncia: Record<string, string>; pedido: string };
  voz: { provedor: "elevenlabs" | "openai" | "nenhuma"; vozId: string };
  equipe: { autor: string; revisor?: string }; // ids de contas do Fuseco
  sessoes?: Record<string, string>; // conta -> conversa, para o ajuste continuar de onde parou
  video?: string; // último MP4 pronto
}

export const pastaProjeto = (id: string) => join(OFICINA, id);
const arquivoProjeto = (id: string) => join(pastaProjeto(id), "fuseco-motion.json");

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
  return lerJson<Projeto>(arquivoProjeto(id));
}

/** Grava o projeto e o que o vídeo lê: src/marca.json e roteiro.json. */
export function salvarProjeto(p: Projeto): void {
  const pasta = pastaProjeto(p.id);
  gravarJson(arquivoProjeto(p.id), p);
  gravarJson(join(pasta, "src", "marca.json"), { nome: p.marca.nome, site: p.marca.site, cores: p.marca.cores });
  gravarJson(join(pasta, "roteiro.json"), { falas: p.roteiro.falas, pronuncia: p.roteiro.pronuncia });
}

export function criarProjeto(nome: string, padrao: Omit<Projeto, "id" | "nome" | "criadoEm">): Projeto {
  const id = idDoNome(nome, existsSync(OFICINA) ? readdirSync(OFICINA) : []);
  cpSync(MOLDE, pastaProjeto(id), { recursive: true });
  const p: Projeto = { id, nome, criadoEm: Date.now(), ...padrao };
  salvarProjeto(p);
  return p;
}
