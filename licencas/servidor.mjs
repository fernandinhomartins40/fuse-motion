// Servidor de licenças do Fusemotion: login, renovação do passe e saída. Sem dependências (node:http + node:sqlite).
// Sobe com iniciar.mjs.
import { createPublicKey } from "node:crypto";
import { createServer } from "node:http";
import { autorizar, sair } from "./banco.mjs";
import { lerPasse, novoPasse } from "./passe.mjs";

export function criarServidor({ db, chavePrivada }) {
  const chavePublica = createPublicKey(chavePrivada).export({ type: "spki", format: "pem" });
  // Limite simples contra tentativa de senha: 10 pedidos por minuto por IP.
  const tentativas = new Map();
  const demais = (ip) => {
    const agora = Date.now();
    const lista = (tentativas.get(ip) ?? []).filter((t) => agora - t < 60_000);
    lista.push(agora);
    tentativas.set(ip, lista);
    return lista.length > 10;
  };

  const rotas = {
    "/api/entrar": (b) => {
      const r = autorizar(db, { email: b.email, senha: String(b.senha ?? ""), dispositivo: b.dispositivo, nome: b.nome });
      return r.erro ? r : { passe: novoPasse({ email: r.email, dispositivo: b.dispositivo, licencaAte: r.licencaAte }, chavePrivada) };
    },
    "/api/renovar": (b) => {
      const p = lerPasse(b.passe, chavePublica);
      if (!p) return { erro: "Passe inválido. Entre de novo.", status: 401 };
      const r = autorizar(db, { email: p.email, dispositivo: p.dispositivo });
      return r.erro ? r : { passe: novoPasse({ email: r.email, dispositivo: p.dispositivo, licencaAte: r.licencaAte }, chavePrivada) };
    },
    "/api/sair": (b) => {
      const p = lerPasse(b.passe, chavePublica);
      if (p) sair(db, p.email, p.dispositivo);
      return { ok: true };
    },
  };

  return createServer((req, res) => {
    const responder = (status, dado) => {
      res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
      res.end(JSON.stringify(dado));
    };
    if (req.method === "GET" && req.url === "/api/saude") return responder(200, { ok: true });
    const rota = rotas[req.url ?? ""];
    if (req.method !== "POST" || !rota) return responder(404, { erro: "Não encontrado." });
    const ip = String(req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? "").split(",")[0].trim();
    if (demais(ip)) return responder(429, { erro: "Muitas tentativas. Espere um minuto." });
    let corpo = "";
    req.setEncoding("utf8");
    req.on("data", (d) => {
      corpo += d;
      if (corpo.length > 10_000) req.destroy();
    });
    req.on("end", () => {
      try {
        const r = rota(JSON.parse(corpo || "{}"));
        if (r.erro) return responder(r.status ?? 400, { erro: r.erro });
        responder(200, r);
      } catch {
        responder(400, { erro: "Pedido inválido." });
      }
    });
  });
}

