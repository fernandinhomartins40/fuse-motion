import assert from "node:assert/strict";
import test from "node:test";
import { type Amostra, paletasDasImagens, tipoProvavel } from "../web/src/paleta.js";

/** Imagem de mentira: [cor RGBA, quantos pontos]. */
const imagem = (tipo: Amostra["tipo"], ...partes: [number[], number][]): Amostra => ({ tipo, pixels: partes.flatMap(([cor, n]) => Array.from({ length: n }, () => cor).flat()) });
const BRANCO = [255, 255, 255, 255], VAZIO = [0, 0, 0, 0];
const claridade = (h: string) => [1, 3, 5].reduce((n, i) => n + parseInt(h.slice(i, i + 2), 16), 0);

test("a cor exata da logo vira a principal, mesmo com telas e fotos de outra cor", () => {
  const [p] = paletasDasImagens([
    imagem("foto", [[200, 140, 100, 255], 900], [[60, 160, 60, 255], 100]),
    imagem("tela", [BRANCO, 800], [[30, 90, 240, 255], 200]),
    imagem("logo", [VAZIO, 800], [[230, 57, 70, 255], 200]),
  ]);
  assert.equal(p.cores.principal, "#E63946");
  assert.equal(p.origem, "logo");
  assert.ok(claridade(p.cores.fundo) < claridade(p.cores.escura) && claridade(p.cores.escura) < claridade(p.cores.principal) && claridade(p.cores.principal) < claridade(p.cores.clara));
});

test("logo azul-marinho: a cor fica como escura e a principal clareia até aparecer no fundo", () => {
  const [p] = paletasDasImagens([imagem("logo", [BRANCO, 700], [[20, 40, 90, 255], 300])]);
  assert.equal(p.cores.escura, "#14285A");
  assert.ok(claridade(p.cores.principal) > claridade("#14285A") + 100);
});

test("tela branca de app: a principal é a cor do botão, não o branco", () => {
  const [p] = paletasDasImagens([imagem("tela", [BRANCO, 900], [[120, 120, 120, 255], 60], [[0, 168, 107, 255], 40])]);
  assert.equal(p.cores.principal, "#00A86B");
  assert.equal(p.origem, "imagens");
});

test("logo preta sem outra cor dá paleta neutra; sem imagem nenhuma não dá paleta", () => {
  const [p, outra] = paletasDasImagens([imagem("logo", [VAZIO, 500], [[0, 0, 0, 255], 500])]);
  assert.equal(p.cores.principal, "#F2F2F2");
  assert.equal(outra, undefined);
  assert.deepEqual(paletasDasImagens([]), []);
  assert.deepEqual(paletasDasImagens([imagem("logo", [VAZIO, 10])]), []);
});

test("logo de duas cores dá mais de uma combinação", () => {
  const ps = paletasDasImagens([imagem("logo", [[255, 122, 0, 255], 600], [[80, 40, 200, 255], 400])]);
  assert.deepEqual(ps.map((p) => p.cores.principal).slice(0, 1), ["#FF7A00"]);
  assert.equal(ps.length, 2);
});

test("a cor escura vem da logo, e a borda borrada entre duas cores não vira cor da marca", () => {
  const ps = paletasDasImagens([
    imagem("produto", [[91, 58, 30, 255], 1000]),
    imagem("logo", [[217, 72, 15, 255], 600], [BRANCO, 300], [[27, 42, 65, 255], 80], [[236, 164, 136, 255], 20]),
  ]);
  assert.equal(ps[0].cores.principal, "#D9480F");
  assert.equal(ps[0].cores.escura, "#1B2A41");
  assert.ok(ps.every((p) => p.cores.principal !== "#ECA488" && p.cores.clara !== "#ECA488"));
});

test("adivinha o que é cada arquivo pelo nome e pelo formato", () => {
  const a = { nome: "IMG_1.png", largura: 1080, altura: 1350, transparente: false };
  assert.equal(tipoProvavel(a, false), "foto");
  assert.equal(tipoProvavel({ ...a, altura: 2340 }, false), "tela");
  assert.equal(tipoProvavel({ ...a, transparente: true }, false), "logo");
  assert.equal(tipoProvavel({ ...a, transparente: true }, true), "produto");
  assert.equal(tipoProvavel({ ...a, nome: "Logo Sonic.png" }, true), "logo");
  assert.equal(tipoProvavel({ ...a, nome: "print-inicio.jpg" }, false), "tela");
});
