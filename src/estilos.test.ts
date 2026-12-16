import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { lerCatalogo } from "./estilos.js";

const pasta = new URL("../site/estilos/", import.meta.url);

test("o catálogo do site é válido e cada estilo tem capa e vídeo", () => {
  const bruto = JSON.parse(readFileSync(new URL("estilos.json", pasta), "utf8"));
  assert.equal(lerCatalogo(bruto).length, bruto.length);
  for (const { id } of bruto) for (const tipo of ["mp4", "webp"]) assert.ok(existsSync(new URL(`${id}.${tipo}`, pasta)), `falta ${id}.${tipo}`);
});

test("lerCatalogo descarta o que não serve", () => {
  const bom = { id: "a-1", nome: "A", categoria: "novo", resumo: "r", direcao: "d" };
  assert.deepEqual(lerCatalogo([bom, bom, { ...bom, id: "../x" }, { ...bom, id: "b", direcao: "" }, { ...bom, id: "c", direcao: "x".repeat(4001) }, null, 3]), [bom]);
  assert.deepEqual(lerCatalogo("<html>"), []);
});
