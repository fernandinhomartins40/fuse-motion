import assert from "node:assert/strict";
import { test } from "node:test";
import { falado } from "./voz.js";
import { idDoNome } from "./config.js";

test("pronúncia troca o mais longo primeiro", () => {
  const p = { "Sonic": "Sônic", "Sonic One": "Sônic Uân", "App Store": "Ép Istór" };
  assert.equal(falado("Baixe o Sonic One na App Store.", p), "Baixe o Sônic Uân na Ép Istór.");
});

test("id do projeto sem acento e sem repetir", () => {
  assert.equal(idDoNome("Lançamento App Sonic!", []), "lancamento-app-sonic");
  assert.equal(idDoNome("Vídeo", ["video"]), "video-2");
  assert.equal(idDoNome("node_modules", []), "node-modules");
  assert.equal(idDoNome("***", []), "video");
});
