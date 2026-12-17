// Biblioteca de movimento dos estilos da galeria, ligada à marca do cliente. É a mesma que src/estilo/referencia.tsx usa.
// Tempo sempre em quadros (30 por segundo): `f` é useCurrentFrame() da cena.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile } from 'remotion';
import { C, FPS, LOGO, MARCA, MONO, PESADA, SIGLA, SITE } from './tema';

export const X = 1080, Y = 1920;
/** L = cor principal da marca, K = fundo escuro, W = branco, G = escura da marca. */
export const L = C.azul, K = C.noite, W = C.branco, G = C.marinho;
export type Cena = React.FC<{ f: number }>;

/** Preto ou branco: o que se lê melhor em cima desta cor (#RRGGBB). Use em todo texto sobre cor chapada. */
export const tintaSobre = (cor: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => { const x = parseInt(cor.slice(i, i + 2), 16) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#0B0D10' : '#FFFFFF';
};
/** Mistura duas cores (#RRGGBB): p de 0 (a) a 1 (b). Para sombras, luzes e tons de apoio da marca. */
export const mistura = (a: string, b: string, p: number) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - p) + parseInt(b.slice(i, i + 2), 16) * p).toString(16).padStart(2, '0')).join('');

/** sai = entrada com freada macia; vaivem = acelera e freia (câmera, trocas). */
export const sai = Easing.bezier(0.16, 1, 0.3, 1), vaivem = Easing.bezier(0.76, 0, 0.24, 1);
/** Valor de `de` a `ate` entre os quadros a e b, sem passar do limite. */
export const v = (f: number, a: number, b: number, de = 0, ate = 1, easing: (n: number) => number = sai) =>
  interpolate(f, [a, b], [de, ate], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
/** Mola de 0 a 1 a partir do quadro `atraso`; damping menor = mais elástica. */
export const mola = (f: number, atraso = 0, damping = 12, stiffness = 120) => spring({ frame: f - atraso, fps: FPS, config: { damping, stiffness, mass: 0.7 } });
/** Número sorteado fixo (igual em todo render) entre `de` e `ate`. */
export const r = (i: number | string, de = 0, ate = 1) => de + random(`s${i}`) * (ate - de);
export const n = (q: number) => [...Array(q).keys()];
/** Animação "em 2" ou "em 3" quadros, com cara de feita à mão. */
export const passo = (f: number, q: number) => Math.floor(f / q) * q;

type S = React.CSSProperties;
export const Anton: S = { ...PESADA };
export const Inter: S = { fontFamily: MARCA.fontes.textos, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' };
export const Mono: S = { ...MONO, letterSpacing: 0, textTransform: 'none', lineHeight: 1.2 };

export const Tela: React.FC<{ bg?: string; s?: S; children?: React.ReactNode }> = ({ bg, s, children }) => <AbsoluteFill style={{ background: bg, overflow: 'hidden', ...s }}>{children}</AbsoluteFill>;
export const Meio: React.FC<{ s?: S; children?: React.ReactNode }> = ({ s, children }) => (
  <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...s }}>{children}</AbsoluteFill>
);
export const Svg: React.FC<{ s?: S; children?: React.ReactNode }> = ({ s, children }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', ...s }}>{children}</svg>
);
/** Mostra só entre os quadros a e b; o filho recebe o quadro local. */
export const De: React.FC<{ f: number; a: number; b?: number; children: (g: number) => React.ReactNode }> = ({ f, a, b = 9999, children }) => (f >= a && f < b ? <>{children(f - a)}</> : null);

/** Tamanho de letra para o texto caber em `largura` px (média de 0,5 em por letra nos títulos estreitos, 0,58 nos textos). */
export const cabe = (texto: string, largura = 900, max = 420, porLetra = 0.5) => Math.min(max, largura / Math.max(1, texto.length * porLetra));

/** A logo que o cliente enviou; sem logo, a sigla numa peça com a cor da marca. */
export const Marca: React.FC<{ w?: number; c?: string; s?: S }> = ({ w = 300, c = L, s }) =>
  LOGO ? <Img src={staticFile(LOGO)} style={{ width: w, height: 'auto', maxHeight: w, objectFit: 'contain', ...s }} />
    : <div style={{ width: w, height: w, borderRadius: w * 0.26, background: c, color: /^#[0-9a-f]{6}$/i.test(c) ? tintaSobre(c) : K, display: 'grid', placeItems: 'center', ...Anton, fontSize: (w * 1.15) / Math.max(2, SIGLA.length), ...s }}>{SIGLA}</div>;
/** O nome da marca, escrito como o cliente escreve. t = altura da letra; encolhe para caber. */
export const Nome: React.FC<{ t?: number; c?: string; s?: S }> = ({ t = 150, c = W, s }) => <div style={{ ...Anton, textTransform: 'none', fontSize: cabe(MARCA.nome, 920, t), color: c, ...s }}>{MARCA.nome}</div>;
/** O site da marca; some quando o cliente não tem site. */
export const Site: React.FC<{ t?: number; c?: string; s?: S }> = ({ t = 46, c = W, s }) => (MARCA.site ? <div style={{ ...Mono, fontSize: t, color: c, ...s }}>{SITE.join('')}</div> : null);

/** Emblema neutro em duas peças (0..50 x 0..36), para os estilos que montam a marca com partículas, pixels ou 3D. */
export const CONTORNOS: [number, number][][] = [0, 1].map((m) => n(17).map((i): [number, number] => {
  const a = -Math.PI / 2 + (m ? Math.PI : 0) + (i / 16) * Math.PI;
  return [25 + (m ? -1 : 1) + Math.cos(a) * 17, 18 + Math.sin(a) * 17];
}));
export const [FAIXA1, FAIXA2] = CONTORNOS.map((p) => `M${p.map((q) => q.join(' ')).join('L')}Z`);
/** Pontos dentro do emblema: grade de col x lin. Para outra forma, troque CONTORNOS pelos seus pontos. */
export const pontosDaMarca = (col: number, lin: number) => {
  const dentro = (x: number, y: number) => CONTORNOS.some((p) => p.reduce((d, [a, b], i) => { const [c, e] = p[(i + p.length - 1) % p.length]; return b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a ? !d : d; }, false));
  const p: [number, number][] = [];
  for (let j = 0; j < lin; j++) for (let i = 0; i < col; i++) { const x = ((i + 0.5) / col) * 50, y = ((j + 0.5) / lin) * 36; if (dentro(x, y)) p.push([x - 25, y - 18]); }
  return p;
};

/** Fecho simples: marca, nome e site entram um depois do outro. Serve de base; o fecho do vídeo segue o estilo. */
export const Fecho: React.FC<{ g: number; c?: string; c2?: string; w?: number; s?: S; site?: boolean }> = ({ g, c = L, c2 = W, w = 330, s, site = true }) => (
  <Meio s={{ gap: 46, ...s }}>
    <Marca w={w} c={c} s={{ transform: `scale(${mola(g, 0)}) rotate(${(1 - mola(g, 0)) * -30}deg)` }} />
    <div style={{ overflow: 'hidden', padding: '12px 30px' }}><Nome c={c2} s={{ transform: `translateY(${v(g, 8, 26, 120, 0)}%)` }} /></div>
    {site && <Site c={c2} s={{ opacity: v(g, 20, 34), transform: `translateY(${v(g, 20, 34, 24, 0)}px)` }} />}
  </Meio>
);
/** Grão de filme. */
export const Grao: React.FC<{ f: number; o?: number; modo?: S['mixBlendMode'] }> = ({ f, o = 0.16, modo = 'overlay' }) => (
  <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: o, mixBlendMode: modo }}>
    <filter id="grao-estilo"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={f % 30} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter="url(#grao-estilo)" />
  </svg>
);
/** Borda irregular de coisa feita à mão: use filter: url(#id) na peça. */
export const Tremor: React.FC<{ id: string; f: number; q?: number; força?: number; freq?: number }> = ({ id, f, q = 3, força = 8, freq = 0.02 }) => (
  <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed={Math.floor(f / q) % 12} /><feDisplacementMap in="SourceGraphic" scale={força} /></filter></svg>
);
