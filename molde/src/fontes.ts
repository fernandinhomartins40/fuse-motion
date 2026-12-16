import { cancelRender, continueRender, delayRender, staticFile } from 'remotion';
// Importar a marca faz a prévia recarregar este arquivo quando o dono troca a fonte.
import marca from './marca.json';

// Fontes do Google Fonts (licença OFL em public/fontes/OFL.txt), locais: o quadro só sai com todas carregadas.
const FONTES: [string, string, FontFaceDescriptors][] = [
  ['Anton', 'Anton-Regular.ttf', {}],
  ['JetBrains Mono', 'JetBrainsMono.ttf', { weight: '100 800' }],
  ['Inter', 'Inter.ttf', { weight: '100 900' }],
];

// As da marca que vieram do Google: o app escreve public/fontes/marca.json ao escolher a fonte.
const daMarca: Promise<typeof FONTES> = fetch(`${staticFile('fontes/marca.json')}?v=${encodeURIComponent(JSON.stringify(marca.fontes ?? ''))}`)
  .then((r) => r.json())
  .catch(() => []);

const carregar = ([nome, arquivo, d]: (typeof FONTES)[number]) => new FontFace(nome, `url(${staticFile(`fontes/${arquivo}`)})`, d).load().then((f) => document.fonts.add(f));
const espera = delayRender('fontes');
Promise.all([...FONTES.map(carregar), daMarca.then((l) => Promise.all(l.map(carregar)))]).then(() => continueRender(espera), (e) => cancelRender(e));
