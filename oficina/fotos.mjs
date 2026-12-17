// Fotografa as cenas prontas para a IA olhar o próprio trabalho. Roda na oficina (precisa do node_modules dela).
// Uso: node fotos.mjs <pasta do vídeo> <pasta das fotos>. Escreve cena-N-1.jpg a cena-N-4.jpg e, na saída, um JSON por cena.
import { mkdirSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { bundle } from '@remotion/bundler';
import { getCompositions, openBrowser, renderStill } from '@remotion/renderer';

const [projeto, saida] = process.argv.slice(2).map((p) => resolve(p));
rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: join(projeto, 'src', 'index.ts'), publicDir: join(projeto, 'public') });
const chromiumOptions = { gl: 'angle' };
const navegador = await openBrowser('chrome', { chromiumOptions });
const base = { serveUrl, puppeteerInstance: navegador, chromiumOptions, scale: 0.4, timeoutInMilliseconds: 60_000, imageFormat: 'jpeg', jpegQuality: 75, logLevel: 'error' };
const cenas = (await getCompositions(serveUrl, { puppeteerInstance: navegador, chromiumOptions })).filter((c) => /^cena-\d+$/.test(c.id));
for (const composition of cenas) {
  const fotos = [], total = composition.durationInFrames;
  let erro;
  // Logo no começo (a entrada), dois momentos do meio e perto do fim.
  for (const [i, parte] of [0.12, 0.38, 0.66, 0.92].entries()) {
    const frame = Math.min(total - 1, Math.round(total * parte)), nome = `${composition.id}-${i + 1}.jpg`;
    try {
      await renderStill({ ...base, composition, frame, output: join(saida, nome) });
      fotos.push({ nome, quadro: frame });
    } catch (e) {
      erro = String(e?.message ?? e).split('\n')[0].slice(0, 400);
      break;
    }
  }
  console.log(JSON.stringify({ cena: Number(composition.id.slice(5)), total, fotos, erro }));
}
await navegador.close({ silent: true });
process.exit(0);
