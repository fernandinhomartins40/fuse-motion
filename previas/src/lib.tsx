// Peças comuns das prévias da galeria. Toda prévia tem 6 s e o mesmo roteiro, para dar para comparar os estilos:
// 0-55 "SEU VÍDEO" · 55-115 "FEITO POR IA" · 115-180 marca e site da Fusemotion.
import React from 'react';
import { AbsoluteFill, Easing, cancelRender, continueRender, delayRender, interpolate, random, spring, staticFile } from 'remotion';

import { CONTORNOS } from './logo';

export const TOTAL = 180, FPS = 30, X = 1080, Y = 1920;
export const L = '#C6FF00', K = '#070809', W = '#F6F7F2', G = '#1A1C20';
export type Cena = React.FC<{ f: number }>;

const espera = delayRender('fontes');
// O nome da marca é uma máscara de imagem: sem esperar por ela, um quadro pode sair sem o nome.
const nome = new Image(); nome.src = staticFile('nome.png');
Promise.all([nome.decode() as Promise<unknown>, ...([['Anton', 'Anton-Regular.ttf', {}], ['JetBrains Mono', 'JetBrainsMono.ttf', { weight: '100 800' }], ['Inter', 'Inter.ttf', { weight: '100 900' }]] as [string, string, FontFaceDescriptors][]).map(
    ([n, a, d]) => new FontFace(n, `url(${staticFile(a)})`, d).load().then((x) => document.fonts.add(x)),
  )]).then(() => continueRender(espera), (e) => cancelRender(e));

export const sai = Easing.bezier(0.16, 1, 0.3, 1), vaivem = Easing.bezier(0.76, 0, 0.24, 1);
/** Valor de `de` a `ate` entre os quadros a e b, sem passar do limite. */
export const v = (f: number, a: number, b: number, de = 0, ate = 1, easing: (n: number) => number = sai) =>
  interpolate(f, [a, b], [de, ate], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });
export const mola = (f: number, atraso = 0, damping = 12, stiffness = 120) => spring({ frame: f - atraso, fps: FPS, config: { damping, stiffness, mass: 0.7 } });
export const r = (i: number | string, de = 0, ate = 1) => de + random(`s${i}`) * (ate - de);
export const n = (q: number) => [...Array(q).keys()];
export const passo = (f: number, q: number) => Math.floor(f / q) * q; // animação "em 2" ou "em 3"

type S = React.CSSProperties;
export const Anton: S = { fontFamily: 'Anton', textTransform: 'uppercase', lineHeight: 1, whiteSpace: 'nowrap' };
export const Inter: S = { fontFamily: 'Inter', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1, whiteSpace: 'nowrap' };
export const Mono: S = { fontFamily: 'JetBrains Mono', fontWeight: 500, lineHeight: 1.2, whiteSpace: 'nowrap' };

export const Tela: React.FC<{ bg?: string; s?: S; children?: React.ReactNode }> = ({ bg, s, children }) => <AbsoluteFill style={{ background: bg, overflow: 'hidden', ...s }}>{children}</AbsoluteFill>;
export const Meio: React.FC<{ s?: S; children?: React.ReactNode }> = ({ s, children }) => (
  <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...s }}>{children}</AbsoluteFill>
);
export const Svg: React.FC<{ s?: S; children?: React.ReactNode }> = ({ s, children }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', ...s }}>{children}</svg>
);
/** Mostra só entre os quadros a e b; o filho recebe o quadro local. */
export const De: React.FC<{ f: number; a: number; b?: number; children: (g: number) => React.ReactNode }> = ({ f, a, b = 999, children }) => (f >= a && f < b ? <>{children(f - a)}</> : null);

export const [FAIXA1, FAIXA2] = CONTORNOS.map((p) => `M${p.map((q) => q.join(' ')).join('L')}Z`);
export const Marca: React.FC<{ w?: number; c?: string; s?: S }> = ({ w = 300, c = L, s }) => (
  <svg width={w} height={w * 0.72} viewBox="0 0 50 36" style={{ overflow: 'visible', ...s }}><path d={FAIXA1} fill={c} /><path d={FAIXA2} fill={c} /></svg>
);
/** O nome é o recorte da logo oficial, pintado na cor pedida. */
export const Nome: React.FC<{ t?: number; c?: string; s?: S }> = ({ t = 150, c = W, s }) => {
  const m = `url(${staticFile('nome.png')}) center / contain no-repeat`;
  return <div style={{ color: c, filter: s?.textShadow ? 'drop-shadow(0 0 18px currentColor)' : undefined, ...s }}><div style={{ width: t * 5.15, height: (t * 5.15 * 120) / 635, background: 'currentColor', WebkitMask: m, mask: m }} /></div>;
};
export const Site: React.FC<{ t?: number; c?: string; s?: S }> = ({ t = 46, c = W, s }) => <div style={{ ...Mono, fontSize: t, color: c, ...s }}>fusemotion.com.br</div>;

/** Fecho padrão: marca, nome e site entram um depois do outro. */
export const Fecho: React.FC<{ g: number; c?: string; c2?: string; w?: number; s?: S; site?: boolean }> = ({ g, c = L, c2 = W, w = 330, s, site = true }) => (
  <Meio s={{ gap: 46, ...s }}>
    <Marca w={w} c={c} s={{ transform: `scale(${mola(g, 0)}) rotate(${(1 - mola(g, 0)) * -30}deg)` }} />
    <div style={{ overflow: 'hidden', padding: '12px 30px' }}><Nome c={c2} s={{ transform: `translateY(${v(g, 8, 26, 120, 0)}%)` }} /></div>
    {site && <Site c={c2} s={{ opacity: v(g, 20, 34), transform: `translateY(${v(g, 20, 34, 24, 0)}px)` }} />}
  </Meio>
);
export const Grao: React.FC<{ f: number; o?: number; modo?: S['mixBlendMode'] }> = ({ f, o = 0.16, modo = 'overlay' }) => (
  <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: o, mixBlendMode: modo }}>
    <filter id="grao"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={f % 30} /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter="url(#grao)" />
  </svg>
);
/** Borda irregular de coisa feita à mão. */
export const Tremor: React.FC<{ id: string; f: number; q?: number; força?: number; freq?: number }> = ({ id, f, q = 3, força = 8, freq = 0.02 }) => (
  <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="2" seed={Math.floor(f / q) % 12} /><feDisplacementMap in="SourceGraphic" scale={força} /></filter></svg>
);
/** Pontos da marca (para partículas, pixels e blocos): grade de col x lin dentro das duas faixas. */
export const pontosDaMarca = (col: number, lin: number) => {
  const dentro = (x: number, y: number) => CONTORNOS.some((p) => p.reduce((d, [a, b], i) => { const [c, e] = p[(i + p.length - 1) % p.length]; return b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a ? !d : d; }, false));
  const p: [number, number][] = [];
  for (let j = 0; j < lin; j++) for (let i = 0; i < col; i++) { const x = ((i + 0.5) / col) * 50, y = ((j + 0.5) / lin) * 36; if (dentro(x, y)) p.push([x - 25, y - 18]); }
  return p;
};
