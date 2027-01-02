// Contas e licenças anuais em SQLite (node:sqlite, sem dependência). Senhas com scrypt e sal por conta.
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Quantos computadores podem usar a mesma licença ao mesmo tempo. */
export const MAX_PCS = 2;

/** Data da licença vitalícia. As telas mostram "vitalícia" para qualquer data depois de 2100. */
export const SEM_FIM = "2999-12-31T00:00:00.000Z";

/** Erro com mensagem que pode ir para a tela do cliente. */
export class Aviso extends Error {
  constructor(mensagem, status = 400) {
    super(mensagem);
    this.status = status;
  }
}

export function abrirBanco(arquivo) {
  if (arquivo !== ":memory:") mkdirSync(dirname(arquivo), { recursive: true });
  const db = new DatabaseSync(arquivo);
  db.exec(`
    CREATE TABLE IF NOT EXISTS contas (
      email TEXT PRIMARY KEY,
      senha TEXT NOT NULL,
      licenca_ate TEXT NOT NULL,
      nome TEXT NOT NULL DEFAULT '',
      bloqueada INTEGER NOT NULL DEFAULT 0,
      admin INTEGER NOT NULL DEFAULT 0,
      criada TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS pcs (
      email TEXT NOT NULL REFERENCES contas(email) ON DELETE CASCADE,
      dispositivo TEXT NOT NULL,
      nome TEXT NOT NULL DEFAULT '',
      visto TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (email, dispositivo)
    );
    CREATE TABLE IF NOT EXISTS pedidos (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      nome TEXT NOT NULL,
      senha TEXT NOT NULL,
      cobranca TEXT NOT NULL,
      valor REAL NOT NULL,
      pix TEXT NOT NULL,
      qr TEXT NOT NULL,
      renovou INTEGER NOT NULL DEFAULT 0,
      criado TEXT NOT NULL DEFAULT (datetime('now')),
      pago_em TEXT
    );
    CREATE TABLE IF NOT EXISTS ajustes (chave TEXT PRIMARY KEY, valor TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS pacotes_conta (
      email TEXT NOT NULL,
      pacote TEXT NOT NULL,
      desde TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (email, pacote)
    );
  `);
  // Pedidos de antes dos pacotes de estilos: pacote vazio = licença anual.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('pedidos') WHERE name = 'pacote'").get()) db.exec("ALTER TABLE pedidos ADD COLUMN pacote TEXT");
  // Plano da licença: vazio = anual; "vitalicio" não vence.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('pedidos') WHERE name = 'plano'").get()) db.exec("ALTER TABLE pedidos ADD COLUMN plano TEXT");
  // Medição dos anúncios (vendas.mjs): pedido de antes da política de privacidade fica com medir = 0 e nunca sai daqui.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('pedidos') WHERE name = 'medir'").get())
    db.exec("ALTER TABLE pedidos ADD COLUMN medir INTEGER NOT NULL DEFAULT 0; ALTER TABLE pedidos ADD COLUMN avisado INTEGER NOT NULL DEFAULT 0; ALTER TABLE pedidos ADD COLUMN fbc TEXT; ALTER TABLE pedidos ADD COLUMN campanha TEXT");
  // Banco criado antes do super admin.
  if (!db.prepare("SELECT 1 FROM pragma_table_info('contas') WHERE name = 'admin'").get()) db.exec("ALTER TABLE contas ADD COLUMN admin INTEGER NOT NULL DEFAULT 0");
  return db;
}

const hash = (senha, sal = randomBytes(16).toString("hex")) => `${sal}:${scryptSync(senha, sal, 64).toString("hex")}`;
const confere = (senha, guardada) => {
  const [sal, h] = guardada.split(":");
  const a = Buffer.from(h, "hex");
  const b = scryptSync(senha, sal, 64);
  return a.length === b.length && timingSafeEqual(a, b);
};
export const normalizarEmail = (e) => String(e ?? "").trim().toLowerCase();
const somarDias = (base, dias) => new Date(Math.max(Date.parse(base) || 0, Date.now()) + dias * 864e5).toISOString();

/** Confere e-mail e senha de uma conta nova. Devolve o e-mail normalizado e a senha já protegida. */
export function prepararConta(email, senha) {
  email = normalizarEmail(email);
  if (email.length > 200 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Aviso("E-mail inválido.");
  senha = String(senha ?? "");
  if (senha.length < 8 || senha.length > 200) throw new Aviso("A senha precisa de pelo menos 8 caracteres.");
  return { email, senha: hash(senha) };
}

function conferirDias(dias) {
  if (!Number.isInteger(dias) || dias < 1 || dias > 3650) throw new Aviso("Informe de 1 a 3650 dias.");
}

/** Cria a conta. Se o e-mail já existe, recusa: para mudar algo, use renovar ou trocarSenha. */
export function criarConta(db, email, senha, dias = 365, nome = "") {
  conferirDias(dias);
  const c = prepararConta(email, senha);
  const ate = somarDias("", dias);
  const { changes } = db.prepare("INSERT INTO contas (email, senha, licenca_ate, nome) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING").run(c.email, c.senha, ate, String(nome).slice(0, 120));
  if (!changes) throw new Aviso("Já existe um cliente com esse e-mail.", 409);
  return ate;
}

export function renovar(db, email, dias = 365) {
  conferirDias(dias);
  const c = db.prepare("SELECT licenca_ate FROM contas WHERE email = ?").get(normalizarEmail(email));
  if (!c) throw new Aviso("Conta não encontrada.", 404);
  const ate = c.licenca_ate >= SEM_FIM ? SEM_FIM : somarDias(c.licenca_ate, dias);
  db.prepare("UPDATE contas SET licenca_ate = ? WHERE email = ?").run(ate, normalizarEmail(email));
  return ate;
}

export function trocarSenha(db, email, senha) {
  const c = prepararConta(email, senha);
  if (!db.prepare("UPDATE contas SET senha = ? WHERE email = ?").run(c.senha, c.email).changes) throw new Aviso("Conta não encontrada.", 404);
}

/** Bloqueado, o app perde o acesso na próxima conferência (até 6 horas com internet, 14 dias sem). */
export function bloquear(db, email, sim) {
  if (sim && db.prepare("SELECT 1 FROM contas WHERE email = ? AND admin = 1").get(normalizarEmail(email))) throw new Aviso("O super admin não pode ser bloqueado.");
  if (!db.prepare("UPDATE contas SET bloqueada = ? WHERE email = ?").run(sim ? 1 : 0, normalizarEmail(email)).changes) throw new Aviso("Conta não encontrada.", 404);
}

const resumo = (texto) => createHash("sha256").update(String(texto ?? "")).digest("hex");

/** Convite de uso único para criar o super admin. Só o resumo fica no banco; um convite novo anula o anterior. */
export function criarConvite(db, agora = Date.now()) {
  const convite = randomBytes(32).toString("base64url");
  gravarAjuste(db, "convite", `${resumo(convite)}:${agora + 7 * 864e5}`);
  return convite;
}

/** Cria o super admin (ou promove a conta e troca a senha, se o e-mail já existe). Vale também como licença do app. */
export function criarAdmin(db, { convite, nome, email, senha }, agora = Date.now()) {
  const [certo, ate] = (lerAjuste(db, "convite") ?? "").split(":");
  if (!certo || resumo(convite) !== certo || Number(ate) < agora) throw new Aviso("Este link já foi usado ou venceu. Peça um novo.", 403);
  if (String(senha ?? "").length < 10) throw new Aviso("A senha do super admin precisa de pelo menos 10 caracteres.");
  const c = prepararConta(email, senha);
  db.prepare("INSERT INTO contas (email, senha, licenca_ate, nome, admin) VALUES (?, ?, ?, ?, 1) ON CONFLICT(email) DO UPDATE SET senha = excluded.senha, licenca_ate = excluded.licenca_ate, nome = excluded.nome, admin = 1, bloqueada = 0")
    .run(c.email, c.senha, somarDias("", 3650), String(nome ?? "").trim().slice(0, 120));
  db.prepare("DELETE FROM ajustes WHERE chave = 'convite'").run();
}

export function conferirAdmin(db, email, senha) {
  const c = db.prepare("SELECT senha FROM contas WHERE email = ? AND admin = 1").get(normalizarEmail(email));
  return !!c && confere(String(senha ?? ""), c.senha);
}

/** Libera a licença de um pedido pago. Pode ser chamada várias vezes: só a primeira soma os dias. */
export function confirmarPedido(db, id) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const { changes } = db.prepare("UPDATE pedidos SET pago_em = datetime('now') WHERE id = ? AND pago_em IS NULL").run(id);
    const p = changes && db.prepare("SELECT email, nome, senha, pacote, plano FROM pedidos WHERE id = ?").get(id);
    if (p?.pacote) {
      // Pacote de estilos: só libera para a conta que pediu (o pedido nasce de um passe válido).
      db.prepare("INSERT INTO pacotes_conta (email, pacote) VALUES (?, ?) ON CONFLICT DO NOTHING").run(p.email, p.pacote);
      db.prepare("UPDATE pedidos SET qr = '', pix = '' WHERE id = ?").run(id);
    } else if (p) {
      // Quem já é cliente mantém a senha atual: pagar com o e-mail de outra pessoa não dá acesso à conta dela.
      const nova = db.prepare("INSERT INTO contas (email, senha, licenca_ate, nome) VALUES (?, ?, ?, ?) ON CONFLICT(email) DO NOTHING").run(p.email, p.senha, p.plano === "vitalicio" ? SEM_FIM : somarDias("", 365), p.nome).changes;
      if (!nova && p.plano === "vitalicio") db.prepare("UPDATE contas SET licenca_ate = ? WHERE email = ?").run(SEM_FIM, p.email);
      else if (!nova) renovar(db, p.email, 365);
      db.prepare("UPDATE pedidos SET renovou = ?, senha = '', qr = '', pix = '' WHERE id = ?").run(nova ? 0 : 1, id);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

export const pacotesDe = (db, email) => db.prepare("SELECT pacote FROM pacotes_conta WHERE email = ? ORDER BY desde").all(normalizarEmail(email)).map((x) => x.pacote);

export const lerAjuste = (db, chave) => db.prepare("SELECT valor FROM ajustes WHERE chave = ?").get(chave)?.valor;
export const gravarAjuste = (db, chave, valor) =>
  db.prepare("INSERT INTO ajustes (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor").run(chave, valor);

export const liberarPcs = (db, email) => db.prepare("DELETE FROM pcs WHERE email = ?").run(normalizarEmail(email)).changes;

export const listar = (db) =>
  db.prepare("SELECT c.email, c.nome, c.licenca_ate, c.bloqueada, c.admin, COUNT(p.dispositivo) AS pcs FROM contas c LEFT JOIN pcs p USING (email) GROUP BY c.email ORDER BY c.licenca_ate").all();

/**
 * Confere conta, licença e limite de computadores. Com `senha` é um login; sem ela, uma renovação de passe
 * (o chamador já conferiu a assinatura). Devolve { licencaAte } ou { erro, status }.
 */
export function autorizar(db, { email, senha, dispositivo, nome = "" }, agora = Date.now()) {
  email = normalizarEmail(email);
  dispositivo = String(dispositivo ?? "").slice(0, 100);
  if (!dispositivo) return { erro: "Computador sem identificação.", status: 400 };
  const c = db.prepare("SELECT senha, licenca_ate, bloqueada FROM contas WHERE email = ?").get(email);
  if (senha !== undefined && (!c || !confere(String(senha), c.senha))) return { erro: "E-mail ou senha incorretos.", status: 401 };
  if (!c) return { erro: "Conta não encontrada.", status: 401 };
  if (c.bloqueada) return { erro: "Sua licença está bloqueada. Fale com o suporte.", status: 402 };
  if (Date.parse(c.licenca_ate) <= agora) return { erro: "Sua licença anual venceu. Renove para continuar.", status: 402 };
  const conhecido = db.prepare("SELECT 1 FROM pcs WHERE email = ? AND dispositivo = ?").get(email, dispositivo);
  if (!conhecido) {
    // Renovar passe de um PC removido não vale: precisa entrar de novo com a senha.
    if (senha === undefined) return { erro: "Este computador foi desconectado da licença. Entre de novo.", status: 401 };
    const { n } = db.prepare("SELECT COUNT(*) AS n FROM pcs WHERE email = ?").get(email);
    if (n >= MAX_PCS) return { erro: `Esta licença já está em ${MAX_PCS} computadores. Saia em um deles ou fale com o suporte.`, status: 409 };
    db.prepare("INSERT INTO pcs (email, dispositivo, nome) VALUES (?, ?, ?)").run(email, dispositivo, String(nome).slice(0, 80));
  } else {
    db.prepare("UPDATE pcs SET visto = datetime('now') WHERE email = ? AND dispositivo = ?").run(email, dispositivo);
  }
  return { email, licencaAte: c.licenca_ate };
}

export const sair = (db, email, dispositivo) => db.prepare("DELETE FROM pcs WHERE email = ? AND dispositivo = ?").run(normalizarEmail(email), String(dispositivo)).changes;
