import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { abrirBanco, confirmarPedido, criarConta, criarConvite, gravarAjuste, liberarPcs } from "./banco.mjs";
import { lerPasse, novoPasse } from "./passe.mjs";
import { criarServidor } from "./servidor.mjs";
import { avisarVendas } from "./vendas.mjs";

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

test("compra com Pix: libera uma vez só, não troca a senha de quem já é cliente; painel exige senha", async () => {
  const db = abrirBanco(":memory:");
  const pagos = new Set();
  let n = 0;
  const asaas = createServer((req, res) => {
    if (req.headers.access_token !== "chave-de-teste-1234567890") return res.writeHead(401).end("{}");
    const id = /pay_\d+/.exec(req.url)?.[0];
    const dado = req.url.includes("pixQrCode") ? { payload: "000201pix", encodedImage: "QUJD" } : id ? { status: pagos.has(id) ? "RECEIVED" : "PENDING" } : { id: `${req.url === "/payments" ? "pay" : "cus"}_${++n}` };
    res.end(JSON.stringify(dado));
  }).listen(0);
  const srv = criarServidor({ db, chavePrivada: privada, asaasUrl: `http://127.0.0.1:${asaas.address().port}` }).listen(0);
  const url = `http://127.0.0.1:${srv.address().port}`;
  let cookie = "";
  let ip = 0; // um IP por pedido, para não bater no limite de tentativas
  const post = async (rota, corpo = {}) => {
    const r = await fetch(url + rota, { method: "POST", body: JSON.stringify(corpo), headers: { cookie, "x-forwarded-for": `9.9.9.9, 10.0.0.${++ip}` } });
    cookie = r.headers.get("set-cookie")?.split(";")[0] ?? cookie;
    return { status: r.status, ...(await r.json()) };
  };
  const pedido = async (id) => (await fetch(`${url}/api/pedido?id=${id}`)).json();
  const compra = { nome: "Ana Souza", email: "Ana@Exemplo.com", cpfCnpj: "123.456.789-09", senha: "senha-da-ana" };
  const ate = () => Date.parse(db.prepare("SELECT licenca_ate FROM contas WHERE email = 'ana@exemplo.com'").get().licenca_ate);
  try {
    assert.equal((await post("/api/comprar", compra)).status, 503);
    assert.equal((await post("/api/painel/dados")).status, 401);
    const dono = { nome: "Dono", email: "Dono@Exemplo.com", senha: "senha-do-dono-1" };
    const vencido = criarConvite(db, Date.now() - 8 * 864e5);
    assert.equal((await post("/api/painel/primeiro-acesso", { ...dono, convite: vencido })).status, 403);
    assert.equal((await post("/api/painel/primeiro-acesso", dono)).status, 403);
    const convite = criarConvite(db);
    assert.equal((await post("/api/painel/primeiro-acesso", { ...dono, senha: "curta", convite })).status, 400);
    assert.equal((await post("/api/painel/primeiro-acesso", { ...dono, convite })).status, 200);
    assert.equal((await post("/api/painel/dados")).clientes[0].admin, 1);
    cookie = "";
    assert.equal((await post("/api/painel/primeiro-acesso", { ...dono, senha: "senha-do-invasor", convite })).status, 403);
    criarConta(db, "comum@exemplo.com", "senha-comum-1");
    assert.equal((await post("/api/painel/entrar", { email: "comum@exemplo.com", senha: "senha-comum-1" })).status, 403);
    assert.equal((await post("/api/painel/entrar", { email: dono.email, senha: "errada" })).status, 403);
    assert.equal((await post("/api/painel/entrar", dono)).status, 200);
    assert.equal((await post("/api/painel/bloquear", { email: dono.email, sim: true })).status, 400);
    assert.equal((await post("/api/entrar", { ...dono, dispositivo: "pc-dono" })).status, 200);
    assert.equal((await post("/api/painel/pix", { chave: "chave-errada-1234567890" })).status, 400);
    assert.equal((await post("/api/painel/pix", { chave: "chave-de-teste-1234567890" })).status, 200);

    const fbc = "fb.1.1767300000000.IwAR-abc_1";
    const a = await post("/api/comprar", { ...compra, fbc, campanha: "<script>" });
    assert.deepEqual({ ...db.prepare("SELECT medir, fbc, campanha FROM pedidos").get() }, { medir: 1, fbc, campanha: null });
    assert.equal((await pedido(a.pedido)).pix, "000201pix");
    assert.equal((await post("/api/entrar", { ...compra, dispositivo: "pc1" })).status, 401);
    const cobranca = () => db.prepare("SELECT cobranca FROM pedidos WHERE pago_em IS NULL").get().cobranca;
    pagos.add(cobranca());
    confirmarPedido(db, a.pedido);
    const primeira = ate();
    confirmarPedido(db, a.pedido);
    assert.equal(ate(), primeira);
    assert.equal((await pedido(a.pedido)).pago, true);
    const login = await post("/api/entrar", { ...compra, dispositivo: "pc1" });
    assert.equal(login.status, 200);

    const b = await post("/api/comprar", { ...compra, senha: "senha-do-invasor" });
    pagos.add(cobranca());
    assert.deepEqual(await pedido(b.pedido), { pago: true, email: "ana@exemplo.com", renovou: true, vitalicio: false });
    assert.equal(ate() - primeira, 365 * 864e5);
    assert.equal((await post("/api/entrar", { ...compra, senha: "senha-do-invasor", dispositivo: "pc1" })).status, 401);

    // Vitalício: cliente atual passa a não vencer, e uma renovação depois não encurta; plano inventado não gera Pix.
    assert.equal((await post("/api/comprar", { ...compra, plano: "constructor" })).status, 400);
    const c = await post("/api/comprar", { ...compra, plano: "vitalicio" });
    assert.equal((await pedido(c.pedido)).valor, 297);
    pagos.add(cobranca());
    confirmarPedido(db, c.pedido);
    assert.equal((await pedido(c.pedido)).vitalicio, true);
    assert.equal(new Date(ate()).getUTCFullYear(), 2999);
    await post("/api/painel/renovar", { email: compra.email, dias: 365 });
    assert.equal(new Date(ate()).getUTCFullYear(), 2999);
    const nova = { ...compra, email: "nova@exemplo.com", plano: "vitalicio" };
    confirmarPedido(db, (await post("/api/comprar", nova)).pedido);
    assert.equal((await post("/api/entrar", { ...nova, dispositivo: "pc9" })).status, 200);

    await post("/api/painel/bloquear", { email: compra.email, sim: true });
    assert.equal((await post("/api/renovar", { passe: login.passe })).status, 402);
    await post("/api/painel/bloquear", { email: compra.email, sim: false });
    assert.equal((await post("/api/renovar", { passe: login.passe })).status, 200);
    assert.equal((await post("/api/painel/criar", { email: compra.email, senha: "outra-senha", dias: 365 })).status, 409);
    assert.equal((await post("/api/painel/renovar", { email: compra.email, dias: "abc" })).status, 400);

    let ultimo;
    for (let i = 0; i < 11; i++) ultimo = await fetch(`${url}/api/painel/entrar`, { method: "POST", body: "{}", headers: { "x-forwarded-for": `1.1.1.${i}, 7.7.7.7` } });
    assert.equal(ultimo.status, 429);
  } finally {
    srv.close();
    asaas.close();
  }
});

test("site: catálogo e prévias dos estilos, com pedaços de vídeo", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "fm-site-"));
  writeFileSync(join(pasta, "a.mp4"), "0123456789");
  writeFileSync(join(pasta, "estilos.json"), "[]");
  const srv = criarServidor({ db: abrirBanco(":memory:"), chavePrivada: privada, pastaSite: pasta }).listen(0);
  try {
    const pedir = (a, range) => fetch(`http://127.0.0.1:${srv.address().port}/${a}`, { headers: range ? { range } : {} });
    const json = await pedir("estilos.json");
    assert.match(json.headers.get("content-type"), /json/);
    assert.equal(json.headers.get("cache-control"), "no-cache");
    assert.equal(await (await pedir("a.mp4")).text(), "0123456789");
    for (const [range, texto, faixa] of [["bytes=0-", "0123456789", "bytes 0-9/10"], ["bytes=3-5", "345", "bytes 3-5/10"], ["bytes=8-99", "89", "bytes 8-9/10"]]) {
      const r = await pedir("a.mp4", range);
      assert.equal(r.status, 206);
      assert.equal(r.headers.get("content-range"), faixa);
      assert.equal(await r.text(), texto);
    }
    assert.equal((await pedir("a.mp4", "bytes=10-")).status, 416);
  } finally {
    srv.close();
    rmSync(pasta, { recursive: true, force: true });
  }
});

test("pacote premium: só quem tem licença compra; libera só os estilos do pacote pago", async () => {
  const db = abrirBanco(":memory:");
  criarConta(db, "bia@exemplo.com", "senha-da-bia-1", 365);
  gravarAjuste(db, "asaas", "chave-de-teste-1234567890");
  const pagos = new Set();
  let n = 0;
  const asaas = createServer((req, res) => {
    const id = /pay_\d+/.exec(req.url)?.[0];
    res.end(JSON.stringify(req.url.includes("pixQrCode") ? { payload: "000201pix", encodedImage: "QUJD" } : id ? { status: pagos.has(id) ? "RECEIVED" : "PENDING" } : { id: `${req.url === "/payments" ? "pay" : "cus"}_${++n}` }));
  }).listen(0);
  const site = mkdtempSync(join(tmpdir(), "fm-site-"));
  mkdirSync(join(site, "estilos"));
  writeFileSync(join(site, "estilos", "pacotes.json"), JSON.stringify([{ id: "luxo", nome: "Luxo", preco: 67, resumo: "r" }, { id: "cinema", nome: "Cinema", preco: 67, resumo: "r" }]));
  const srv = criarServidor({ db, chavePrivada: privada, pastaSite: site, asaasUrl: `http://127.0.0.1:${asaas.address().port}` }).listen(0);
  const url = `http://127.0.0.1:${srv.address().port}`;
  let ip = 0;
  const post = async (rota, corpo = {}) => {
    const r = await fetch(url + rota, { method: "POST", body: JSON.stringify(corpo), headers: { "x-forwarded-for": `9.9.9.9, 10.1.0.${++ip}` } });
    return { status: r.status, ...(await r.json()) };
  };
  try {
    const { passe } = await post("/api/entrar", { email: "bia@exemplo.com", senha: "senha-da-bia-1", dispositivo: "pc1" });
    assert.deepEqual(lerPasse(passe, publica).pacotes, []);
    assert.deepEqual((await post("/api/estilos-premium", { passe })).estilos, []);
    const dados = { nome: "Bia Lima", cpfCnpj: "123.456.789-09", pacote: "luxo" };
    assert.equal((await post("/api/comprar-pacote", { ...dados, passe: "falso.passe" })).status, 401);
    assert.equal((await post("/api/comprar-pacote", { ...dados, pacote: "inexistente", passe })).status, 404);
    const { pedido } = await post("/api/comprar-pacote", { ...dados, passe });
    assert.equal(db.prepare("SELECT valor, pacote FROM pedidos WHERE id = ?").get(pedido).valor, 67);
    pagos.add(db.prepare("SELECT cobranca FROM pedidos WHERE id = ?").get(pedido).cobranca);
    assert.equal((await (await fetch(`${url}/api/pedido?id=${pedido}`)).json()).pago, true);
    // A conta continua com a mesma senha e a mesma licença; ganha só o pacote.
    assert.equal((await post("/api/entrar", { email: "bia@exemplo.com", senha: "senha-da-bia-1", dispositivo: "pc1" })).status, 200);
    const renovado = await post("/api/renovar", { passe });
    assert.deepEqual(lerPasse(renovado.passe, publica).pacotes, ["luxo"]);
    const premium = await post("/api/estilos-premium", { passe });
    assert.deepEqual(premium.pacotes, ["luxo"]);
    assert.ok(premium.estilos.length > 0 && premium.estilos.every((e) => e.pacote === "luxo" && e.direcao.length > 50 && e.codigo.includes("export default")));
    assert.equal((await post("/api/comprar-pacote", { ...dados, passe })).status, 409);
  } finally {
    srv.close();
    asaas.close();
    rmSync(site, { recursive: true, force: true });
  }
});

test("vendas: avisa só licença nova paga depois da política, uma vez, e tenta de novo se o painel cair", async () => {
  const db = abrirBanco(":memory:");
  const novo = (id, email, medir, pacote = null) =>
    db.prepare("INSERT INTO pedidos (id, email, nome, senha, cobranca, valor, pix, qr, pacote, medir, campanha) VALUES (?, ?, 'Nome Secreto', 'x:y', 'pay', 197, '', '', ?, ?, 'c1')").run(id, email, pacote, medir);
  novo("nova", "nova@exemplo.com", 1);
  novo("antiga", "antiga@exemplo.com", 0);
  novo("pacote", "nova@exemplo.com", 1, "vendas");
  novo("aberta", "aberta@exemplo.com", 1);
  criarConta(db, "cliente@exemplo.com", "senha-forte-1");
  novo("renova", "cliente@exemplo.com", 1);
  for (const id of ["nova", "antiga", "pacote", "renova"]) confirmarPedido(db, id);
  const recebidos = [];
  let status = 503;
  const painel = createServer(async (req, res) => {
    let t = "";
    for await (const d of req) t += d;
    recebidos.push({ chave: req.headers.authorization, ...JSON.parse(t) });
    res.writeHead(status).end("{}");
  }).listen(0);
  const avisar = (chave) => avisarVendas(db, { chave, url: `http://127.0.0.1:${painel.address().port}` });
  try {
    await avisar(undefined);
    assert.equal(recebidos.length, 0);
    await avisar("k");
    status = 200;
    await avisar("k");
    await avisar("k");
    assert.equal(recebidos.length, 2);
    assert.deepEqual(recebidos[1], { chave: "Bearer k", origem: "fusemotion", evento: "compra", event_id: "fusemotion-compra-nova", email: "nova@exemplo.com", valor: 197, moeda: "BRL", url: "https://fusemotion.com.br/comprar.html", campanha: "c1" });
  } finally {
    painel.close();
  }
});
