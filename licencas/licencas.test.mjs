import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { abrirBanco, criarConta, liberarPcs } from "./banco.mjs";
import { lerPasse, novoPasse } from "./passe.mjs";
import { criarServidor } from "./servidor.mjs";

const { privateKey, publicKey } = generateKeyPairSync("ed25519");
const privada = privateKey.export({ type: "pkcs8", format: "pem" });
const publica = publicKey.export({ type: "spki", format: "pem" });

test("passe: assinatura confere e não aceita alteração", () => {
  const passe = novoPasse({ email: "a@b.co", dispositivo: "pc1", licencaAte: new Date(Date.now() + 365 * 864e5).toISOString() }, privada);
  const d = lerPasse(passe, publica);
  assert.equal(d.email, "a@b.co");
  assert.ok(Date.parse(d.validoAte) <= Date.now() + 14 * 864e5 + 1000);
  const [corpo, ass] = passe.split(".");
  const falso = Buffer.from(JSON.stringify({ ...d, licencaAte: "2099-01-01T00:00:00.000Z" })).toString("base64url");
  assert.equal(lerPasse(`${falso}.${ass}`, publica), undefined);
  assert.equal(lerPasse(corpo, publica), undefined);
});

test("passe não vale além do fim da licença", () => {
  const ate = new Date(Date.now() + 3 * 864e5).toISOString();
  assert.equal(lerPasse(novoPasse({ email: "a@b.co", dispositivo: "x", licencaAte: ate }, privada), publica).validoAte, ate);
});

test("servidor: login, limite de PCs, renovação, licença vencida", async () => {
  const db = abrirBanco(":memory:");
  criarConta(db, "Cliente@Exemplo.com", "senha-forte-1", 365);
  const srv = criarServidor({ db, chavePrivada: privada }).listen(0);
  const url = `http://127.0.0.1:${srv.address().port}`;
  const post = async (rota, corpo) => {
    const r = await fetch(url + rota, { method: "POST", body: JSON.stringify(corpo) });
    return { status: r.status, ...(await r.json()) };
  };
  try {
    assert.equal((await post("/api/entrar", { email: "cliente@exemplo.com", senha: "errada!!", dispositivo: "pc1" })).status, 401);
    const ok = await post("/api/entrar", { email: "cliente@exemplo.com", senha: "senha-forte-1", dispositivo: "pc1" });
    assert.equal(ok.status, 200);
    assert.equal(lerPasse(ok.passe, publica).dispositivo, "pc1");
    assert.equal((await post("/api/entrar", { email: "cliente@exemplo.com", senha: "senha-forte-1", dispositivo: "pc2" })).status, 200);
    assert.equal((await post("/api/entrar", { email: "cliente@exemplo.com", senha: "senha-forte-1", dispositivo: "pc3" })).status, 409);
    assert.equal((await post("/api/renovar", { passe: ok.passe })).status, 200);
    liberarPcs(db, "cliente@exemplo.com");
    assert.equal((await post("/api/renovar", { passe: ok.passe })).status, 401);
    db.prepare("UPDATE contas SET licenca_ate = ?").run(new Date(Date.now() - 1000).toISOString());
    assert.equal((await post("/api/entrar", { email: "cliente@exemplo.com", senha: "senha-forte-1", dispositivo: "pc1" })).status, 402);
  } finally {
    srv.close();
  }
});
