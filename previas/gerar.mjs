// Gera as prévias da galeria. Uso, dentro de previas/: node gerar.mjs fotos|videos [id...]
// "fotos" monta só quadros para conferir; "videos" grava MP4 e capa em site/estilos/. Precisa do node_modules da oficina.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
const exige = createRequire(resolve('package.json'));
const { bundle } = exige('@remotion/bundler'), { getCompositions, renderMedia, renderStill, openBrowser } = exige('@remotion/renderer');
const [modo, ...ids] = process.argv.slice(2);
const saida = resolve(modo === 'fotos' ? '../data/fotos' : '../site/estilos');
mkdirSync(saida, { recursive: true });
const serveUrl = await bundle({ entryPoint: resolve('src/index.tsx'), publicDir: resolve('public') });
const gl = { gl: 'angle' };
const navegador = await openBrowser('chrome', { chromiumOptions: gl });
const lista = (await getCompositions(serveUrl, { puppeteerInstance: navegador, chromiumOptions: gl })).filter((c) => !ids.length || ids.includes(c.id));
const base = { serveUrl, puppeteerInstance: navegador, chromiumOptions: gl, scale: 0.5, timeoutInMilliseconds: 90_000 };
let falhas = 0;
const fila = [...lista];
async function trabalhar() { for (let composition; (composition = fila.shift()); ) {
  try {
    if (modo === 'fotos') for (const frame of [12, 42, 82, 168]) await renderStill({ ...base, composition, frame, scale: 0.25, imageFormat: 'jpeg', output: `${saida}/${composition.id}-${String(frame).padStart(3, '0')}.jpg` });
    else {
      const bruto = `${saida}/${composition.id}.bruto.mp4`, mp4 = `${saida}/${composition.id}.mp4`;
      await renderMedia({ ...base, composition, codec: 'h264', crf: 16, muted: true, concurrency: 4, outputLocation: bruto });
      // Limite de 900 kb/s: prévia leve para a galeria carregar rápido.
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', bruto, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-maxrate', '900k', '-bufsize', '1800k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '1.35', '-i', bruto, '-frames:v', '1', '-vf', 'scale=270:-1', '-quality', '78', `${saida}/${composition.id}.webp`]);
      rmSync(bruto);
    }
    console.log('ok', composition.id);
  } catch (e) { falhas++; console.log('FALHOU', composition.id, String(e.message ?? e).slice(0, 400)); }
} }
// Fotos: 4 estilos ao mesmo tempo. Vídeos: 2, porque cada um já usa várias abas.
await Promise.all(Array.from({ length: modo === 'fotos' ? 4 : 2 }, trabalhar));
await navegador.close({ silent: true });
console.log(`${lista.length - falhas} de ${lista.length}`);
process.exit(falhas ? 1 : 0);
