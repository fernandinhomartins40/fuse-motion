import assert from "node:assert/strict";
import test from "node:test";
import { emPalavras } from "../web/src/leitura.js";

test("nome de arquivo em palavras", () => {
  assert.equal(emPalavras("src/cenas/cena-12.tsx"), "a cena 12");
  assert.equal(emPalavras("tema.ts"), "as cores e fontes da marca");
});

test("avisos de limite em inglês viram frase do dono", async () => {
  const { traduzir } = await import("./estudio.js");
  assert.equal(traduzir("Claude Code returned an error result: You've hit your 5-hour limit · resets 8:10pm (America/Sao_Paulo) · out of usage credits"), "O limite de uso desta conta acabou. Ela volta às 20h10. Troque a conta em Contas e equipe ou espere e clique em Continuar.");
  assert.match(traduzir("You've hit your weekly limit · resets 12am"), /volta às 0h00/);
  assert.equal(traduzir("Cenas prontas"), "Cenas prontas");
});

test("plano da IA: uma linha por cena, mesmo com enfeite", async () => {
  const { lerPlano } = await import("./estudio.js");
  assert.deepEqual(lerPlano("O plano:\n1. Um celular cai.\n**2.** O aviso pula.\n- Cena 3: a marca fecha\n9. sobra", 3), ["Um celular cai.", "O aviso pula.", "a marca fecha"]);
  assert.deepEqual(lerPlano("nada", 2), ["", ""]);
});
