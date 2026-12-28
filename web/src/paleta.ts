// Paleta da marca tirada das imagens do dono só com conta de cor, sem IA: o que mais pesa é a cor viva da logo,
// depois a das telas do app, do produto e das fotos. Testes em src/paleta.test.ts.
export type TipoArquivo = "logo" | "tela" | "produto" | "foto";
export interface Cores { principal: string; clara: string; escura: string; fundo: string }
export interface Amostra { tipo: TipoArquivo; pixels: ArrayLike<number> } // RGBA, 4 números por ponto
export interface Paleta { cores: Cores; origem: "logo" | "imagens" }

/** As cores com que todo vídeo nasce (src/servidor.ts): enquanto forem estas, o dono ainda não escolheu nenhuma. */
export const CORES_INICIAIS: Cores = { principal: "#166DF8", clara: "#5B9BFF", escura: "#0B1220", fundo: "#020617" };
export const mesmasCores = (a: Cores, b: Cores) => (Object.keys(a) as (keyof Cores)[]).every((k) => a[k].toLowerCase() === b[k].toLowerCase());

type Lab = [number, number, number];
interface Grupo { rgb: Lab; lab: Lab; croma: number; parte: number; pontos: number; daLogo: boolean }
const PESO: Record<TipoArquivo, number> = { logo: 4, tela: 1, produto: 0.8, foto: 0.35 };

const linear = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const curva = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function paraLab([r, g, b]: Lab): Lab {
  const [R, G, B] = [linear(r), linear(g), linear(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
/** Claridade, força e tom em RGB; tira força até a cor existir na tela. */
function deTom(L: number, croma: number, tom: number): Lab {
  for (let C = croma; ; C = Math.max(0, C - 0.005)) {
    const a = C * Math.cos(tom), b = C * Math.sin(tom);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (C === 0 || rgb.every((x) => x > -0.002 && x < 1.002)) return rgb.map((x) => Math.round(curva(Math.min(1, Math.max(0, x))))) as Lab;
  }
}
const hex = (rgb: Lab) => `#${rgb.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
const longe = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const tomDe = (lab: Lab) => Math.atan2(lab[2], lab[1]);
const luz = (rgb: Lab) => 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
export function contraste(a: Lab, b: Lab): number {
  const [x, y] = [luz(a), luz(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Cor que só existe na borda suavizada entre duas maiores: fica na linha reta entre elas. */
const ehBorda = (g: Grupo, grupos: Grupo[]) => {
  if (g.parte > 0.05) return false;
  const maiores = grupos.filter((x) => x.parte > g.parte * 2);
  return maiores.some((a, i) => maiores.slice(i + 1).some((b) => {
    const d = b.rgb.map((x, k) => x - a.rgb[k]), v = g.rgb.map((x, k) => x - a.rgb[k]);
    const t = (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2);
    return t > 0.05 && t < 0.95 && Math.hypot(...v.map((x, k) => x - t * d[k])) < 14;
  }));
};

/** As cores de uma imagem, juntando as quase iguais. A cor devolvida é a que mais se repete, não uma média. */
function gruposDe({ tipo, pixels }: Amostra): Grupo[] {
  const caixas = new Map<number, Map<number, number>>();
  let total = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 200) continue; // transparente não é cor da marca
    const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
    const caixa = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4), exata = (r << 16) | (g << 8) | b;
    const c = caixas.get(caixa) ?? new Map<number, number>();
    c.set(exata, (c.get(exata) ?? 0) + 1);
    caixas.set(caixa, c);
    total++;
  }
  const grupos: Grupo[] = [];
  const ordem = [...caixas.values()].map((c) => ({ c, n: [...c.values()].reduce((a, b) => a + b, 0) })).sort((a, b) => b.n - a.n);
  for (const { c, n } of ordem) {
    const v = [...c].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
    const rgb: Lab = [v >> 16, (v >> 8) & 255, v & 255], lab = paraLab(rgb);
    const igual = grupos.find((g) => longe(g.lab, lab) < 0.08);
    if (igual) igual.parte += n / total;
    else grupos.push({ rgb, lab, croma: Math.hypot(lab[1], lab[2]), parte: n / total, pontos: 0, daLogo: tipo === "logo" });
  }
  // Menos de 0,5% da imagem é borda suavizada ou ruído de JPG.
  return grupos.filter((g) => g.parte >= 0.005 && !ehBorda(g, grupos)).map((g) => ({ ...g, pontos: PESO[tipo] * Math.sqrt(g.parte) }));
}

function montar(base: Grupo, todos: Grupo[]): Cores {
  const tom = tomDe(base.lab);
  const maior = (l: Grupo[]) => l.sort((a, b) => b.pontos - a.pontos)[0];
  const mesmoTom = (g: Grupo) => Math.cos(tomDe(g.lab) - tom) > 0.75;
  const daMarca = maior(todos.filter((g) => g.lab[0] >= 0.22 && g.lab[0] < 0.42 && g.croma > 0.03 && (g === base || g.daLogo || mesmoTom(g))));
  const escura = daMarca?.rgb ?? deTom(0.28, Math.min(base.croma, 0.07), tom);
  // O fundo é sempre escuro: os textos do vídeo são claros. Usa o quase preto da marca ou desce o tom da cor escura dela.
  const fundo = maior(todos.filter((g) => g.lab[0] < 0.22))?.rgb ?? deTom(0.14, Math.min(base.croma, 0.03), daMarca ? tomDe(daMarca.lab) : tom);
  let principal = base.rgb;
  for (let L = base.lab[0]; contraste(principal, fundo) < 3 && L < 0.95; ) principal = deTom((L += 0.02), base.croma, tom);
  const Lp = paraLab(principal)[0];
  const clara = maior(todos.filter((g) => g !== base && g.croma > 0.05 && g.lab[0] > Lp + 0.06 && (g.daLogo || mesmoTom(g))))?.rgb ?? deTom(Math.min(0.95, Lp + 0.14), base.croma * 0.7, tom);
  return { principal: hex(principal), clara: hex(clara), escura: hex(escura), fundo: hex(fundo) };
}

/** Combinações da melhor para a pior. Vazio = nenhuma imagem legível. */
export function paletasDasImagens(amostras: Amostra[]): Paleta[] {
  const todos: Grupo[] = [];
  for (const g of amostras.flatMap(gruposDe)) {
    const igual = todos.find((x) => longe(x.lab, g.lab) < 0.08);
    if (!igual) todos.push({ ...g });
    else {
      if (g.daLogo && !igual.daLogo) Object.assign(igual, { rgb: g.rgb, lab: g.lab, croma: g.croma, daLogo: true }); // vale o tom exato da logo
      igual.pontos += g.pontos;
    }
  }
  if (!todos.length) return [];
  const nota = (g: Grupo) => g.pontos * Math.min(1, g.croma / 0.15);
  const vivas: Grupo[] = [];
  for (const g of todos.filter((x) => x.croma >= 0.05).sort((a, b) => nota(b) - nota(a)))
    if (vivas.length < 4 && vivas.every((v) => longe(v.lab, g.lab) > 0.12) && (!vivas[0] || nota(g) > nota(vivas[0]) * 0.08)) vivas.push(g);
  const paletas: Paleta[] = vivas.map((g) => ({ cores: montar(g, todos), origem: g.daLogo ? "logo" : "imagens" }));
  // Marca preto e branco: a logo sem cor viva também dá uma paleta neutra.
  if (!vivas.some((g) => g.daLogo)) {
    const logo = amostras.some((a) => a.tipo === "logo");
    if (logo || !paletas.length) paletas.push({ cores: { principal: "#F2F2F2", clara: "#FFFFFF", escura: "#262626", fundo: "#0A0A0A" }, origem: logo ? "logo" : "imagens" });
  }
  return paletas;
}

/** O que um arquivo parece ser, pelo nome e pelo formato. O dono corrige na tela se errar. */
export function tipoProvavel(a: { nome: string; largura: number; altura: number; transparente: boolean }, temLogo: boolean): TipoArquivo {
  if (/logo|marca|brand|icone|icon/i.test(a.nome)) return "logo";
  if (/tela|print|screen|captura/i.test(a.nome)) return "tela";
  if (a.transparente) return temLogo ? "produto" : "logo";
  return a.altura / a.largura >= 1.7 ? "tela" : "foto";
}

/** Abre a imagem e devolve os pontos dela em tamanho pequeno. Só no navegador. */
export async function lerImagem(url: string): Promise<{ largura: number; altura: number; transparente: boolean; pixels: Uint8ClampedArray }> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const largura = img.naturalWidth || 160, altura = img.naturalHeight || 160;
  const escala = Math.min(1, 160 / Math.max(largura, altura));
  const tela = document.createElement("canvas");
  tela.width = Math.max(1, Math.round(largura * escala));
  tela.height = Math.max(1, Math.round(altura * escala));
  const c = tela.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(img, 0, 0, tela.width, tela.height);
  const { data } = c.getImageData(0, 0, tela.width, tela.height);
  let vazios = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 128) vazios++;
  return { largura, altura, transparente: vazios > data.length / 4 / 20, pixels: data };
}
