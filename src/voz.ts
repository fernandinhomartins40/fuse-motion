// Narração: uma fala por capítulo, com a pronúncia trocada antes de mandar (ex.: "App Store" -> "Ép Istór").
// Grava public/audio/falas/<i>.mp3 e src/narracao.json ({segundos, temVoz}), que o vídeo lê para os tempos.
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { promisify } from "node:util";
import { lerChave } from "./chaves.js";
import { gravarJson, OFICINA, pastaProjeto, type Projeto } from "./config.js";

export const VOZ_PADRAO = { elevenlabs: "Qrdut83w0Cr152Yb4Xn3", openai: "onyx" }; // Paulo (grave, comercial) e Onyx

/** Troca o escrito pelo falado, o mais longo primeiro ("Sonic One" antes de "Sonic"). */
export function falado(texto: string, pronuncia: Record<string, string>): string {
  for (const [escrito, dito] of Object.entries(pronuncia).sort((a, b) => b[0].length - a[0].length)) texto = texto.split(escrito).join(dito);
  return texto;
}

const ffprobe = () => join(OFICINA, "node_modules", "@remotion", "compositor-win32-x64-msvc", "ffprobe.exe");

async function duracao(arquivo: string): Promise<number> {
  const { stdout } = await promisify(execFile)(ffprobe(), ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arquivo], { windowsHide: true });
  return Math.round(parseFloat(stdout) * 1000) / 1000;
}

/** O que o dono precisa fazer. A ElevenLabs responde 401 também para fatura pendente e créditos no fim, não só para chave errada. */
export function erroDaVoz(servico: "OpenAI" | "ElevenLabs", status: number, corpo: string): string {
  const saida = `ou escolha "Sem narração" no passo Roteiro e voz.`;
  if (/payment_issue|failed or incomplete payment|billing_not_active/i.test(corpo)) return `Sua conta da ${servico} tem um pagamento pendente. Acerte a fatura no site da ${servico} ${saida}`;
  if (/quota_exceeded|insufficient_quota|billing_hard_limit/i.test(corpo)) return `Os créditos da sua conta da ${servico} acabaram. Recarregue no site da ${servico} ${saida}`;
  if (/voice_not_found/i.test(corpo)) return `A voz escolhida não existe na sua conta da ${servico}. Escolha outra ${saida}`;
  if (/missing_permissions/i.test(corpo)) return `A chave da ${servico} não tem permissão para gerar voz. Crie outra com essa permissão ${saida}`;
  if (status === 401) return `A ${servico} recusou a chave. Coloque a chave de novo em Contas e equipe ${saida}`;
  if (status === 429) return `A ${servico} recebeu pedidos demais agora. Espere um minuto e tente de novo.`;
  return `A ${servico} não gerou a voz (erro ${status}). Tente de novo em alguns minutos ${saida}`;
}

async function sintetizar(p: Projeto, texto: string): Promise<Buffer> {
  const { provedor, vozId } = p.voz;
  const chave = lerChave(provedor === "openai" ? "openai" : "elevenlabs");
  if (!chave) throw new Error(`Sem chave da ${provedor === "openai" ? "OpenAI" : "ElevenLabs"}. Coloque em Roteiro e voz.`);
  const r =
    provedor === "openai"
      ? await fetch("https://api.openai.com/v1/audio/speech", {
          method: "POST",
          headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
          body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: vozId || VOZ_PADRAO.openai, input: texto, response_format: "mp3", instructions: "Locutor comercial brasileiro, voz masculina, grave, confiante e animada." }),
        })
      : await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vozId || VOZ_PADRAO.elevenlabs)}?output_format=mp3_44100_128`, {
          method: "POST",
          headers: { "xi-api-key": chave, "Content-Type": "application/json" },
          body: JSON.stringify({ text: texto, model_id: "eleven_v4", seed: 1414, voice_settings: { stability: 0.5, similarity_boost: 0.8, use_speaker_boost: true, speed: 1.08 } }),
        });
  if (!r.ok) {
    throw new Error(erroDaVoz(provedor === "openai" ? "OpenAI" : "ElevenLabs", r.status, (await r.text()).replaceAll(chave, "***")));
  }
  return Buffer.from(await r.arrayBuffer());
}

/** O que define a narração: mudou a voz ou uma fala no passo Roteiro e voz, a narração do vídeo ficou velha. */
const assinatura = (p: Projeto) => JSON.stringify([p.voz.provedor, p.voz.provedor === "nenhuma" ? "" : p.voz.vozId, p.roteiro.falas, p.roteiro.pronuncia]);

/** A narração gravada no vídeo é a que o projeto pede hoje. Vídeo antigo, sem assinatura: confere só se tem voz quando devia. */
export function vozEmDia(p: Projeto): boolean {
  const arquivo = join(pastaProjeto(p.id), "src", "narracao.json");
  if (!existsSync(arquivo)) return false;
  const n = JSON.parse(readFileSync(arquivo, "utf8")) as { segundos?: number[]; temVoz?: boolean; assinatura?: string };
  if (n.assinatura) return n.assinatura === assinatura(p);
  return n.temVoz === (p.voz.provedor !== "nenhuma") && n.segundos?.length === p.roteiro.falas.length;
}

/** Gera todas as falas. Sem voz: grava durações estimadas (2,6 palavras por segundo) para o vídeo ter os tempos. */
export async function gerarNarracao(p: Projeto, aoFalar: (i: number, texto: string) => void): Promise<number[]> {
  const pasta = pastaProjeto(p.id);
  const destino = join(pasta, "public", "audio", "falas");
  mkdirSync(destino, { recursive: true });
  if (p.voz.provedor === "nenhuma") {
    const segundos = p.roteiro.falas.map((f) => Math.max(1.5, f.split(/\s+/).length / 2.6));
    gravarJson(join(pasta, "src", "narracao.json"), { segundos, temVoz: false, assinatura: assinatura(p) });
    return segundos;
  }
  const segundos: number[] = [];
  for (const [i, fala] of p.roteiro.falas.entries()) {
    const texto = falado(fala, p.roteiro.pronuncia);
    aoFalar(i, texto);
    const arquivo = join(destino, `${i}.mp3`);
    writeFileSync(arquivo, await sintetizar(p, texto));
    segundos.push(await duracao(arquivo));
  }
  gravarJson(join(pasta, "src", "narracao.json"), { segundos, temVoz: true, assinatura: assinatura(p) });
  return segundos;
}
