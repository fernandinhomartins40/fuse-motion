import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import test from "node:test";
import { conferirPasse } from "./licenca.js";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
// Mesmo formato de licencas/passe.mjs.
const assinar = (dados: object) => {
  const corpo = Buffer.from(JSON.stringify(dados)).toString("base64url");
  return `${corpo}.${sign(null, Buffer.from(corpo), privateKey).toString("base64url")}`;
};

test("passe do servidor vale até validoAte e não aceita outra chave nem alteração", () => {
  const agora = Date.now();
  const passe = assinar({ email: "a@b.co", dispositivo: "pc", licencaAte: "2099-01-01T00:00:00Z", validoAte: new Date(agora + 864e5).toISOString() });
  assert.equal(conferirPasse(passe, agora, publicKey)?.email, "a@b.co");
  assert.equal(conferirPasse(passe, agora + 2 * 864e5, publicKey), undefined);
  assert.equal(conferirPasse(passe, agora), undefined); // chave pública do app é outra
  const [, ass] = passe.split(".");
  const falso = Buffer.from(JSON.stringify({ email: "x@y.z", dispositivo: "pc", licencaAte: "2099", validoAte: "2099-01-01" })).toString("base64url");
  assert.equal(conferirPasse(`${falso}.${ass}`, agora, publicKey), undefined);
  assert.equal(conferirPasse(undefined, agora, publicKey), undefined);
});
