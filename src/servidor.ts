// Servidor local do Fusemotion: só em 127.0.0.1. Porta 4778 (4777 é do Fuseco, que pode estar aberto junto).
import { spawn, type ChildProcess } from "node:child_process";
import { copyFileSync, createWriteStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { basename, extname, join } from "node:path";
import express from "express";
import { apagarChave, ehServico, FORMATO, gravarChave, lerChave } from "./chaves.js";
import { transcreverNaNuvem } from "./nuvem.js";
import { criarTranscritor } from "./transcricao.js";
import { cenasDoProjeto } from "./cenas.js";
import { arquivosDoDono, criarProjeto, ehAtalho, enderecoSite, imagensDaPasta, ligarAtalho, lerJson, lerProjeto, listarProjetos, OFICINA, pastaProjeto, RAIZ, RECURSOS, salvarProjeto, segundosDasFalas, TIPOS_IMAGEM, type Marca, type Projeto, type TipoImagem } from "./config.js";
import { cancelarLogin, contasAchadas, enviarCodigo, equipeDe, equipePadrao, iniciarLogin, instalandoAntigravity, instalarAntigravity, listarContas, loginAtual, removerConta, renomearConta, salvarEquipe, temAntigravity, usarAchada } from "./contas.js";
import { atualizarEstilos, atualizarPremium, estilos, liberado, listarPacotes } from "./estilos.js";
import { atualizarFontes, fontesNoProjeto, nomesDasFontes } from "./fontes.js";
import { aplicarMarca, apagarMarca, criarMarca, gravarMarca, lerMarca, listarMarcas, marcaComNome, pastaMarca, salvarMarcaDoProjeto } from "./marcas.js";
import { analisarGravados, EXTENSOES, type Gravado } from "./gravados.js";
import { ajustarRoteiro, gerar, ouvir, parar, pedirDepois, render, responderPermissao, trabalhando } from "./estudio.js";
import { entrar, estadoLicenca, pedirAoSite, renovarPasse, sair as sairDaLicenca } from "./licenca.js";
import { hostLocal, origemLocal } from "./origem.js";
import { procurarVersao, VERSAO, versaoNova } from "./versao.js";
import { VOZ_PADRAO } from "./voz.js";

const PORTA = Number(process.env.PORTA ?? 4778);
const PORTA_PREVIA = PORTA + 1;

// ---------- Oficina: um node_modules para todos os vídeos e o Vite da prévia ----------

let oficina: "pronta" | "instalando" | "erro" = "instalando";
let erroOficina = "";
let vite: ChildProcess | undefined;
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

function subirPrevia() {
  vite = spawn(process.execPath, [join(OFICINA, "node_modules", "vite", "bin", "vite.js"), "--port", String(PORTA_PREVIA)], {
    cwd: OFICINA,
    windowsHide: true,
    stdio: "ignore",
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
  });
  vite.on("exit", () => (vite = undefined));
}

function prepararOficina() {
  mkdirSync(OFICINA, { recursive: true });
  const origem = join(RECURSOS, "oficina");
  for (const a of ["package.json", "vite.config.mjs", "fotos.mjs"]) copyFileSync(join(origem, a), join(OFICINA, a));
  // App instalado: node_modules vem pronto no instalador (Remotion, Vite, TypeScript, Chrome do render).
  // Um atalho de pasta (junction) aponta para ele: nada de copiar centenas de MB nem de npm no PC do cliente.
  const deFabrica = join(origem, "node_modules");
  const modulos = join(OFICINA, "node_modules");
  if (existsSync(deFabrica)) {
    try {
      // Uma pasta de verdade (instalada no desenvolvimento) fica como está.
      if (ehAtalho(modulos) || !existsSync(modulos)) ligarAtalho(deFabrica, modulos);
      oficina = "pronta";
      return subirPrevia();
    } catch (e) {
      oficina = "erro";
      erroOficina = (e as Error).message;
      return;
    }
  }
  if (existsSync(join(modulos, "@remotion", "player"))) {
    oficina = "pronta";
    return subirPrevia();
  }
  // Desenvolvimento, primeira vez: instala Remotion, Player e Vite (alguns minutos).
  const p = spawn(npm, ["install", "--no-audit", "--no-fund"], { cwd: OFICINA, windowsHide: true, shell: true });
  p.stderr.on("data", (d) => (erroOficina = (erroOficina + d).slice(-800)));
  p.on("close", (codigo) => {
    oficina = codigo === 0 ? "pronta" : "erro";
    if (codigo === 0) subirPrevia();
  });
}

// ---------- Rotas ----------

const app = express();
// Host local em tudo (DNS rebinding); Origin do app em tudo que age (CSRF).
app.use((req, res, next) => {
  const leitura = req.method === "GET" || req.method === "HEAD";
  if (hostLocal(req.headers.host, PORTA) && (leitura || origemLocal(req.headers.origin, PORTA))) return next();
  res.status(403).json({ erro: "Pedido recusado: só o próprio app pode agir aqui." });
});
app.use("/api", express.json({ limit: "60mb" }));

// ---------- Licença anual: sem passe válido, só as rotas de licença respondem ----------

app.get("/api/licenca", (_req, res) => void res.json(estadoLicenca()));
app.post("/api/licenca/entrar", async (req, res) => {
  const email = String(req.body?.email ?? "").trim();
  const senha = String(req.body?.senha ?? "");
  if (!email || !senha) return void res.status(400).json({ erro: "Informe e-mail e senha." });
  const erro = await entrar(email, senha);
  res.status(erro ? 401 : 200).json(erro ? { erro } : estadoLicenca());
});
app.post("/api/licenca/sair", async (_req, res) => {
  await sairDaLicenca();
  res.json(estadoLicenca());
});
app.use("/api", (_req, res, next) => {
  if (estadoLicenca().ativa) return next();
  res.status(401).json({ erro: "Entre com a sua licença para continuar.", licenca: true });
});

// ---------- Contas de IA e equipe padrão ----------

app.get("/api/contas", (_req, res) => {
  const publica = ({ pasta: _, ...c }: ReturnType<typeof listarContas>[number]) => c;
  res.json({ contas: listarContas().map(publica), achadas: contasAchadas().map(publica), equipe: equipePadrao(), login: loginAtual(), antigravity: temAntigravity() ? "pronto" : instalandoAntigravity() ? "instalando" : "falta" });
});
// id = entrar de novo numa conta; provedor = conta nova.
app.post("/api/contas/entrar", (req, res) => {
  const provedor = req.body?.provedor === "codex" || req.body?.provedor === "antigravity" ? req.body.provedor : "claude";
  const ok = iniciarLogin(provedor, req.body?.id ? String(req.body.id) : undefined);
  res.status(ok ? 200 : 404).json(ok ? { login: loginAtual() } : { erro: "Conta não encontrada." });
});
app.post("/api/contas/codigo", (req, res) => {
  const codigo = String(req.body?.codigo ?? "").trim();
  if (!/^[\w#~.-]{6,2000}$/.test(codigo)) return void res.status(400).json({ erro: "Cole o código inteiro que o navegador mostrou." });
  enviarCodigo(codigo);
  res.json({ ok: true });
});
app.post("/api/contas/instalar-antigravity", (_req, res) => {
  void instalarAntigravity();
  res.json({ ok: true });
});
app.post("/api/contas/cancelar", (_req, res) => {
  cancelarLogin();
  res.json({ ok: true });
});
app.post("/api/contas/usar", async (req, res) => {
  const ok = await usarAchada(String(req.body?.id ?? ""));
  res.status(ok ? 200 : 404).json(ok ? { ok } : { erro: "Conta não encontrada neste PC." });
});
app.put("/api/contas/:id", (req, res) => {
  const nome = String(req.body?.nome ?? "").trim().slice(0, 40);
  if (!nome) return void res.status(400).json({ erro: "Dê um nome à conta." });
  renomearConta(req.params.id, nome);
  res.json({ ok: true });
});
app.delete("/api/contas/:id", (req, res) => {
  removerConta(req.params.id);
  res.json({ ok: true });
});
app.put("/api/equipe", (req, res) => {
  salvarEquipe(lerEquipe(req.body ?? {}));
  res.json({ ok: true });
});

// ---------- Pacotes de estilos premium: compra com Pix dentro do app ----------
app.post("/api/pacotes/comprar", async (req, res) => {
  const { pacote, nome, cpfCnpj } = req.body ?? {};
  try {
    const r = await pedirAoSite<{ pedido?: string }>("/api/comprar-pacote", { pacote: String(pacote ?? ""), nome: String(nome ?? "").slice(0, 120), cpfCnpj: String(cpfCnpj ?? "").slice(0, 20) });
    if (!r.pedido) return void res.status(r.status >= 400 ? r.status : 502).json({ erro: r.erro ?? "Não foi possível criar o Pix." });
    res.json({ pedido: r.pedido });
  } catch {
    res.status(502).json({ erro: "Sem conexão com o site do Fusemotion." });
  }
});
app.get("/api/pacotes/pedido", async (req, res) => {
  const id = String(req.query.id ?? "");
  if (!/^[\w-]{10,60}$/.test(id)) return void res.status(400).json({ erro: "Pedido inválido." });
  try {
    const r = await fetch(`${enderecoSite()}/api/pedido?id=${id}`, { signal: AbortSignal.timeout(15_000) });
    const d = (await r.json()) as { pago?: boolean; erro?: string };
    // Pago: passe novo (com o pacote) e as direções dos estilos que ele libera.
    if (d.pago) {
      await renovarPasse();
      await atualizarPremium();
    }
    res.status(r.status).json(d);
  } catch {
    res.status(502).json({ erro: "Sem conexão com o site do Fusemotion." });
  }
});

// ---------- Ditado: o dono fala e o texto entra no campo ----------
// Com a chave da OpenAI, transcreve pela internet; sem ela (ou se falhar), no PC com o modelo baixado a pedido.
const transcritor = criarTranscritor();
const SEG_DITADO = 60;
app.get("/api/ditado", (_req, res) => res.json({ ...transcritor.estadoModelo(), nuvem: !!lerChave("openai") }));
app.post("/api/ditado/baixar", (_req, res) => {
  // Sem quem ouça o progresso, o transcritor não atualiza o percentual.
  if (transcritor.estadoModelo().estado !== "pronto") transcritor.baixarModelo(() => {}).catch(() => {}); // o erro fica no estado
  res.status(202).json(transcritor.estadoModelo());
});
// O modelo leva uns segundos para carregar: começa quando o dono aperta o microfone, enquanto ele fala.
app.post("/api/ditado/aquecer", (_req, res) => {
  if (!lerChave("openai") && transcritor.estadoModelo().estado === "pronto") transcritor.carregar().catch(() => {});
  res.json({ ok: true });
});
app.post("/api/ditado", express.raw({ type: "application/octet-stream", limit: SEG_DITADO * 16000 * 4 }), async (req, res) => {
  const corpo = req.body;
  if (!Buffer.isBuffer(corpo) || corpo.length === 0 || corpo.length % 4 !== 0) return void res.status(400).json({ erro: "Áudio inválido." });
  // Copia para um buffer alinhado: o Buffer do Node pode começar em offset ímpar.
  const amostras = new Float32Array(corpo.buffer.slice(corpo.byteOffset, corpo.byteOffset + corpo.length));
  if (amostras.some((a) => !Number.isFinite(a) || Math.abs(a) > 8)) return void res.status(400).json({ erro: "Áudio inválido." });
  const chave = lerChave("openai");
  const nomes = [String(req.query.marca ?? "").slice(0, 80)].filter(Boolean);
  try {
    if (chave) {
      const texto = await transcreverNaNuvem(amostras, chave, nomes).catch(() => undefined);
      if (texto !== undefined) return void res.json({ texto });
    }
    if (transcritor.estadoModelo().estado !== "pronto") return void res.status(409).json({ erro: "Baixe o modelo de voz para ditar sem a chave da OpenAI.", baixar: true });
    res.json({ texto: (await transcritor.transcrever(amostras)).texto });
  } catch {
    res.status(500).json({ erro: "Falha ao entender o áudio. Tente de novo." });
  }
});

const projetoOu404 = (id: string, res: express.Response): Projeto | undefined => {
  const p = lerProjeto(id);
  if (!p) res.status(404).json({ erro: "Projeto não encontrado." });
  return p;
};
const arquivosDe = arquivosDoDono;

// O aviso de versão nova espera no máximo 3 s: internet lenta não segura a abertura do app.
const primeiraBusca = Promise.all([atualizarEstilos(), Promise.race([procurarVersao(), new Promise((ok) => setTimeout(ok, 3000))])]);
app.get("/api/estado", async (_req, res) => {
  await primeiraBusca; // a galeria já abre com os estilos do site
  res.json({
    versao: VERSAO,
    versaoNova: versaoNova(),
    oficina,
    erroOficina: oficina === "erro" ? erroOficina : undefined,
    previa: `http://127.0.0.1:${PORTA_PREVIA}`,
    contas: listarContas().map(({ pasta: _, ...c }) => c),
    equipe: equipePadrao(),
    chaves: { elevenlabs: !!lerChave("elevenlabs"), openai: !!lerChave("openai"), higgsfield: !!lerChave("higgsfield") },
    vozPadrao: VOZ_PADRAO,
    // A direção dos premium não sai daqui: a tela só precisa saber se está liberado.
    estilos: estilos().map(({ direcao: _, ...e }) => ({ ...e, liberado: liberado({ ...e, direcao: _ }) })),
    pacotes: listarPacotes(),
    galeria: `${enderecoSite()}/estilos`,
    fontes: nomesDasFontes(),
    projetos: listarProjetos().map((p) => ({ id: p.id, nome: p.nome, estilo: p.estilo, video: !!p.video, marcaId: p.marcaId })),
    marcas: listarMarcas(listarProjetos()),
  });
});

// ---------- Marcas dos clientes ----------
const marcaNova = (nome: string): Marca => ({ nome, site: "", cores: { principal: "#166DF8", clara: "#5B9BFF", escura: "#0B1220", fundo: "#020617" }, regras: "Nunca fonte com serifa.", fontes: { titulos: "Anton", textos: "Inter" } });
const jaExiste = (nome: string) => ({ erro: `Já existe uma marca chamada ${nome.trim()}. Use outro nome.` });
const marcaAberta = (id: string, marca: Marca) => ({ id, marca, telas: imagensDaPasta(join(pastaMarca(id), "telas")), logos: imagensDaPasta(join(pastaMarca(id), "marca")) });
// Com projeto: guarda a marca daquele vídeo (nova = outra marca, sem mexer na que ele usava). Só com nome: cadastro do zero.
app.post("/api/marcas", (req, res) => {
  if (!req.body?.projeto) {
    const nome = String(req.body?.nome ?? "").trim().slice(0, 80);
    if (!nome) return void res.status(400).json({ erro: "Dê um nome à marca." });
    if (marcaComNome(nome)) return void res.status(409).json(jaExiste(nome));
    return void res.json({ marcaId: criarMarca(marcaNova(nome)) });
  }
  const p = projetoOu404(String(req.body.projeto), res);
  if (!p) return;
  const nova = req.body.nova === true || !p.marcaId || !lerMarca(p.marcaId);
  const nome = p.marca.nome.trim() || p.nome;
  if (marcaComNome(nome, nova ? undefined : p.marcaId)) return void res.status(409).json(jaExiste(nome));
  res.json({ marcaId: salvarMarcaDoProjeto(p, nova) });
});
app.get("/api/marcas/:id", (req, res) => {
  const m = lerMarca(req.params.id);
  if (!m) return void res.status(404).json({ erro: "Marca não encontrada." });
  res.json(marcaAberta(req.params.id, m));
});
// Mudar o cadastro vale para os próximos vídeos; os que já existem guardam a cópia deles.
app.put("/api/marcas/:id", (req, res) => {
  const { id } = req.params;
  if (!lerMarca(id)) return void res.status(404).json({ erro: "Marca não encontrada." });
  const m = lerMarcaDoPedido(req.body?.marca);
  if (!m) return void res.status(400).json({ erro: "Cor inválida: use #RRGGBB." });
  if (!m.nome.trim()) return void res.status(400).json({ erro: "Dê um nome à marca." });
  if (marcaComNome(m.nome, id)) return void res.status(409).json(jaExiste(m.nome));
  gravarMarca(id, m);
  res.json({ ok: true });
});
app.delete("/api/marcas/:id", (req, res) => {
  apagarMarca(req.params.id);
  res.json({ ok: true });
});
app.post("/api/projetos/:id/marca", async (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  if (trabalhando(p.id)) return void res.status(409).json({ erro: "Espere a IA terminar para trocar a marca." });
  if (!(await aplicarMarca(p, String(req.body?.marca ?? "")))) return void res.status(404).json({ erro: "Marca não encontrada." });
  res.json({ ok: true });
});

app.post("/api/projetos", async (req, res) => {
  const nome = String(req.body?.nome ?? "").trim().slice(0, 80);
  if (!nome) return void res.status(400).json({ erro: "Dê um nome ao vídeo." });
  const p = criarProjeto(nome, {
    estilo: estilos()[0].id,
    marca: marcaNova(nome),
    roteiro: { falas: [], pronuncia: {}, pedido: "" }, // vazio de propósito: texto de exemplo virava vídeo
    voz: { provedor: lerChave("elevenlabs") ? "elevenlabs" : "nenhuma", vozId: VOZ_PADRAO.elevenlabs },
    equipe: equipePadrao(), // a que o dono definiu em Contas e equipe
  });
  // Vídeo de um cliente já cadastrado: já nasce com a marca dele.
  if (req.body?.marca) await aplicarMarca(p, String(req.body.marca));
  res.json(p);
});

app.get("/api/projetos/:id", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (p) res.json({ ...p, equipe: equipeDe(p), cenas: cenasDoProjeto(p.id), telas: arquivosDe(p.id, "telas"), logos: arquivosDe(p.id, "marca"), videos: gravadosDe(p.id), segundos: segundosDasFalas(p.id), trabalhando: trabalhando(p.id) });
});

const lerEquipe = (e: Record<string, unknown>) => {
  const opcional = (v: unknown) => (v ? String(v) : undefined);
  return { roteiro: opcional(e.roteiro), autor: String(e.autor ?? ""), revisor: opcional(e.revisor), imagens: opcional(e.imagens) };
};

const lerTipos = (t: unknown) =>
  Object.fromEntries(Object.entries(t && typeof t === "object" ? t : {}).filter((x): x is [string, TipoImagem] => /^[\w.-]{1,200}$/.test(x[0]) && TIPOS_IMAGEM.includes(x[1])).slice(0, 200));
const cor = (c: unknown) => typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c);
/** Marca vinda da tela, com tudo conferido; undefined = cor inválida. */
function lerMarcaDoPedido(b: Partial<Marca> | undefined): Marca | undefined {
  const cores = (b?.cores ?? {}) as Marca["cores"];
  if (!b || !(["principal", "clara", "escura", "fundo"] as const).every((k) => cor(cores[k]))) return undefined;
  const { principal, clara, escura, fundo } = cores;
  // Só nomes do catálogo sem serifa.
  const nomes = nomesDasFontes(), f = b.fontes;
  const fontes = { titulos: f && nomes.includes(f.titulos) ? f.titulos : "Anton", textos: f && nomes.includes(f.textos) ? f.textos : "Inter" };
  return { nome: String(b.nome ?? "").slice(0, 80), site: String(b.site ?? "").slice(0, 120), cores: { principal, clara, escura, fundo }, regras: String(b.regras ?? "").slice(0, 2000), fontes, sobre: String(b.sobre ?? "").slice(0, 1500), tipos: lerTipos(b.tipos) };
}
app.put("/api/projetos/:id", async (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  const b = req.body ?? {};
  if (typeof b.estilo === "string" && estilos().some((e) => e.id === b.estilo && liberado(e))) p.estilo = b.estilo;
  if (b.marca) {
    const marca = lerMarcaDoPedido(b.marca);
    if (!marca) return void res.status(400).json({ erro: "Cor inválida: use #RRGGBB." });
    const { fontes } = marca; // a fonte nova baixa antes de valer, para o vídeo nunca ficar sem ela
    try {
      if (fontes.titulos !== p.marca.fontes?.titulos || fontes.textos !== p.marca.fontes?.textos) await fontesNoProjeto(pastaProjeto(p.id), [fontes.titulos, fontes.textos]);
    } catch {
      return void res.status(502).json({ erro: "Sem internet para baixar esta fonte. Escolha outra ou tente de novo." });
    }
    p.marca = marca;
  }
  if (b.roteiro) {
    const falas = (Array.isArray(b.roteiro.falas) ? b.roteiro.falas : []).map(String).map((f: string) => f.trim()).filter(Boolean).slice(0, 20);
    const pronuncia = Object.fromEntries(Object.entries(b.roteiro.pronuncia ?? {}).map(([k, v]) => [String(k), String(v)]).filter(([k, v]) => k && v));
    p.roteiro = { falas, pronuncia, pedido: String(b.roteiro.pedido ?? "").slice(0, 4000) };
  }
  if (typeof b.legenda === "string") {
    const legenda = b.legenda.slice(0, 2200);
    p.legenda = legenda;
    writeFileSync(join(pastaProjeto(p.id), "legenda.txt"), legenda); // a IA lê a versão do dono, não a velha
  }
  if (b.voz && ["elevenlabs", "openai", "nenhuma"].includes(b.voz.provedor)) p.voz = { provedor: b.voz.provedor, vozId: String(b.voz.vozId ?? "").slice(0, 60) };
  if (b.equipe) p.equipe = lerEquipe(b.equipe);
  salvarProjeto(p);
  res.json(p);
});

// Logo e imagens de um vídeo ou de uma marca do cadastro: mesmas rotas, muda só a pasta.
type DonoDosArquivos = { raiz: string; ocupado: boolean; salvar: () => void };
function donoDosArquivos(req: express.Request, res: express.Response): DonoDosArquivos | undefined {
  const id = String(req.params.id);
  if (req.path.startsWith("/api/marcas/")) {
    if (lerMarca(id)) return { raiz: pastaMarca(id), ocupado: false, salvar: () => {} };
    res.status(404).json({ erro: "Marca não encontrada." });
    return undefined;
  }
  const p = projetoOu404(id, res);
  // Salvar: a prévia da marca e a IA leem a lista nova em src/marca.json.
  return p && { raiz: join(pastaProjeto(p.id), "public"), ocupado: trabalhando(p.id), salvar: () => salvarProjeto(p) };
}
const rotas = (fim: string) => [`/api/projetos/:id/arquivos${fim}`, `/api/marcas/:id/arquivos${fim}`];
const listas = (d: DonoDosArquivos) => ({ telas: imagensDaPasta(join(d.raiz, "telas")), logos: imagensDaPasta(join(d.raiz, "marca")) });
/** Só um nome que está na lista da pasta: nunca um caminho vindo de fora. */
const achar = (d: DonoDosArquivos, pasta: string, nome: unknown) => imagensDaPasta(join(d.raiz, pasta)).find((n) => n === nome);
const pastaPedida = (p: unknown) => (p === "marca" ? "marca" : "telas");

// Chegam em base64 e vão para telas/ ou marca/.
app.post(rotas(""), (req, res) => {
  const d = donoDosArquivos(req, res);
  if (!d) return;
  const pasta = pastaPedida(req.body?.pasta);
  let nome = basename(String(req.body?.nome ?? "")).replace(/[^\w.-]+/g, "-");
  if (!/\.(png|jpe?g|webp|svg)$/i.test(nome)) return void res.status(400).json({ erro: "Envie PNG, JPG, WEBP ou SVG." });
  const dir = join(d.raiz, pasta);
  // Trocar: o arquivo novo fica com o nome do antigo (a IA já usa esse nome nas cenas); muda só a extensão, se mudar.
  const troca = achar(d, pasta, req.body?.troca);
  if (troca) nome = troca.replace(/\.\w+$/, extname(nome).toLowerCase());
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, nome), Buffer.from(String(req.body?.dados ?? ""), "base64"));
  if (troca && troca !== nome) rmSync(join(dir, troca), { force: true });
  d.salvar();
  res.json(listas(d));
});
// As telas e a varinha das cores leem os arquivos por aqui: não depende de o servidor da prévia já ter subido.
app.get(rotas("/:pasta/:nome"), (req, res) => {
  const d = donoDosArquivos(req, res);
  if (!d) return;
  const pasta = pastaPedida(req.params.pasta);
  const nome = achar(d, pasta, req.params.nome);
  if (!nome) return void res.status(404).end();
  res.set("Cache-Control", "no-store").sendFile(join(d.raiz, pasta, nome));
});
// A logo caiu nas imagens, ou o contrário: muda de pasta. O nome novo volta na resposta, porque pode já existir um igual lá.
app.post(rotas("/:pasta/:nome/mover"), (req, res) => {
  const d = donoDosArquivos(req, res);
  if (!d) return;
  if (d.ocupado) return void res.status(409).json({ erro: "Espere a IA terminar para mudar o arquivo." });
  const de = pastaPedida(req.params.pasta), para = de === "marca" ? "telas" : "marca";
  const antigo = achar(d, de, req.params.nome);
  if (!antigo) return void res.status(404).json({ erro: "Arquivo não encontrado." });
  const ext = extname(antigo);
  let nome = antigo;
  for (let i = 2; existsSync(join(d.raiz, para, nome)); i++) nome = `${basename(antigo, ext)}-${i}${ext}`;
  mkdirSync(join(d.raiz, para), { recursive: true });
  renameSync(join(d.raiz, de, antigo), join(d.raiz, para, nome));
  d.salvar();
  res.json({ nome, ...listas(d) });
});
app.delete(rotas("/:pasta/:nome"), (req, res) => {
  const d = donoDosArquivos(req, res);
  if (!d) return;
  const pasta = pastaPedida(req.params.pasta);
  const nome = achar(d, pasta, req.params.nome);
  if (nome) rmSync(join(d.raiz, pasta, nome), { force: true });
  d.salvar();
  res.json(listas(d));
});
// ---------- Vídeos gravados pelo dono: chegam em pedaço contínuo (podem ter centenas de MB) ----------
const gravadosDe = (id: string): Gravado[] => {
  const indice = join(pastaProjeto(id), "videos.json");
  try {
    return existsSync(indice) ? lerJson<Gravado[]>(indice) : [];
  } catch {
    return [];
  }
};
app.post("/api/projetos/:id/videos", async (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  const nome = basename(String(req.query.nome ?? "")).replace(/[^\w.-]+/g, "-").slice(-80);
  if (!EXTENSOES.test(nome)) return void res.status(400).json({ erro: "Envie o vídeo em MP4, MOV ou WEBM." });
  const dir = join(pastaProjeto(p.id), "public", "videos");
  mkdirSync(dir, { recursive: true });
  const temp = join(dir, `.${nome}.parte`);
  try {
    await pipeline(req, createWriteStream(temp));
    renameSync(temp, join(dir, nome));
    res.json({ videos: await analisarGravados(pastaProjeto(p.id), transcritor) });
  } catch {
    rmSync(temp, { force: true });
    if (!res.headersSent) res.status(500).json({ erro: "O vídeo não chegou inteiro ou não abriu. Tente de novo." });
  }
});
app.delete("/api/projetos/:id/videos/:nome", async (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  const nome = gravadosDe(p.id).find((g) => g.arquivo === req.params.nome)?.arquivo;
  if (nome) rmSync(join(pastaProjeto(p.id), "public", "videos", nome), { force: true });
  res.json({ videos: await analisarGravados(pastaProjeto(p.id), transcritor) });
});

app.put("/api/chaves/:servico", (req, res) => {
  const s = req.params.servico;
  const chave = String(req.body?.chave ?? "").trim();
  if (!ehServico(s)) return void res.status(404).json({ erro: "Serviço desconhecido." });
  if (!FORMATO[s].regex.test(chave)) return void res.status(400).json({ erro: `Chave em formato errado. ${FORMATO[s].dica}` });
  gravarChave(s, chave);
  res.json({ ok: true });
});

app.delete("/api/chaves/:servico", (req, res) => {
  if (!ehServico(req.params.servico)) return void res.status(404).json({ erro: "Serviço desconhecido." });
  apagarChave(req.params.servico);
  res.json({ ok: true });
});

app.post("/api/projetos/:id/gerar", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  if (oficina !== "pronta") return void res.status(409).json({ erro: "O motor de vídeo ainda está sendo instalado." });
  const ajuste = typeof req.body?.ajuste === "string" && req.body.ajuste.trim() ? req.body.ajuste.trim().slice(0, 4000) : undefined;
  if (ajuste && pedirDepois(p.id, ajuste)) return void res.json({ ok: true });
  if (trabalhando(p.id)) return void res.status(409).json({ erro: "Já tem um trabalho em andamento." });
  if (!p.roteiro.falas.length) return void res.status(409).json({ erro: "O vídeo ainda não tem roteiro. Conte a ideia no passo 3 e clique em Criar roteiro." });
  void gerar(p.id, ajuste);
  res.json({ ok: true });
});

app.post("/api/projetos/:id/roteiro", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  const pedido = String(req.body?.pedido ?? "").trim().slice(0, 4000);
  if (!pedido) return void res.status(400).json({ erro: "Escreva o que mudar no roteiro." });
  if (trabalhando(p.id)) return void res.status(409).json({ erro: "Já tem um trabalho em andamento." });
  void ajustarRoteiro(p.id, pedido, req.body?.ideia === true);
  res.json({ ok: true });
});

app.post("/api/projetos/:id/render", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  if (trabalhando(p.id)) return void res.status(409).json({ erro: "Já tem um trabalho em andamento." });
  void render(p.id);
  res.json({ ok: true });
});

app.post("/api/projetos/:id/parar", (req, res) => {
  parar(req.params.id);
  res.json({ ok: true });
});

app.post("/api/projetos/:id/permissao/:pedido", (req, res) => {
  const ok = responderPermissao(req.params.id, req.params.pedido, { permitir: req.body?.permitir === true }, req.body?.todos === true);
  res.status(ok ? 200 : 404).json({ ok });
});

// Eventos ao vivo do estúdio (SSE).
app.get("/api/projetos/:id/eventos", (req, res) => {
  if (!lerProjeto(req.params.id)) return void res.status(404).end();
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const sair = ouvir(req.params.id, (e) => res.write(`data: ${JSON.stringify(e)}\n\n`));
  const pulso = setInterval(() => res.write(": pulso\n\n"), 20_000);
  req.on("close", () => {
    sair();
    clearInterval(pulso);
  });
});

app.get("/api/projetos/:id/video", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  if (!p.video || !existsSync(p.video)) return void res.status(404).json({ erro: "O vídeo ainda não foi renderizado." });
  res.sendFile(p.video);
});

app.post("/api/projetos/:id/abrir-pasta", (req, res) => {
  const p = projetoOu404(req.params.id, res);
  if (!p) return;
  const alvo = p.video && existsSync(p.video) ? ["/select,", p.video] : [pastaProjeto(p.id)];
  spawn("explorer.exe", alvo, { detached: true, stdio: "ignore" }).unref();
  res.json({ ok: true });
});

const web = join(RAIZ, "web", "dist");
app.use(express.static(web));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(join(web, "index.html")));

prepararOficina();
void renovarPasse().then(atualizarPremium);
void atualizarFontes();
setInterval(() => (void procurarVersao(), void renovarPasse().then(atualizarPremium), void atualizarEstilos(), void atualizarFontes()), 6 * 3600e3).unref();
const servidor = app.listen(PORTA, "127.0.0.1", () => console.log(`Fusemotion em http://127.0.0.1:${PORTA}`));
const sair = () => {
  cancelarLogin();
  vite?.kill();
  servidor.close();
  process.exit(0);
};
process.on("SIGINT", sair);
process.on("SIGTERM", sair);
export { servidor };
