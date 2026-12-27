import assert from "node:assert/strict";
import { test } from "node:test";
import { erroDaVoz, falado } from "./voz.js";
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

test("erro da voz diz o que fazer: 401 nem sempre é chave errada", () => {
  // Resposta real da ElevenLabs com a fatura pendente.
  const fatura = '{"detail":{"type":"payment_required","code":"payment_issue","message":"Your subscription has a failed or incomplete payment. Complete the latest invoice to continue usage.","status":"payment_issue"}}';
  assert.match(erroDaVoz("ElevenLabs", 401, fatura), /pagamento pendente/);
  assert.match(erroDaVoz("ElevenLabs", 401, '{"detail":{"status":"quota_exceeded"}}'), /créditos .* acabaram/);
  assert.match(erroDaVoz("OpenAI", 429, '{"error":{"code":"insufficient_quota"}}'), /créditos .* OpenAI acabaram/);
  assert.match(erroDaVoz("ElevenLabs", 401, '{"detail":{"status":"invalid_api_key"}}'), /recusou a chave/);
  assert.match(erroDaVoz("OpenAI", 429, "{}"), /Espere um minuto/);
  assert.match(erroDaVoz("ElevenLabs", 500, "<html>"), /erro 500/);
});
