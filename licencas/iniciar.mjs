// Variáveis: LICENCA_CHAVE_PRIVADA (PEM Ed25519, segredo), LICENCAS_BANCO (arquivo .db), PORTA (padrão 8787).
import { abrirBanco } from "./banco.mjs";
import { criarServidor } from "./servidor.mjs";

const chavePrivada = process.env.LICENCA_CHAVE_PRIVADA?.replace(/\\n/g, "\n");
if (!chavePrivada) throw new Error("Falta LICENCA_CHAVE_PRIVADA.");
const db = abrirBanco(process.env.LICENCAS_BANCO ?? "/dados/licencas.db");
const porta = Number(process.env.PORTA ?? 8787);
criarServidor({ db, chavePrivada }).listen(porta, () => console.log(`Licenças do Fusemotion na porta ${porta}`));
