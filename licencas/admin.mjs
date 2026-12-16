// Administração das licenças, rodada no servidor:
//   node admin.mjs criar <email> <senha> [dias=365]   cria a conta ou soma dias e troca a senha
//   node admin.mjs renovar <email> [dias=365]
//   node admin.mjs liberar-pcs <email>                 tira todos os computadores da licença
//   node admin.mjs listar
import { abrirBanco, criarConta, liberarPcs, listar, renovar } from "./banco.mjs";

const db = abrirBanco(process.env.LICENCAS_BANCO ?? "/dados/licencas.db");
const [cmd, a, b, c] = process.argv.slice(2);
try {
  if (cmd === "criar") console.log("Licença até", criarConta(db, a, b, Number(c ?? 365)));
  else if (cmd === "renovar") console.log("Licença até", renovar(db, a, Number(b ?? 365)));
  else if (cmd === "liberar-pcs") console.log("Computadores removidos:", liberarPcs(db, a));
  else if (cmd === "listar") console.table(listar(db));
  else console.log("Uso: node admin.mjs criar|renovar|liberar-pcs|listar ...");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
