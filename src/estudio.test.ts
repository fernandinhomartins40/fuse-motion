import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const base = mkdtempSync(join(tmpdir(), "fm-estudio-"));
process.env.MOTION_DADOS = join(base, "dados");
process.env.MOTION_LICENCAS = "http://127.0.0.1:9"; // sem internet
const { arquivosDoDono, criarProjeto, DADOS, lerProjeto, MOLDE, pastaProjeto } = await import("./config.js");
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
