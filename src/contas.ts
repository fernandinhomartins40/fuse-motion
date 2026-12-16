// Contas de IA do Fusemotion: cada uma é uma pasta com o login próprio (CLAUDE_CONFIG_DIR, CODEX_HOME ou --gemini-dir).
// A lista fica em <DADOS>/contas.json, só com nome, pasta, e-mail e plano: nunca credencial.
import { execFile, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { rm } from "node:fs/promises";
import { homedir } from "node:os";
import { isAbsolute, join, relative } from "node:path";
import { createInterface } from "node:readline";
import { DADOS, expandirCaminho, gravarJson, lerJson, type Projeto } from "./config.js";
import type { Motor, Provedor } from "./motores/contrato.js";
import { motorClaude } from "./motores/claude.js";
import { acharAgy, motorAntigravity } from "./motores/antigravity.js";
import { ambienteCodex, ARGS_CONTA, executavelCodex, motorCodex } from "./motores/codex.js";

interface Cadastro {
  id: string;
  nome: string;
  pasta: string;
  provedor: Provedor;
  email?: string;
  plano?: string;
}
export interface Conta extends Cadastro {
  logado: boolean;
}
export type Equipe = Projeto["equipe"];

const ARQUIVO = join(DADOS, "contas.json");
const PASTA_CONTAS = join(DADOS, "contas");
const ler = (): { contas: Cadastro[]; equipe: Equipe } => (existsSync(ARQUIVO) ? lerJson(ARQUIVO) : { contas: [], equipe: { autor: "" } });

export const motorDe = (c: { provedor: Provedor }): Motor => (c.provedor === "codex" ? motorCodex : c.provedor === "antigravity" ? motorAntigravity : motorClaude);
// O Antigravity guarda o login no cofre do Windows: o Fusemotion marca a pasta quando o login termina bem.
const MARCA_AGY = "fusemotion-login";
const comLogin = (c: Cadastro): Conta => {
  const arquivo = c.provedor === "antigravity" ? join(c.pasta, MARCA_AGY) : motorDe(c).arquivoLogin(c);
  return { ...c, logado: !!arquivo && existsSync(arquivo) }; // só a existência do arquivo, nunca o conteúdo
};

export const listarContas = (): Conta[] => ler().contas.map(comLogin);
export const equipePadrao = (): Equipe => ler().equipe;

/** A equipe do vídeo; um papel cuja conta não existe mais usa a equipe que o dono definiu em Contas e equipe. */
export function equipeDe(p: Projeto): Equipe {
  const { contas, equipe } = ler();
  const ok = (id?: string) => contas.some((c) => c.id === id);
  const papel = (id?: string, padrao?: string) => (id && !ok(id) ? padrao : id);
  return { roteiro: papel(p.equipe.roteiro, equipe.roteiro), autor: ok(p.equipe.autor) ? p.equipe.autor : equipe.autor, revisor: papel(p.equipe.revisor, equipe.revisor), imagens: papel(p.equipe.imagens, equipe.imagens) };
}

export function salvarEquipe(e: Equipe): void {
  gravarJson(ARQUIVO, { ...ler(), equipe: e });
}

const mesmaPasta = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Contas com login que já existem no PC (Claude Code, Codex, Fuseco) e ainda não foram trazidas. Só entram se o dono pedir. */
export function contasAchadas(): Conta[] {
  const casa = process.env.USERPROFILE || homedir();
  const lista: Cadastro[] = [
    { id: "claude", nome: "Claude", pasta: join(casa, ".claude"), provedor: "claude" },
    { id: "codex", nome: "ChatGPT", pasta: join(casa, ".codex"), provedor: "codex" },
  ];
  const perfis = join(process.env.FUSECO_DADOS || join(process.env.APPDATA ?? join(casa, "AppData", "Roaming"), "codefuse"), "config", "perfis.json");
  if (existsSync(perfis))
    for (const p of lerJson<{ id: string; nome: string; pasta: string; provedor?: Provedor }[]>(perfis)) {
      const provedor = p.provedor ?? "claude";
      if (provedor !== "claude" && provedor !== "codex") continue;
      const conta = { id: p.id, nome: p.nome.replace(/\s+/g, " "), pasta: expandirCaminho(p.pasta), provedor };
      const igual = lista.findIndex((c) => mesmaPasta(c.pasta, conta.pasta));
      if (igual >= 0) lista[igual] = conta; // o nome dado lá é melhor que "Claude"
      else lista.push(conta);
    }
  const minhas = ler().contas;
  return lista.map(comLogin).filter((c) => c.logado && !minhas.some((m) => m.id === c.id || mesmaPasta(m.pasta, c.pasta)));
}

/** Pergunta e-mail e plano ao próprio programa da IA e grava a conta na lista. */
async function guardar(c: Cadastro): Promise<void> {
  const quem = await motorDe(c).identidade?.(c).catch(() => null);
  const conta: Cadastro = { id: c.id, nome: c.nome, pasta: c.pasta, provedor: c.provedor, email: quem?.email ?? c.email, plano: quem?.plano ?? c.plano };
  const d = ler();
  gravarJson(ARQUIVO, { ...d, contas: d.contas.some((x) => x.id === c.id) ? d.contas.map((x) => (x.id === c.id ? conta : x)) : [...d.contas, conta] });
}

/** Traz uma conta achada no PC: aponta para a pasta dela, sem copiar nada. */
export async function usarAchada(id: string): Promise<boolean> {
  const c = contasAchadas().find((x) => x.id === id);
  if (c) await guardar(c);
  return !!c;
}

export function renomearConta(id: string, nome: string): void {
  const d = ler();
  gravarJson(ARQUIVO, { ...d, contas: d.contas.map((c) => (c.id === id ? { ...c, nome } : c)) });
}

const dentroDe = (pai: string, filho: string) => {
  const r = relative(pai, filho);
  return !!r && !r.startsWith("..") && !isAbsolute(r);
};

/** Tira da lista. A pasta criada pelo Fusemotion é apagada com o login; a de outro programa fica intacta. */
export function removerConta(id: string): void {
  const d = ler();
  const c = d.contas.find((x) => x.id === id);
  if (!c) return;
  if (dentroDe(PASTA_CONTAS, c.pasta)) rmSync(c.pasta, { recursive: true, force: true, maxRetries: 3 });
  const fora = (x?: string) => (x === id ? undefined : x);
  gravarJson(ARQUIVO, { contas: d.contas.filter((x) => x !== c), equipe: { roteiro: fora(d.equipe.roteiro), autor: fora(d.equipe.autor) ?? "", revisor: fora(d.equipe.revisor), imagens: fora(d.equipe.imagens) } });
}

// ---------- Login: um de cada vez, sem janela de terminal ----------

export interface Login {
  contaId: string;
  provedor: Provedor;
  status: "abrindo" | "esperando" | "conferindo" | "feito" | "erro";
  url?: string; // para quando o navegador não abre sozinho
  pedeCodigo?: boolean; // só o Claude: o navegador pode mostrar um código para colar
  erro?: string;
}
let login: Login | undefined;
let sessao: { matar: () => void; codigo?: (c: string) => void } | undefined;
const PRAZO_LOGIN = 10 * 60_000;

export const loginAtual = () => login;

function abrirNavegador(url: string): void {
  if (process.env.BROWSER) execFile(process.env.BROWSER, [url], { windowsHide: true }, () => {});
  else execFile("rundll32", ["url.dll,FileProtocolHandler", url], { windowsHide: true }, () => {});
}

const NOMES: Record<Provedor, string> = { claude: "Claude", codex: "ChatGPT", antigravity: "Antigravity" };

/** id = entrar de novo numa conta da lista; sem ele, cria uma conta nova, que só entra na lista com o login feito. */
export function iniciarLogin(provedor: Provedor, id?: string): boolean {
  cancelarLogin();
  const existente = id ? ler().contas.find((c) => c.id === id) : undefined;
  if (id && !existente) return false;
  const novoId = `${provedor}-${randomBytes(4).toString("hex")}`;
  const quantas = ler().contas.filter((c) => c.provedor === provedor).length;
  const conta: Cadastro = existente ?? { id: novoId, nome: `${NOMES[provedor]}${quantas ? ` ${quantas + 1}` : ""}`, pasta: join(PASTA_CONTAS, novoId), provedor };
  mkdirSync(conta.pasta, { recursive: true });
  const atual: Login = (login = { contaId: conta.id, provedor: conta.provedor, status: "abrindo" });

  let acabou = false;
  const fim = async (erro?: string) => {
    if (acabou) return;
    acabou = true;
    clearTimeout(prazo);
    proc.matar();
    if (login === atual) sessao = undefined;
    if (!erro && comLogin(conta).logado) {
      atual.status = "conferindo";
      await guardar(conta);
      atual.status = "feito";
    } else {
      // Sem travar o servidor: o programa da IA leva um instante para soltar a pasta.
      if (!existente) void rm(conta.pasta, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }).catch(() => {});
      Object.assign(atual, { status: "erro", erro: erro ?? "O login não terminou. Tente de novo." });
    }
  };
  const prazo = setTimeout(() => void fim("O login demorou demais. Tente de novo."), PRAZO_LOGIN);
  const aoLink = (url: string, pedeCodigo = false) => Object.assign(atual, { status: "esperando", url, pedeCodigo });
  const proc = conta.provedor === "codex" ? loginCodex(conta, aoLink, (e) => void fim(e)) : conta.provedor === "antigravity" ? loginAntigravity(conta, (e) => void fim(e)) : loginClaude(conta, aoLink, (e) => void fim(e));
  sessao = { matar: () => void fim("Login cancelado."), codigo: proc.codigo };
  return true;
}

export function cancelarLogin(): void {
  sessao?.matar();
  sessao = undefined;
  login = undefined;
}
export const enviarCodigo = (codigo: string) => sessao?.codigo?.(codigo);

type Processo = { matar: () => void; codigo?: (c: string) => void };

/** `claude auth login` abre o navegador sozinho e imprime um link de reserva, que termina num código para colar. */
function loginClaude(conta: Cadastro, aoLink: (url: string, pedeCodigo: boolean) => void, fim: (erro?: string) => void): Processo {
  const c = motorClaude.comandoLogin(conta);
  const p = spawn(c.exe, c.args, { env: c.env, windowsHide: true });
  let saida = "";
  let erro = "";
  p.stdin.on("error", () => {});
  p.stdout.on("data", (d) => {
    saida += d;
    const url = /https:\/\/\S+(?=\s)/.exec(saida)?.[0];
    if (url) aoLink(url, true);
  });
  p.stderr.on("data", (d) => (erro += d));
  p.on("error", () => fim("O Claude não abriu. Reinstale o Fusemotion."));
  p.on("close", (codigo) => fim(codigo === 0 ? undefined : /code wasn't accepted/i.test(erro) ? "O código não foi aceito. Comece de novo e cole o código novo." : "O login do Claude não terminou. Tente de novo."));
  return { matar: () => p.kill(), codigo: (x) => p.stdin.write(`${x}\n`) };
}

/** `account/login/start` do codex app-server devolve o link da OpenAI e avisa quando o login termina. */
function loginCodex(conta: Cadastro, aoLink: (url: string) => void, fim: (erro?: string) => void): Processo {
  const p = spawn(executavelCodex(), ["app-server", ...ARGS_CONTA], { env: ambienteCodex(conta), windowsHide: true });
  const enviar = (m: object) => p.stdin.writable && p.stdin.write(`${JSON.stringify(m)}\n`);
  p.stdin.on("error", () => {});
  p.stderr.on("data", () => {});
  p.on("error", () => fim("O Codex não abriu. Reinstale o Fusemotion."));
  p.on("close", () => fim("O Codex fechou antes do fim do login."));
  createInterface({ input: p.stdout }).on("line", (linha) => {
    let m: { id?: number; method?: string; result?: { authUrl?: string }; params?: { success?: boolean } };
    try {
      m = JSON.parse(linha);
    } catch {
      return;
    }
    if (m.id === 1) {
      enviar({ method: "initialized" });
      enviar({ id: 2, method: "account/login/start", params: { type: "chatgpt" } });
    } else if (m.id === 2) {
      const url = m.result?.authUrl;
      if (!url?.startsWith("https://auth.openai.com/")) return fim("A OpenAI não devolveu o link de login. Feche outros logins abertos e tente de novo.");
      aoLink(url);
      abrirNavegador(url);
    } else if (m.method === "account/login/completed") fim(m.params?.success ? undefined : "O login do ChatGPT não terminou. Tente de novo.");
  });
  enviar({ id: 1, method: "initialize", params: { clientInfo: { name: "fusemotion", title: "Fusemotion", version: "1.0.0" }, capabilities: null } });
  return { matar: () => p.kill() };
}

// ---------- Antigravity: programa à parte, instalado pelo instalador oficial do Google ----------

export const temAntigravity = () => existsSync(acharAgy());
const aspas = (t: string) => `'${t.replace(/['‘’‚‛]/g, "$&$&")}'`;
const codificar = (script: string) => Buffer.from(script, "utf16le").toString("base64");

/** Janela visível do PowerShell (o programa pede o código no terminal); o PowerShell oculto espera ela fechar. */
function janela(titulo: string, linhas: string[], env: NodeJS.ProcessEnv, fim: (codigo: number | null) => void) {
  const script = [`$Host.UI.RawUI.WindowTitle = ${aspas(titulo)}`, ...linhas].join("\n");
  const abrir = `$p = Start-Process powershell.exe -PassThru -ArgumentList '-NoProfile','-EncodedCommand','${codificar(script)}'; $p.WaitForExit(); exit $p.ExitCode`;
  const p = spawn("powershell.exe", [`-NoProfile -NonInteractive -EncodedCommand ${codificar(abrir)}`], { env, windowsVerbatimArguments: true, windowsHide: true, stdio: "ignore" });
  p.on("error", () => fim(null));
  p.on("exit", fim);
  return () => p.pid && execFile("taskkill", ["/pid", String(p.pid), "/t", "/f"], () => {});
}

function loginAntigravity(conta: Cadastro, fim: (erro?: string) => void): Processo {
  if (!temAntigravity()) {
    setTimeout(() => fim("Instale o Antigravity primeiro."));
    return { matar: () => {} };
  }
  const c = motorAntigravity.comandoLogin(conta);
  const marca = join(conta.pasta, MARCA_AGY);
  const matar = janela("Fusemotion: entrar no Antigravity", [
    `Write-Host 'Fusemotion: entre com a sua conta Google. Se o navegador mostrar um código, cole aqui.' -ForegroundColor Cyan`,
    ["&", aspas(c.exe), ...c.args.map(aspas)].join(" "),
    `if ($LASTEXITCODE -eq 0) { New-Item -ItemType File -Force ${aspas(marca)} | Out-Null; Write-Host 'Pronto. Esta janela fecha sozinha.' -ForegroundColor Green; Start-Sleep 3; exit 0 }`,
    `Write-Host 'O login não terminou. Feche esta janela e tente de novo pelo Fusemotion.' -ForegroundColor Red; Start-Sleep 8; exit 1`,
  ], c.env, () => fim(existsSync(marca) ? undefined : "O login do Antigravity não terminou. Tente de novo."));
  return { matar };
}

let instalando: Promise<boolean> | undefined;
/** Roda o instalador oficial numa janela visível, a pedido do dono. */
export function instalarAntigravity(): Promise<boolean> {
  instalando ??= new Promise<boolean>((ok) => {
    janela("Fusemotion: instalando o Antigravity", [
      `Write-Host 'Instalando o Antigravity, do Google. Esta janela fecha sozinha.' -ForegroundColor Cyan`,
      `irm https://antigravity.google/cli/install.ps1 | iex`,
    ], process.env, () => ok(temAntigravity()));
  }).finally(() => (instalando = undefined));
  return instalando;
}
export const instalandoAntigravity = () => !!instalando;
