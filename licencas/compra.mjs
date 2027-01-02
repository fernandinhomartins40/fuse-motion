// Compra da licença (anual ou vitalícia) com Pix pelo Asaas. Sem webhook: o servidor pergunta ao Asaas se o pedido foi pago,
// quando a tela do cliente consulta e também de tempos em tempos (para quem paga e fecha a página).
import { randomBytes } from "node:crypto";
import { Aviso, confirmarPedido, gravarAjuste, lerAjuste, prepararConta } from "./banco.mjs";

export const PLANOS = { anual: { valor: 197, descricao: "Fusemotion: licença anual" }, vitalicio: { valor: 297, descricao: "Fusemotion: licença vitalícia" } };
export const PRECO_PACOTE = 67;
const PAGO = new Set(["RECEIVED", "CONFIRMED"]);
/** Origem do anúncio, vinda do navegador: valor estranho é descartado, nunca barra a compra. */
const origem = (valor, formato) => (typeof valor === "string" && formato.test(valor) ? valor : null);

export function criarCompras({ db, asaasUrl = "https://api.asaas.com/v3" }) {
  async function asaas(metodo, rota, corpo, chave = lerAjuste(db, "asaas")) {
    if (!chave) throw new Aviso("A compra pelo site ainda não está ligada. Volte em breve.", 503);
    let r;
    try {
      r = await fetch(asaasUrl + rota, {
        method: metodo,
        headers: { "content-type": "application/json", access_token: chave, "user-agent": "Fusemotion" },
        body: corpo && JSON.stringify(corpo),
        signal: AbortSignal.timeout(15_000),
      });
    } catch {
      throw new Aviso("O pagamento está fora do ar no momento. Tente de novo em instantes.", 502);
    }
    const dado = await r.json().catch(() => ({}));
    if (r.status === 400) throw new Aviso(dado.errors?.[0]?.description ?? "Dados recusados pelo Asaas.");
    if (!r.ok) {
      // Nunca registrar a chave nem o corpo (tem CPF).
      console.error("Falha no Asaas", metodo, rota.replace(/pay_\w+/, "pay_*"), r.status);
      throw new Aviso("Não foi possível falar com o Asaas. Tente de novo em instantes.", 502);
    }
    return dado;
  }

  const consultado = new Map();
  async function conferir(p) {
    // A tela pergunta a cada poucos segundos; o Asaas só é consultado uma vez a cada 4 s por pedido.
    if (Date.now() - (consultado.get(p.id) ?? 0) < 4000) return;
    consultado.set(p.id, Date.now());
    const { status } = await asaas("GET", `/payments/${p.cobranca}`);
    if (PAGO.has(status)) {
      confirmarPedido(db, p.id);
      consultado.delete(p.id);
    }
  }

  /** Cria a cobrança Pix e o pedido. pacote vazio = licença. */
  async function cobrar({ nome, cpfCnpj, email, senha, valor, descricao, pacote = null }) {
    nome = String(nome ?? "").trim().slice(0, 120);
    const documento = String(cpfCnpj ?? "").replace(/\D/g, "");
    if (nome.length < 3) throw new Aviso("Informe o seu nome completo.");
    if (documento.length !== 11 && documento.length !== 14) throw new Aviso("CPF ou CNPJ inválido.");
    const id = randomBytes(18).toString("base64url");
    const cliente = await asaas("POST", "/customers", { name: nome, email, cpfCnpj: documento, notificationDisabled: true });
    const vence = new Date(Date.now() + 864e5).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const cobranca = await asaas("POST", "/payments", { customer: cliente.id, billingType: "PIX", value: valor, dueDate: vence, description: descricao, externalReference: `fusemotion:${id}` });
    const qr = await asaas("GET", `/payments/${cobranca.id}/pixQrCode`);
    db.prepare("INSERT INTO pedidos (id, email, nome, senha, cobranca, valor, pix, qr, pacote) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .run(id, email, nome, senha, cobranca.id, valor, qr.payload, qr.encodedImage, pacote);
    return { pedido: id };
  }

  return {
    async comprar({ nome, email, cpfCnpj, senha, plano = "anual", fbc, campanha }) {
      if (!Object.hasOwn(PLANOS, plano)) throw new Aviso("Plano não encontrado.");
      if (String(nome ?? "").trim().length < 3) throw new Aviso("Informe o seu nome completo.");
      const conta = prepararConta(email, senha);
      const r = await cobrar({ nome, cpfCnpj, email: conta.email, senha: conta.senha, ...PLANOS[plano] });
      db.prepare("UPDATE pedidos SET plano = ?, medir = 1, fbc = ?, campanha = ? WHERE id = ?").run(plano, origem(fbc, /^fb\.1\.\d{10,16}\.[\w-]{1,500}$/), origem(campanha, /^[\w .|-]{1,60}$/), r.pedido);
      return r;
    },

    /** Pacote de estilos premium para uma conta que já tem licença (o e-mail vem do passe conferido). */
    comprarPacote({ email, nome, cpfCnpj, pacote, titulo }) {
      return cobrar({ nome, cpfCnpj, email, senha: "", valor: PRECO_PACOTE, descricao: `Fusemotion: pacote ${titulo}`, pacote });
    },

    async consultar(id) {
      const ler = () => db.prepare("SELECT id, email, cobranca, valor, pix, qr, renovou, pago_em, plano FROM pedidos WHERE id = ?").get(String(id ?? ""));
      let p = ler();
      if (!p) throw new Aviso("Pedido não encontrado.", 404);
      if (!p.pago_em) {
        // Asaas fora do ar não pode esconder o QR Code de quem está pagando.
        await conferir(p).catch(() => undefined);
        p = ler();
      }
      return p.pago_em ? { pago: true, email: p.email, renovou: !!p.renovou, vitalicio: p.plano === "vitalicio" } : { pago: false, email: p.email, valor: p.valor, pix: p.pix, qr: p.qr };
    },

    // shortcut: consulta um por um os pedidos abertos dos últimos 3 dias; trocar por webhook do Asaas se passar de centenas por dia.
    async conferirPendentes() {
      if (!lerAjuste(db, "asaas")) return;
      for (const p of db.prepare("SELECT id, cobranca FROM pedidos WHERE pago_em IS NULL AND criado > datetime('now', '-3 days')").all()) {
        await conferir(p).catch((e) => console.error("Pedido não conferido:", e.message));
      }
    },

    /** Testa a chave no Asaas antes de guardar. */
    async ligar(chave) {
      chave = String(chave ?? "").trim();
      if (!/^[\x21-\x7e]{20,400}$/.test(chave)) throw new Aviso("Essa chave não parece ser do Asaas.");
      await asaas("GET", "/customers?limit=1", undefined, chave).catch(() => {
        throw new Aviso("O Asaas recusou essa chave. Confira se copiou inteira e se é de produção.");
      });
      gravarAjuste(db, "asaas", chave);
    },
  };
}
