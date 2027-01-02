// Variáveis: LICENCA_CHAVE_PRIVADA (PEM Ed25519, segredo), LICENCAS_BANCO (arquivo .db),
// SITE (pasta do site), PORTA (padrão 8787) e PAINEL_VENDAS_CHAVE (segredo; vazia = não avisa as vendas).
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { abrirBanco } from "./banco.mjs";
import { criarServidor } from "./servidor.mjs";

const chavePrivada = process.env.LICENCA_CHAVE_PRIVADA?.replace(/\\n/g, "\n");
if (!chavePrivada) throw new Error("Falta LICENCA_CHAVE_PRIVADA.");
const arquivo = process.env.LICENCAS_BANCO ?? "/dados/licencas.db";
const db = abrirBanco(arquivo);

// Cópia diária do banco (as 14 últimas), na mesma pasta de dados.
const copias = join(dirname(arquivo), "copias");
function copiar() {
  try {
    mkdirSync(copias, { recursive: true });
    const nome = join(copias, `licencas-${new Date().toISOString().slice(0, 10)}.db`);
    rmSync(nome, { force: true });
    db.prepare("VACUUM INTO ?").run(nome);
    for (const velha of readdirSync(copias).sort().slice(0, -14)) rmSync(join(copias, velha));
  } catch (e) {
    console.error("Cópia do banco falhou:", e.message);
  }
}
copiar();
setInterval(copiar, 24 * 3600_000);

const porta = Number(process.env.PORTA ?? 8787);
const pastaSite = resolve(process.env.SITE ?? fileURLToPath(new URL("../site", import.meta.url)));
criarServidor({ db, chavePrivada, pastaSite, chaveVendas: process.env.PAINEL_VENDAS_CHAVE }).listen(porta, () => console.log(`Fusemotion na porta ${porta}`));
process.on("SIGTERM", () => process.exit(0));
