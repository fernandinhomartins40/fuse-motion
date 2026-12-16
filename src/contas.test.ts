import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

// Antes do import: config.ts lê a pasta de dados ao carregar.
const base = mkdtempSync(join(tmpdir(), "fm-contas-"));
process.env.MOTION_DADOS = join(base, "dados");
const { criarProjeto, DADOS, pastaProjeto } = await import("./config.js");
const contas = await import("./contas.js");
const { cenasDoProjeto, numeroDaCena, prepararCenas } = await import("./cenas.js");
after(() => rmSync(base, { recursive: true, force: true }));

const equipe = { roteiro: undefined, autor: "fora", revisor: undefined };
const projeto = () =>
  criarProjeto("Teste", {
    estilo: "lancamento-app",
    marca: { nome: "Teste", site: "", cores: { principal: "#000000", clara: "#000000", escura: "#000000", fundo: "#000000" }, regras: "", fontes: { titulos: "Anton", textos: "Inter" } },
    roteiro: { falas: ["a"], pronuncia: {}, pedido: "" },
    voz: { provedor: "nenhuma", vozId: "" },
    equipe,
  });

test("remover conta apaga só a pasta criada pelo app e limpa a equipe", () => {
  const minha = join(DADOS, "contas", "claude-1");
  const deFora = join(base, "claude-do-pc");
  for (const p of [minha, deFora]) {
    mkdirSync(p, { recursive: true });
    writeFileSync(join(p, ".credentials.json"), "{}");
  }
  writeFileSync(join(DADOS, "contas.json"), JSON.stringify({
    contas: [{ id: "minha", nome: "A", pasta: minha, provedor: "claude" }, { id: "fora", nome: "B", pasta: deFora, provedor: "claude" }],
    equipe: { autor: "minha", revisor: "fora" },
  }));
  assert.deepEqual(contas.listarContas().map((c) => c.logado), [true, true]);

  contas.removerConta("fora");
  assert.ok(existsSync(join(deFora, ".credentials.json")), "login de outro programa não pode ser apagado");
  assert.deepEqual(contas.equipePadrao(), { autor: "minha" });
  assert.equal(contas.equipeDe(projeto()).autor, "minha", "conta que saiu cai na equipe do dono");

  contas.removerConta("minha");
  assert.ok(!existsSync(minha));
  assert.equal(contas.equipePadrao().autor, "");
});

test("prepararCenas deixa um rascunho por fala, mantém a marca e guarda a versão anterior", () => {
  const p = projeto();
  assert.deepEqual(cenasDoProjeto(p.id), [], "antes de gerar é o vídeo de exemplo");
  prepararCenas(p.id, ['Diga "oi"', "b", "c"]);
  assert.deepEqual(cenasDoProjeto(p.id), [false, false, false]);
  const src = join(pastaProjeto(p.id), "src");
  assert.match(readFileSync(join(src, "marca.json"), "utf8"), /Teste/);
  writeFileSync(join(src, "cenas", "cena-2.tsx"), "export default () => null;");
  assert.deepEqual(cenasDoProjeto(p.id), [false, true, false]);
  prepararCenas(p.id, ["só uma"]);
  assert.deepEqual(cenasDoProjeto(p.id), [false], "cenas que sobraram da versão anterior saem");
  assert.equal(numeroDaCena("C:\\x\\src\\cenas\\cena-12.tsx"), 12);
  assert.equal(numeroDaCena("src/cenas/index.ts"), undefined);
});
