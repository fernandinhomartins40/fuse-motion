// Licença anual: login no servidor de licenças, passe assinado guardado no cofre do Windows e conferido aqui,
// sem internet, até `validoAte` (14 dias sem renovar ou o fim da licença). Formato do passe: licencas/passe.mjs.
import { createPublicKey, randomUUID, verify } from "node:crypto";
import { hostname } from "node:os";
import { Entry } from "@napi-rs/keyring";
import { enderecoSite } from "./config.js";

const CHAVE_PUBLICA = createPublicKey(`-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEADtlF4j7lUSXkl2LVwD9PomoWEdyHxqNdW3m4xg89zFU=
-----END PUBLIC KEY-----`);

/** Só o app instalado exige licença; `npm start` (desenvolvimento) não. */
export const licencaExigida = () => process.env.MOTION_EXIGIR_LICENCA === "1";

const cofre = (nome: string) => new Entry("fuse-motion", nome);
const ler = (nome: string) => {
  try {
    return cofre(nome).getPassword() ?? undefined;
  } catch {
    return undefined;
  }
};
const apagar = (nome: string) => {
  try {
    cofre(nome).deletePassword();
  } catch {
    /* já não existia */
  }
};

/** Identidade deste PC para o limite de computadores por licença: um sorteio guardado no cofre. */
function dispositivo(): string {
  let id = ler("dispositivo");
  if (!id) cofre("dispositivo").setPassword((id = randomUUID()));
  return id;
}

interface Passe { email: string; dispositivo: string; licencaAte: string; validoAte: string }

export function conferirPasse(passe: string | undefined, agora = Date.now(), chave = CHAVE_PUBLICA): Passe | undefined {
  const [corpo, assinatura, sobra] = String(passe ?? "").split(".");
  if (!corpo || !assinatura || sobra !== undefined) return undefined;
  try {
    if (!verify(null, Buffer.from(corpo), chave, Buffer.from(assinatura, "base64url"))) return undefined;
    const p = JSON.parse(Buffer.from(corpo, "base64url").toString("utf8")) as Passe;
    // shortcut: o relógio do PC não é conferido; quem atrasar o relógio ganha dias offline. Guardar o último horário visto se isso virar problema.
    return Date.parse(p.validoAte) > agora ? p : undefined;
  } catch {
    return undefined;
  }
}

let ultimoErro = "";
export function estadoLicenca() {
  const p = conferirPasse(ler("licenca:passe"));
  const meu = p && p.dispositivo === dispositivo() ? p : undefined;
  return { exigida: licencaExigida(), ativa: !licencaExigida() || !!meu, email: meu?.email, licencaAte: meu?.licencaAte, validoAte: meu?.validoAte, erro: meu ? undefined : ultimoErro || undefined };
}

async function pedir(rota: string, corpo: object): Promise<{ passe?: string; erro?: string; status: number; [k: string]: unknown }> {
  const base = enderecoSite();
  if (!base) return { erro: "Servidor de licenças não configurado nesta versão.", status: 0 };
  const r = await fetch(`${base}${rota}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(15_000) });
  return { status: r.status, ...((await r.json().catch(() => ({}))) as object) };
}

/** Pedido ao site em nome desta licença: o passe vai junto para o servidor saber quem é. */
export async function pedirAoSite<T = Record<string, unknown>>(rota: string, corpo: object): Promise<T & { erro?: string; status: number }> {
  const passe = ler("licenca:passe");
  if (!passe) return { erro: "Entre com a sua licença para comprar.", status: 401 } as T & { erro?: string; status: number };
  return (await pedir(rota, { ...corpo, passe })) as T & { erro?: string; status: number };
}

export async function entrar(email: string, senha: string): Promise<string | undefined> {
  try {
    const r = await pedir("/api/entrar", { email, senha, dispositivo: dispositivo(), nome: hostname() });
    if (!r.passe || !conferirPasse(r.passe)) return (ultimoErro = r.erro ?? "Não foi possível entrar.");
    cofre("licenca:passe").setPassword(r.passe);
    ultimoErro = "";
  } catch {
    return (ultimoErro = "Sem conexão com o servidor de licenças. Confira a internet.");
  }
}

/** Troca o passe por um novo. Sem internet mantém o atual; se o servidor recusar (licença vencida, PC removido), apaga. */
export async function renovarPasse(): Promise<void> {
  const passe = ler("licenca:passe");
  if (!passe || !licencaExigida()) return;
  try {
    const r = await pedir("/api/renovar", { passe });
    if (r.passe && conferirPasse(r.passe)) cofre("licenca:passe").setPassword(r.passe);
    else if (r.status === 401 || r.status === 402) {
      apagar("licenca:passe");
      ultimoErro = r.erro ?? "Licença recusada.";
    }
  } catch {
    /* offline: o passe atual vale até validoAte */
  }
}

export async function sair(): Promise<void> {
  const passe = ler("licenca:passe");
  apagar("licenca:passe");
  if (passe) await pedir("/api/sair", { passe }).catch(() => undefined);
}
