import assert from "node:assert/strict";
import { test } from "node:test";
import { falado } from "./voz.js";
import { idDoNome } from "./config.js";

test("pronúncia troca o mais longo primeiro", () => {
  const p = { "M2": "Eme Dois", "M2 Auto Center": "Eme Dois Áuto Cênter", "App Store": "Ép Istór" };
  assert.equal(falado("Baixe o M2 Auto Center na App Store.", p), "Baixe o Eme Dois Áuto Cênter na Ép Istór.");
});

test("id do projeto sem acento e sem repetir", () => {
  assert.equal(idDoNome("Lançamento App M2!", []), "lancamento-app-m2");
  assert.equal(idDoNome("Vídeo", ["video"]), "video-2");
  assert.equal(idDoNome("node_modules", []), "node-modules");
  assert.equal(idDoNome("***", []), "video");
});
