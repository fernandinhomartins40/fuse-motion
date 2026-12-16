// Clipes de vídeo gerados por IA no Higgsfield (Kling 3.0), pedidos pela animação em clipes.json.
// O Fusemotion chama a API com a chave do cofre e baixa o MP4 para public/clipes: a IA nunca vê a chave.
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { lerChave } from "./chaves.js";
import { lerJson } from "./config.js";

const API = "https://api.higgsfield.ai";
const MODELO = "kling-video/v3.0/std/text-to-video";
const ESPERA_MAX = 12 * 60_000;

export interface PedidoClipe { arquivo: string; descricao: string; segundos: number }

/** Clipes pedidos que ainda não existem. Nome conferido: vira caminho. No máximo 3 por vídeo (cada um custa saldo). */
export function clipesQueFaltam(pasta: string): PedidoClipe[] {
  const arquivo = join(pasta, "clipes.json");
  if (!existsSync(arquivo)) return [];
  let lista: unknown;
  try {
    lista = lerJson(arquivo);
  } catch {
    return [];
  }
  return (Array.isArray(lista) ? lista : [])
    .filter((c): c is PedidoClipe => /^[\w-]{1,60}\.mp4$/.test(c?.arquivo) && typeof c?.descricao === "string" && c.descricao.trim() !== "")
    .map((c) => ({ arquivo: c.arquivo, descricao: c.descricao.slice(0, 2400), segundos: Math.min(15, Math.max(3, Math.round(Number(c.segundos) || 5))) }))
    .filter((c) => !existsSync(join(pasta, "public", "clipes", c.arquivo)))
    .slice(0, 3);
}

const esperar = (ms: number, sinal: AbortSignal) => new Promise<void>((ok, erro) => {
  const t = setTimeout(ok, ms);
  sinal.addEventListener("abort", () => (clearTimeout(t), erro(new Error("Parado."))), { once: true });
});

/** Gera um clipe vertical sem som e baixa o MP4. Lança com mensagem para o dono. */
export async function gerarClipe(pasta: string, c: PedidoClipe, sinal: AbortSignal, buscar: typeof fetch = fetch, chave = lerChave("higgsfield"), intervalo = 10_000): Promise<void> {
  if (!chave) throw new Error("Falta a chave do Higgsfield em Contas e equipe.");
  const cab = { Authorization: `Key ${chave}`, "content-type": "application/json" };
  const r = await buscar(`${API}/${MODELO}`, {
    method: "POST",
    headers: { ...cab, "Idempotency-Key": randomUUID() },
    body: JSON.stringify({ prompt: c.descricao, duration: c.segundos, aspect_ratio: "9:16", sound: "off" }),
    signal: sinal,
  });
  if (r.status === 401 || r.status === 403) throw new Error("O Higgsfield recusou a chave. Confira o ID e o segredo.");
  if (r.status === 402) throw new Error("Sem saldo no Higgsfield para gerar o clipe.");
  if (!r.ok) throw new Error(`O Higgsfield não aceitou o pedido do clipe (${r.status}).`);
  const { request_id } = (await r.json()) as { request_id?: string };
  if (!request_id) throw new Error("O Higgsfield não devolveu o pedido do clipe.");
  const fim = Date.now() + ESPERA_MAX;
  while (Date.now() < fim) {
    await esperar(intervalo, sinal);
    const s = (await (await buscar(`${API}/requests/${request_id}/status`, { headers: cab, signal: sinal })).json()) as { status?: string; video?: { url?: string } };
    if (s.status === "completed" && s.video?.url) {
      const video = await buscar(s.video.url, { signal: sinal });
      if (!video.ok) throw new Error("Não deu para baixar o clipe gerado.");
      mkdirSync(join(pasta, "public", "clipes"), { recursive: true });
      writeFileSync(join(pasta, "public", "clipes", c.arquivo), Buffer.from(await video.arrayBuffer()));
      return;
    }
    if (s.status === "nsfw") throw new Error("O Higgsfield recusou a descrição do clipe. Peça de outro jeito.");
    if (s.status === "failed" || s.status === "canceled") throw new Error("O Higgsfield não conseguiu gerar o clipe.");
  }
  throw new Error("O clipe demorou demais no Higgsfield.");
}
