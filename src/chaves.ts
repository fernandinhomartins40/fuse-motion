import { Entry } from "@napi-rs/keyring";

/**
 * Chaves das vozes no Gerenciador de Credenciais do Windows, como no Fuseco.
 * A chave só sai daqui para o pedido à API da voz: nunca vai para arquivo, log, resposta HTTP ou para a IA.
 */
export type ServicoChave = "elevenlabs" | "openai";
const entrada = (s: ServicoChave) => new Entry("fuseco-motion", `voz:${s}`);

export const FORMATO: Record<ServicoChave, { regex: RegExp; dica: string }> = {
  elevenlabs: { regex: /^(sk_)?[A-Za-z0-9]{32,80}$/, dica: "A chave da ElevenLabs começa com sk_." },
  openai: { regex: /^sk-[A-Za-z0-9_-]{20,300}$/, dica: "A chave da OpenAI começa com sk-." },
};

export function lerChave(s: ServicoChave): string | undefined {
  try {
    return entrada(s).getPassword() ?? undefined;
  } catch {
    return undefined;
  }
}

export function gravarChave(s: ServicoChave, chave: string): void {
  entrada(s).setPassword(chave);
}

export function apagarChave(s: ServicoChave): boolean {
  return entrada(s).deletePassword();
}

export const ehServico = (s: unknown): s is ServicoChave => s === "elevenlabs" || s === "openai";
