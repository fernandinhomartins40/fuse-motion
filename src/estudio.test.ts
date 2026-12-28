import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const base = mkdtempSync(join(tmpdir(), "fm-estudio-"));
process.env.MOTION_DADOS = join(base, "dados");
process.env.MOTION_LICENCAS = "http://127.0.0.1:9"; // sem internet
const { arquivosDoDono, criarProjeto, DADOS, lerProjeto, MOLDE, pastaProjeto, salvarProjeto } = await import("./config.js");
const { motorClaude } = await import("./motores/claude.js");
const { ajustarRoteiro, gerar, ouvir } = await import("./estudio.js");
after(() => rmSync(base, { recursive: true, force: true }));

const conta = join(DADOS, "contas", "claude-1");
mkdirSync(conta, { recursive: true });
writeFileSync(join(conta, ".credentials.json"), "{}");
writeFileSync(join(DADOS, "contas.json"), JSON.stringify({ contas: [{ id: "c1", nome: "A", pasta: conta, provedor: "claude" }], equipe: { autor: "c1" } }));

const cores = { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" };
const novo = (falas: string[]) =>
  criarProjeto("Vídeo", { estilo: "liquid-motion", marca: { nome: "Café Sol", site: "", cores, regras: "", fontes: { titulos: "Anton", textos: "Inter" } }, roteiro: { falas, pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma", vozId: "" }, equipe: { autor: "c1" } });
/** O que o dono vê no fim do trabalho. */
const fimDe = (id: string) => {
  let fim: { ok: boolean; erro?: string } | undefined;
  ouvir(id, (e) => { if (e.tipo === "fim") fim = e; })();
  return fim!;
};
/** IA de mentira: guarda os pedidos que recebeu e faz o que o teste manda. */
function fingir(fazer: (pasta: string, texto: string) => void) {
  const pedidos: string[] = [];
  motorClaude.executarTurno = async (op) => {
    pedidos.push(op.texto);
    op.eventos.sessao("conversa-1");
    fazer(op.pasta, op.texto);
    return { ok: true };
  };
  return pedidos;
}

test("o roteiro que a IA escreve chega ao projeto, com a ideia do dono como briefing", async () => {
  const p = novo([]);
  const pedidos = fingir((pasta) => writeFileSync(join(pasta, "roteiro.json"), JSON.stringify({ falas: ["Seu café esfria?", "Peça agora."], pronuncia: {} })));
  await ajustarRoteiro(p.id, "vender café em grão", true);
  const depois = lerProjeto(p.id)!;
  assert.deepEqual(depois.roteiro.falas, ["Seu café esfria?", "Peça agora."]);
  assert.equal(depois.roteiro.pedido, "vender café em grão");
  assert.equal(depois.sessoes?.["roteiro:c1"], "conversa-1");
  assert.match(pedidos[0], /vender café em grão/);
  assert.equal(fimDe(p.id).ok, true);
});

test("o roteiro se baseia na marca: o que ela faz, a logo e o que é cada imagem, telas do app primeiro", async () => {
  const p = novo([]);
  for (const [pasta, nome] of [["marca", "logo.png"], ["telas", "a-bolo.png"], ["telas", "agenda.png"]]) {
    mkdirSync(join(pastaProjeto(p.id), "public", pasta), { recursive: true });
    writeFileSync(join(pastaProjeto(p.id), "public", pasta, nome), "x");
  }
  salvarProjeto({ ...p, marca: { ...p.marca, sobre: "agenda para barbearias", tipos: { "agenda.png": "tela", "a-bolo.png": "produto" } } });
  const pedidos = fingir((pasta) => writeFileSync(join(pasta, "roteiro.json"), JSON.stringify({ falas: ["Um.", "Dois."] })));
  await ajustarRoteiro(p.id, "crie pela marca", true);
  assert.match(pedidos[0], /agenda para barbearias/);
  assert.match(pedidos[0], /public\/telas\/agenda\.png \(tela do app ou do site\), public\/telas\/a-bolo\.png \(produto\)/);
  assert.match(pedidos[0], /leia os botões/);
  assert.match(pedidos[0], /public\/marca\/logo\.png/);
  assert.deepEqual(JSON.parse(readFileSync(join(pastaProjeto(p.id), "src", "marca.json"), "utf8")).telas, ["telas/agenda.png", "telas/a-bolo.png"]);
});

test("roteiro sem mudança avisa o dono em vez de dizer que deu certo", async () => {
  const p = novo(["a", "b"]);
  fingir(() => undefined);
  await ajustarRoteiro(p.id, "mais curto");
  assert.equal(fimDe(p.id).ok, false);
  assert.match(fimDe(p.id).erro!, /não mudou/);
});

test("imagem de exemplo do molde não conta como do dono", () => {
  const p = novo(["a"]);
  assert.deepEqual(arquivosDoDono(p.id, "telas"), []);
  const telas = join(pastaProjeto(p.id), "public", "telas");
  mkdirSync(telas, { recursive: true });
  writeFileSync(join(telas, "tela-1.png"), readFileSync(join(MOLDE, "public", "exemplo", "tela-1.png")));
  writeFileSync(join(telas, "minha.png"), "x");
  assert.deepEqual(arquivosDoDono(p.id, "telas"), ["minha.png"]);
});

test("a animação recebe a ideia, as imagens do dono e o estilo de verdade", async () => {
  const p = novo(["Fala um.", "Fala dois."]);
  const pasta = pastaProjeto(p.id);
  for (const [d, n] of [["telas", "produto.png"], ["marca", "logo.png"]]) {
    mkdirSync(join(pasta, "public", d), { recursive: true });
    writeFileSync(join(pasta, "public", d, n), "x");
  }
  const pedidos = fingir((dir, texto) => {
    if (texto.includes("# O roteiro")) for (const n of [1, 2]) writeFileSync(join(dir, "src", "cenas", `cena-${n}.tsx`), "export default () => null;");
  });
  await gerar(p.id);
  assert.match(pedidos[0], /public\/telas\/produto\.png/);
  assert.match(pedidos[0], /public\/marca\/logo\.png/);
  assert.match(pedidos[0], /src\/estilo\/referencia\.tsx/);
  assert.match(pedidos[0], /Liquid Motion/);
  assert.ok(readFileSync(join(pasta, "src", "estilo", "referencia.tsx"), "utf8").includes("from '../motion'"));
  assert.ok(existsSync(join(pasta, "src", "motion.tsx")));
  assert.equal(pedidos.length >= 2, true, "depois das cenas vem a revisão");
  assert.equal(fimDe(p.id).ok, true);
});

test("a IA pede ao app novas falas e nome: o app aplica, refaz os tempos e devolve para ela acertar as cenas", async () => {
  const p = novo(["Fala um.", "Fala dois."]);
  const pasta = pastaProjeto(p.id);
  fingir((dir, texto) => {
    if (texto.includes("# O roteiro")) for (const n of [1, 2]) writeFileSync(join(dir, "src", "cenas", `cena-${n}.tsx`), "export default () => null;");
  });
  await gerar(p.id);
  let listaAntes = false;
  const pedidos = fingir((dir, texto) => {
    if (texto.startsWith("coloque o nome")) listaAntes = existsSync(join(dir, "sons.json"));
    if (texto.startsWith("coloque o nome")) writeFileSync(join(dir, "pedido-ao-app.json"), JSON.stringify({ falas: ["No M2 Auto Center é rápido.", "Baixe o app agora."], nome: "M2 Auto Center", voz: "falsa" }));
  });
  await gerar(p.id, "coloque o nome M2 Auto Center e narração");
  const depois = lerProjeto(p.id)!;
  assert.deepEqual(depois.roteiro.falas, ["No M2 Auto Center é rápido.", "Baixe o app agora."]);
  assert.equal(depois.marca.nome, "M2 Auto Center");
  assert.match(pedidos[0], /pedido-ao-app\.json/, "a IA sabe como pedir ao app");
  assert.match(pedidos[0], /sons\.json/, "a IA sabe onde estão os sons");
  assert.ok(listaAntes, "a lista de sons existe antes de ela começar");
  assert.match(pedidos[1], /O app aplicou: as falas, o nome\. O app não aplicou a voz/);
  assert.equal(existsSync(join(pasta, "pedido-ao-app.json")), false);
  const narracao = JSON.parse(readFileSync(join(pasta, "src", "narracao.json"), "utf8"));
  assert.match(narracao.assinatura, /M2 Auto Center/);
  assert.equal(fimDe(p.id).ok, true);
});
