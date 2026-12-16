// Gera o link de primeiro acesso do super admin (vale 7 dias, uma vez só). Também serve para quem esqueceu a senha:
//   ssh fusemotion-vps docker exec fusemotion-web-1 node convite.mjs
import { abrirBanco, criarConvite } from "./banco.mjs";

const db = abrirBanco(process.env.LICENCAS_BANCO ?? "/dados/licencas.db");
console.log(`https://fusemotion.com.br/painel#convite=${criarConvite(db)}`);
