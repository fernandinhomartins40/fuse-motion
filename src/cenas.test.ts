import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.MOTION_DADOS = mkdtempSync(join(tmpdir(), "fm-cenas-"));
const { criarProjeto, pastaProjeto } = await import("./config.js");
const { atualizarPrevia, esperarArquivos, prepararCenas, videoFeito } = await import("./cenas.js");

test("arquivo em uso: tenta de novo e desiste em outro erro", () => {
  let vezes = 0;
  esperarArquivos(() => {
    if (++vezes < 3) throw Object.assign(new Error("em uso"), { code: "EPERM" });
  });
  assert.equal(vezes, 3);
  assert.throws(() => esperarArquivos(() => { throw Object.assign(new Error("sumiu"), { code: "ENOENT" }); }), /sumiu/);
});

test("vídeo que nunca ficou pronto não vira ajuste", () => {
  const base = { estilo: "x", roteiro: { falas: ["a", "b"], pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma" as const, vozId: "" }, equipe: { autor: "" } };
  const p = criarProjeto("Vídeo", { ...base, marca: { nome: "M", site: "", cores: { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" }, regras: "", fontes: { titulos: "Anton", textos: "Inter" } } });
  prepararCenas(p.id, ["a", "b"]);
  assert.equal(videoFeito(p.id), false); // só rascunhos
  writeFileSync(join(pastaProjeto(p.id), "src", "cenas", "cena-1.tsx"), "export default () => null;");
  assert.equal(videoFeito(p.id), true);
  rmSync(join(pastaProjeto(p.id), "src", "Video.tsx"));
  assert.equal(videoFeito(p.id), false); // base pela metade
});

test("vídeo feito numa versão antiga recebe a prévia atual", () => {
  const base = { estilo: "x", roteiro: { falas: ["a"], pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma" as const, vozId: "" }, equipe: { autor: "" } };
  const p = criarProjeto("Antigo", { ...base, marca: { nome: "M", site: "", cores: { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" }, regras: "", fontes: { titulos: "Anton", textos: "Inter" } } });
  prepararCenas(p.id, ["a"]);
  const previa = join(pastaProjeto(p.id), "previa.tsx");
  const atual = readFileSync(previa, "utf8");
  writeFileSync(previa, "// versão velha");
  atualizarPrevia(p.id);
  assert.equal(readFileSync(previa, "utf8"), atual);
});

test("narração velha: mudou a voz ou uma fala depois do vídeo pronto", async () => {
  const { gerarNarracao, vozEmDia } = await import("./voz.js");
  const base = { estilo: "x", roteiro: { falas: ["um dois", "três"], pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma" as const, vozId: "" }, equipe: { autor: "" } };
  const p = criarProjeto("Narrado", { ...base, marca: { nome: "M", site: "", cores: { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" }, regras: "", fontes: { titulos: "Anton", textos: "Inter" } } });
  prepararCenas(p.id, p.roteiro.falas);
  await gerarNarracao(p, () => {});
  assert.equal(vozEmDia(p), true);
  assert.equal(vozEmDia({ ...p, roteiro: { ...p.roteiro, falas: ["um dois", "quatro"] } }), false);
  assert.equal(vozEmDia({ ...p, voz: { provedor: "elevenlabs", vozId: "x" } }), false);
  // vídeo de versão antiga, sem assinatura: sem voz e pedindo ElevenLabs = velha
  writeFileSync(join(pastaProjeto(p.id), "src", "narracao.json"), JSON.stringify({ segundos: [1, 1], temVoz: false }));
  assert.equal(vozEmDia(p), true);
  assert.equal(vozEmDia({ ...p, voz: { provedor: "elevenlabs", vozId: "x" } }), false);
});
