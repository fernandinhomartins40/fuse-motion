import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';

// Fontes do Google Fonts (licença OFL em public/fontes/OFL.txt), locais: o quadro só sai com todas carregadas.
const FONTES: [string, string, FontFaceDescriptors][] = [
  ['Anton', 'Anton-Regular.ttf', {}],
  ['JetBrains Mono', 'JetBrainsMono.ttf', { weight: '100 800' }],
  ['Inter', 'Inter.ttf', { weight: '100 900' }],
];

const espera = delayRender('fontes');
Promise.all(
  FONTES.map(([nome, arquivo, d]) => new FontFace(nome, `url(${staticFile(`fontes/${arquivo}`)})`, d).load().then((f) => document.fonts.add(f))),
).then(() => continueRender(espera), (e) => cancelRender(e));
