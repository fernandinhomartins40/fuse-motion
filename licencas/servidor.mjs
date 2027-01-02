// Servidor do Fusemotion: site, login e renovação do passe, compra com Pix e painel do dono.
// Sem dependências (node:http + node:sqlite). Sobe com iniciar.mjs.
import { createPublicKey, randomBytes } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";
import { autorizar, Aviso, bloquear, conferirAdmin, criarAdmin, criarConta, lerAjuste, liberarPcs, listar, pacotesDe, renovar, sair, trocarSenha } from "./banco.mjs";
import { criarCompras } from "./compra.mjs";
import { lerPasse, novoPasse } from "./passe.mjs";
import { avisarVendas } from "./vendas.mjs";

const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webp": "image/webp", ".png": "image/png", ".json": "application/json; charset=utf-8", ".mp4": "video/mp4" };
const SESSAO = 12 * 3600_000;

/** Lê o site inteiro uma vez: só o que está nesta lista pode ser servido. */
function carregarSite(pasta) {
  const arquivos = new Map();
  for (const a of pasta ? readdirSync(pasta, { recursive: true, withFileTypes: true }) : []) {
    const tipo = TIPOS[extname(a.name)];
    if (!a.isFile() || !tipo) continue;
    const caminho = join(a.parentPath, a.name);
    const url = caminho.slice(pasta.length).replaceAll("\\", "/");
    arquivos.set(url.replace(/index\.html$/, ""), { tipo, corpo: readFileSync(caminho) });
  }
  arquivos.set("/painel", { tipo: TIPOS[".html"], corpo: readFileSync(new URL("./painel.html", import.meta.url)) });
  return arquivos;
}

export function criarServidor({ db, chavePrivada, pastaSite, asaasUrl, chaveVendas }) {
  const chavePublica = createPublicKey(chavePrivada).export({ type: "spki", format: "pem" });
  const compras = criarCompras({ db, asaasUrl });
  const site = carregarSite(pastaSite);
  // Pacotes à venda (públicos, no site) e as direções dos estilos premium (só para quem comprou).
  const pacotes = JSON.parse(site.get("/estilos/pacotes.json")?.corpo ?? "[]");
  const premium = JSON.parse(readFileSync(new URL("./premium.json", import.meta.url), "utf8"));
  /** Passe assinado e licença em dia: devolve { email } ou o erro. */
  const cliente = (b) => {
    const p = lerPasse(b.passe, chavePublica);
    if (!p) return { erro: "Passe inválido. Entre de novo.", status: 401 };
    return autorizar(db, { email: p.email, dispositivo: p.dispositivo });
  };

  // Limite simples contra tentativa de senha: 10 pedidos por minuto por IP.
  let tentativas = new Map();
  const demais = (ip) => {
    const n = (tentativas.get(ip) ?? 0) + 1;
    tentativas.set(ip, n);
    return n > 10;
  };

  // shortcut: sessões do painel ficam na memória; reiniciar o servidor pede a senha de novo.
  const sessoes = new Map();
  const logado = (req) => (sessoes.get(/(?:^|;\s*)painel=([\w-]+)/.exec(req.headers.cookie ?? "")?.[1]) ?? 0) > Date.now();

  const abrirSessao = (res) => {
    const id = randomBytes(32).toString("base64url");
    sessoes.set(id, Date.now() + SESSAO);
    res.setHeader("set-cookie", `painel=${id}; Path=/api/painel; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSAO / 1000}`);
    return { ok: true };
  };

  const publicas = {
    "/api/entrar": (b) => {
      const r = autorizar(db, { email: b.email, senha: String(b.senha ?? ""), dispositivo: b.dispositivo, nome: b.nome });
      return r.erro ? r : { passe: novoPasse({ email: r.email, dispositivo: b.dispositivo, licencaAte: r.licencaAte, pacotes: pacotesDe(db, r.email) }, chavePrivada) };
    },
    "/api/renovar": (b) => {
      const p = lerPasse(b.passe, chavePublica);
      if (!p) return { erro: "Passe inválido. Entre de novo.", status: 401 };
      const r = autorizar(db, { email: p.email, dispositivo: p.dispositivo });
      return r.erro ? r : { passe: novoPasse({ email: r.email, dispositivo: p.dispositivo, licencaAte: r.licencaAte, pacotes: pacotesDe(db, r.email) }, chavePrivada) };
    },
    "/api/sair": (b) => {
      const p = lerPasse(b.passe, chavePublica);
      if (p) sair(db, p.email, p.dispositivo);
      return { ok: true };
    },
    "/api/comprar": (b) => compras.comprar(b),
    "/api/comprar-pacote": (b) => {
      const c = cliente(b);
      if (c.erro) return c;
      const pacote = pacotes.find((x) => x.id === b.pacote);
      if (!pacote) return { erro: "Pacote não encontrado.", status: 404 };
      if (pacotesDe(db, c.email).includes(pacote.id)) return { erro: "Você já tem este pacote.", status: 409 };
      return compras.comprarPacote({ email: c.email, nome: b.nome, cpfCnpj: b.cpfCnpj, pacote: pacote.id, titulo: pacote.nome });
    },
    "/api/estilos-premium": (b) => {
      const c = cliente(b);
      if (c.erro) return c;
      const meus = new Set(pacotesDe(db, c.email));
      return { pacotes: [...meus], estilos: premium.filter((e) => meus.has(e.pacote)) };
    },
    "/api/painel/entrar": (b, res) => (conferirAdmin(db, b.email, b.senha) ? abrirSessao(res) : { erro: "E-mail ou senha incorretos.", status: 403 }),
    "/api/painel/primeiro-acesso": (b, res) => {
      criarAdmin(db, b);
      sessoes.clear();
      return abrirSessao(res);
    },
  };
  // Só com a sessão do painel.
  const doPainel = {
    "/api/painel/dados": () => ({
      clientes: listar(db),
      pedidos: db.prepare("SELECT email, nome, valor, pacote, plano, criado, pago_em FROM pedidos ORDER BY criado DESC LIMIT 100").all(),
      pix: !!lerAjuste(db, "asaas"),
    }),
    "/api/painel/criar": (b) => ({ ate: criarConta(db, b.email, b.senha, Number(b.dias), b.nome ?? "") }),
    "/api/painel/renovar": (b) => ({ ate: renovar(db, b.email, Number(b.dias)) }),
    "/api/painel/bloquear": (b) => (bloquear(db, b.email, b.sim === true), { ok: true }),
    "/api/painel/senha": (b) => (trocarSenha(db, b.email, b.senha), { ok: true }),
    "/api/painel/liberar-pcs": (b) => ({ removidos: Number(liberarPcs(db, b.email)) }),
    "/api/painel/pix": async (b) => (await compras.ligar(b.chave), { ok: true }),
    "/api/painel/sair": () => (sessoes.clear(), { ok: true }),
  };

  const srv = createServer(async (req, res) => {
    res.setHeader("x-content-type-options", "nosniff");
    res.setHeader("x-frame-options", "DENY");
    res.setHeader("referrer-policy", "no-referrer");
    const responder = (status, dado) => {
      res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(JSON.stringify(dado));
    };
    try {
      const url = new URL(req.url ?? "/", "http://x");
      if (req.method === "GET" || req.method === "HEAD") {
        if (url.pathname === "/api/saude") return responder(200, { ok: true });
        if (url.pathname === "/api/pedido") return responder(200, await compras.consultar(url.searchParams.get("id")));
        const arquivo = site.get(url.pathname);
        if (!arquivo) return responder(404, { erro: "Não encontrado." });
        const tamanho = arquivo.corpo.length;
        const cabecalhos = { "content-type": arquivo.tipo, "accept-ranges": "bytes", "cache-control": /html|json|javascript/.test(arquivo.tipo) ? "no-cache" : "public, max-age=86400" };
        // O player de vídeo pede pedaços do arquivo ("bytes=0-", "bytes=500-999").
        const faixa = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
        const de = faixa ? Number(faixa[1]) : 0;
        const ate = faixa?.[2] ? Math.min(Number(faixa[2]), tamanho - 1) : tamanho - 1;
        if (faixa && de > ate) {
          res.writeHead(416, { "content-range": `bytes */${tamanho}` });
          return res.end();
        }
        res.writeHead(faixa ? 206 : 200, { ...cabecalhos, "content-length": ate - de + 1, ...(faixa && { "content-range": `bytes ${de}-${ate}/${tamanho}` }) });
        return res.end(req.method === "HEAD" ? undefined : arquivo.corpo.subarray(de, ate + 1));
      }
      const publica = Object.hasOwn(publicas, url.pathname);
      const rota = publica ? publicas[url.pathname] : Object.hasOwn(doPainel, url.pathname) ? doPainel[url.pathname] : undefined;
      if (req.method !== "POST" || !rota) return responder(404, { erro: "Não encontrado." });
      if (!publica && !logado(req)) return responder(401, { erro: "Entre no painel." });
      // O último endereço é o que o nginx da VPS acrescentou; os anteriores podem ser inventados por quem pede.
      const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "").split(",").at(-1).trim();
      if (publica && demais(ip)) return responder(429, { erro: "Muitas tentativas. Espere um minuto." });

      let texto = "";
      req.setEncoding("utf8");
      for await (const d of req) {
        texto += d;
        if (texto.length > 10_000) throw new Aviso("Pedido grande demais.", 413);
      }
      let corpo;
      try {
        corpo = JSON.parse(texto || "{}");
      } catch {
        /* cai no aviso abaixo */
      }
      if (!corpo || typeof corpo !== "object") throw new Aviso("Pedido inválido.");
      const r = await rota(corpo, res);
      if (r.erro) return responder(r.status ?? 400, { erro: r.erro });
      responder(200, r);
    } catch (e) {
      if (res.headersSent || res.destroyed) return;
      if (e instanceof Aviso) return responder(e.status, { erro: e.message });
      console.error(e);
      responder(500, { erro: "Algo deu errado aqui. Tente de novo." });
    }
  });

  const zerar = setInterval(() => (tentativas = new Map()), 60_000);
  let conferindo = false;
  const pendentes = setInterval(async () => {
    if (conferindo) return;
    conferindo = true;
    await compras.conferirPendentes().catch(console.error);
    await avisarVendas(db, { chave: chaveVendas }).catch(console.error);
    conferindo = false;
  }, 120_000);
  srv.on("close", () => {
    clearInterval(zerar);
    clearInterval(pendentes);
  });
  return srv;
}
