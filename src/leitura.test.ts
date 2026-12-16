import assert from "node:assert/strict";
import test from "node:test";
import { corNoCodigo, emPalavras, movimentos, textoNoCodigo } from "../web/src/leitura.js";

test("acha o texto para pessoas no código que a IA escreve, sem pegar estilo nem caminho", () => {
  const codigo = `import { staticFile } from "remotion";\nconst s = { position: "absolute", fontSize: "120px" };\n<div style={s}>Conheça a M2 Auto Center</div>\n<Img src={staticFile("telas/tela-1.png")} />\nconst frase = "Seu carro em boas mãos";`;
  assert.equal(textoNoCodigo(codigo), "Seu carro em boas mãos");
  assert.equal(textoNoCodigo(`<b>Abertura</b> <i className="flex">x</i>`), "Abertura");
  assert.equal(textoNoCodigo(`const a = "absolute"; const b = "#fff"; import x from "./cena-1.tsx";`), undefined);
});

test("cor nova, movimentos e nome de arquivo em palavras", () => {
  assert.equal(corNoCodigo("color: C.escura, background: '#FF0000'", { escura: "#111111" }), "#FF0000");
  assert.equal(corNoCodigo("background: C.principal", { principal: "#166DF8" }), "#166DF8");
  assert.equal(movimentos("spring({frame}) interpolate(f, [0, 1]) mola(f)"), 3);
  assert.equal(emPalavras("src/cenas/cena-12.tsx"), "a cena 12");
  assert.equal(emPalavras("tema.ts"), "as cores e fontes da marca");
});

test("avisos de limite em inglês viram frase do dono", async () => {
  const { traduzir } = await import("./estudio.js");
  assert.equal(traduzir("Claude Code returned an error result: You've hit your 5-hour limit · resets 8:10pm (America/Sao_Paulo) · out of usage credits"), "O limite de uso desta conta acabou. Ela volta às 20h10. Troque a conta em Contas e equipe ou espere e clique em Continuar.");
  assert.match(traduzir("You've hit your weekly limit · resets 12am"), /volta às 0h00/);
  assert.equal(traduzir("Cenas prontas"), "Cenas prontas");
});
