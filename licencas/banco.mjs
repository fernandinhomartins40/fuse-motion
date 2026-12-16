// Contas e licenças anuais em SQLite (node:sqlite, sem dependência). Senhas com scrypt e sal por conta.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

/** Quantos computadores podem usar a mesma licença ao mesmo tempo. */
export const MAX_PCS = 2;

export function abrirBanco(arquivo) {
  if (arquivo !== ":memory:") mkdirSync(dirname(arquivo), { recursive: true });
  const db = new DatabaseSync(arquivo);
  db.exec(`
    CREATE TABLE IF NOT EXISTS contas (
      email TEXT PRIMARY KEY,
      senha TEXT NOT NULL,
      licenca_ate TEXT NOT NULL,
      criada TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS pcs (
      email TEXT NOT NULL REFERENCES contas(email) ON DELETE CASCADE,
      dispositivo TEXT NOT NULL,
      nome TEXT NOT NULL DEFAULT '',
      visto TEXT NOT NULL DEFAULT (datetime('now')),
      PRIMARY KEY (email, dispositivo)
    );
  `);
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

/** Cria a conta ou, se já existe, troca a senha e soma os dias à licença. */
export function criarConta(db, email, senha, dias) {
  email = normalizarEmail(email);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("E-mail inválido.");
  if (String(senha).length < 8) throw new Error("A senha precisa de pelo menos 8 caracteres.");
  const atual = db.prepare("SELECT licenca_ate FROM contas WHERE email = ?").get(email);
  const ate = somarDias(atual?.licenca_ate ?? "", dias);
  db.prepare("INSERT INTO contas (email, senha, licenca_ate) VALUES (?, ?, ?) ON CONFLICT(email) DO UPDATE SET senha = excluded.senha, licenca_ate = excluded.licenca_ate")
    .run(email, hash(senha), ate);
  return ate;
}

export function renovar(db, email, dias) {
  const c = db.prepare("SELECT licenca_ate FROM contas WHERE email = ?").get(normalizarEmail(email));
  if (!c) throw new Error("Conta não encontrada.");
  const ate = somarDias(c.licenca_ate, dias);
  db.prepare("UPDATE contas SET licenca_ate = ? WHERE email = ?").run(ate, normalizarEmail(email));
  return ate;
}

export const liberarPcs = (db, email) => db.prepare("DELETE FROM pcs WHERE email = ?").run(normalizarEmail(email)).changes;

export const listar = (db) =>
  db.prepare("SELECT c.email, c.licenca_ate, COUNT(p.dispositivo) AS pcs FROM contas c LEFT JOIN pcs p USING (email) GROUP BY c.email ORDER BY c.licenca_ate").all();

/**
 * Confere conta, licença e limite de computadores. Com `senha` é um login; sem ela, uma renovação de passe
 * (o chamador já conferiu a assinatura). Devolve { licencaAte } ou { erro, status }.
 */
export function autorizar(db, { email, senha, dispositivo, nome = "" }, agora = Date.now()) {
  email = normalizarEmail(email);
  dispositivo = String(dispositivo ?? "").slice(0, 100);
  if (!dispositivo) return { erro: "Computador sem identificação.", status: 400 };
  const c = db.prepare("SELECT senha, licenca_ate FROM contas WHERE email = ?").get(email);
  if (senha !== undefined && (!c || !confere(String(senha), c.senha))) return { erro: "E-mail ou senha incorretos.", status: 401 };
  if (!c) return { erro: "Conta não encontrada.", status: 401 };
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
