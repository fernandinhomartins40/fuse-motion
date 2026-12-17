import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.MOTION_DADOS = mkdtempSync(join(tmpdir(), "fm-cenas-"));
const { criarProjeto, pastaProjeto } = await import("./config.js");
const { esperarArquivos, prepararCenas, videoFeito } = await import("./cenas.js");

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
