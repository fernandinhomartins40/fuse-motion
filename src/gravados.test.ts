import assert from "node:assert/strict";
import test from "node:test";
import { frases } from "./gravados.js";

test("frases do vídeo gravado: junta pedaços de palavra, corta em ponto e pausa, soma o início do trecho", () => {
  // O que o modelo devolveu para "Deixe o fundo mais escuro." + pausa + "Olá."
  const tokens = [" De", "ix", "e", " o", " f", "undo", " mais", " es", "cu", "ro", ".", " Ol", "á", "."];
  const tempos = [0, 0.24, 0.48, 0.64, 0.88, 1.12, 1.36, 1.6, 1.68, 1.92, 2.1, 4.0, 4.2, 4.4];
  assert.deepEqual(frases({ tokens, tempos }, 25), [
    { de: 25, ate: 27.5, texto: "Deixe o fundo mais escuro." },
    { de: 29, ate: 29.8, texto: "Olá." },
  ]);
  const semPonto = frases({ tokens: [" um", " dois", " três"], tempos: [0, 0.3, 2] });
  assert.deepEqual(semPonto.map((f) => f.texto), ["um dois", "três"]);
});
