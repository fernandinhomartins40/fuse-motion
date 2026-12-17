import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.MOTION_DADOS = mkdtempSync(join(tmpdir(), "fm-sons-"));
const { SONS, resumoDosSons, sonsNoProjeto, sonsUsados } = await import("./sons.js");
const { problemasDaLegenda, salvarEmVideos } = await import("./estudio.js");

test("catálogo: só CC0, ids únicos, trilhas e efeitos de vários grupos", () => {
  assert.ok(SONS.every((s) => s.licenca === "CC0" && s.segundos > 0));
  assert.equal(new Set(SONS.map((s) => s.id)).size, SONS.length);
  assert.ok(SONS.filter((s) => s.tipo === "trilha").length >= 30);
  for (const g of ["whoosh", "clique", "subida", "impacto", "vinheta-orquestra"]) assert.ok(SONS.some((s) => s.grupo === g), g);
  const resumo = resumoDosSons();
  // cada id citado no resumo existe (a IA copia daqui)
  for (const [, pr, a, b] of resumo.matchAll(/([a-z0-9-]+?)-(\d+) a \1-(\d+)/g)) for (let n = Number(a); n <= Number(b); n++) assert.ok(SONS.some((s) => s.id === `${pr}-${n}`), `${pr}-${n}`);
});

test("o app acha os sons da biblioteca no código e avisa os que não existem", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "fm-video-"));
  mkdirSync(join(pasta, "src", "cenas"), { recursive: true });
  writeFileSync(join(pasta, "src", "sons.ts"), "export const TRILHA = 'biblioteca/nao-existe-1.mp3';");
  writeFileSync(join(pasta, "src", "cenas", "cena-1.tsx"), "export const efeitos = [[3, 'biblioteca/inventado-9.mp3', 0.4]];");
  assert.deepEqual(sonsUsados(pasta).sort(), ["inventado-9", "nao-existe-1"]);
  assert.deepEqual((await sonsNoProjeto(pasta)).sort(), ["inventado-9", "nao-existe-1"]);
  assert.ok(existsSync(join(pasta, "sons.json")), "a IA tem a lista para consultar");
});

test("legenda cabe em todas as redes: até 280, emoji conta 2, de 3 a 5 hashtags", () => {
  assert.deepEqual(problemasDaLegenda("Carro pronto sem fila 🚗✨ Agende pelo app da M2 Auto Center. #M2AutoCenter #oficina #revisao"), []);
  assert.match(problemasDaLegenda("Sem nada").join(), /hashtags.*emoji/);
  assert.match(problemasDaLegenda(`${"a".repeat(270)} 🚗🚗 #a #b #c`).join(), /caracteres/);
});

test("o MP4 exportado vai para Vídeos > Fusemotion com o nome do vídeo", () => {
  const de = join(mkdtempSync(join(tmpdir(), "fm-out-")), "x.mp4");
  writeFileSync(de, "mp4");
  const pasta = mkdtempSync(join(tmpdir(), "fm-videos-"));
  const salvo = salvarEmVideos('M2: "teste"', de, pasta);
  assert.equal(salvo, join(pasta, "M2 teste.mp4"));
  assert.equal(readFileSync(salvo, "utf8"), "mp4");
  assert.equal(existsSync(de), false);
});
