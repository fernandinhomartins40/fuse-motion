// Passe de uso do Fusemotion: JSON assinado com Ed25519. O servidor assina com a chave privada;
// o app confere com a pública (src/licenca.ts), mesmo sem internet, até `validoAte`.
import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";

const b64 = (b) => Buffer.from(b).toString("base64url");

/** Quanto tempo o app pode ficar sem falar com o servidor (para renderizar offline). */
export const DIAS_OFFLINE = 14;

export function assinarPasse(dados, chavePrivadaPem) {
  const corpo = b64(JSON.stringify(dados));
  return `${corpo}.${b64(sign(null, Buffer.from(corpo), createPrivateKey(chavePrivadaPem)))}`;
}

/** Devolve os dados do passe se a assinatura confere; não olha datas. */
export function lerPasse(passe, chavePublicaPem) {
  const [corpo, assinatura, sobra] = String(passe).split(".");
  if (!corpo || !assinatura || sobra !== undefined) return undefined;
  const ok = verify(null, Buffer.from(corpo), createPublicKey(chavePublicaPem), Buffer.from(assinatura, "base64url"));
  if (!ok) return undefined;
  try {
    return JSON.parse(Buffer.from(corpo, "base64url").toString("utf8"));
  } catch {
    return undefined;
  }
}

/** Passe novo: vale até a licença acabar ou DIAS_OFFLINE sem renovar, o que vier primeiro. */
export function novoPasse({ email, dispositivo, licencaAte, pacotes = [] }, chavePrivadaPem, agora = Date.now()) {
  const validoAte = Math.min(Date.parse(licencaAte), agora + DIAS_OFFLINE * 864e5);
  return assinarPasse({ email, dispositivo, licencaAte, pacotes, validoAte: new Date(validoAte).toISOString(), emitido: new Date(agora).toISOString() }, chavePrivadaPem);
}
