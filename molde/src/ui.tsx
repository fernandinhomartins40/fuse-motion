import React from 'react';
import { AbsoluteFill, interpolate, random } from 'remotion';
import { C, MONO, mola } from './tema';

// Ícones no traço do lucide (o mesmo estilo das telas do app)
export const ICONES: Record<string, string> = {
  sacola: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M3 10h18"/>',
  carro: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
  documento: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/>',
  conversa: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  chave: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
};

export const svgIcone = (nome: string, cor = '#fff', tam = 256) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONES[nome]}</svg>`;

export const Icone: React.FC<{ nome: string; cor?: string; tam: number }> = ({ nome, cor = '#fff', tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICONES[nome] }} />
);

/** Palavra que surge de trás de uma linha (mask reveal). */
export const Mascara: React.FC<{ f: number; de: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ f, de, children, style }) => {
  const p = mola(f, de, 18);
  return (
    <div style={{ overflow: 'hidden', padding: '0.04em 0.12em 0.16em', marginBottom: '-0.12em', lineHeight: 1.1, ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 115}%)`, filter: `blur(${(1 - p) * 10}px)` }}>{children}</div>
    </div>
  );
};

/** Texto letra por letra (split text). */
export const Letras: React.FC<{ texto: string; f: number; de: number; passo?: number; style?: React.CSSProperties }> = ({ texto, f, de, passo = 1.6, style }) => (
  <div style={{ display: 'flex', ...style }}>
    {[...texto].map((c, i) => {
      const p = mola(f, de + i * passo, 15);
      return (
        <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - p) * 90}px) scaleY(${0.5 + 0.5 * p})`, transformOrigin: 'bottom', opacity: Math.min(1, p * 1.6), filter: `blur(${Math.max(0, 1 - p) * 12}px)` }}>
          {c}
        </span>
      );
    })}
  </div>
);

/** Digitação com letras embaralhadas na ponta. */
export const Digita: React.FC<{ texto: string; f: number; de: number; vel?: number }> = ({ texto, f, de, vel = 1.4 }) => {
  const n = Math.floor((f - de) * vel);
  const sorteio = 'ABCDEFGHJKLMNPRSTUVXZ0123456789';
  return (
    <>
      {[...texto].map((c, i) => (i < n - 3 ? c : i < n && c !== ' ' ? sorteio[Math.floor(random(`${i}-${f}`) * sorteio.length)] : i < n ? ' ' : ''))}
    </>
  );
};

/** Rastro de movimento: cópias nas posições dos quadros anteriores. */
export const Rastro: React.FC<{ f: number; pos: (f: number) => [number, number]; n?: number; children: React.ReactNode }> = ({ f, pos, n = 7, children }) => (
  <>
    {Array.from({ length: n }, (_, i) => n - 1 - i).map((k) => {
      const [x, y] = pos(f - k * 0.8);
      return (
        <AbsoluteFill key={k} style={{ alignItems: 'center', justifyContent: 'center', transform: `translate(${x}px, ${y}px)`, opacity: k === 0 ? 1 : 0.28 * (1 - k / n), filter: k ? `blur(${k * 2}px)` : undefined }}>
          {children}
        </AbsoluteFill>
      );
    })}
  </>
);

export const Estrela: React.FC<{ tam: number; cor: string; giro: number }> = ({ tam, cor, giro }) => (
  <svg width={tam} height={tam} viewBox="-50 -50 100 100" style={{ transform: `rotate(${giro}deg)`, flexShrink: 0 }}>
    {Array.from({ length: 16 }, (_, i) => (
      <rect key={i} x={-3.6} y={-48} width={7.2} height={30} rx={3.6} fill={cor} transform={`rotate(${i * 22.5})`} />
    ))}
    <circle r={9} fill={cor} />
  </svg>
);

export const Grade: React.FC<{ cor?: string }> = ({ cor = 'rgba(255,255,255,0.05)' }) => (
  <AbsoluteFill style={{ backgroundImage: `linear-gradient(${cor} 1px, transparent 1px), linear-gradient(90deg, ${cor} 1px, transparent 1px)`, backgroundSize: '90px 90px', backgroundPosition: '45px 45px' }} />
);

/** Grão de filme, diferente a cada quadro. */
export const Grao: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.16, pointerEvents: 'none' }}>
    <svg width="100%" height="100%">
      <filter id="grao">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grao)" />
    </svg>
  </AbsoluteFill>
);

/** Moldura de câmera: cantos, rótulos, contador de tempo e capítulo. */
export const Hud: React.FC<{ f: number; total: number; claro: boolean; capitulo: number; nome: string; capitulos: number }> = ({ f, total, claro, capitulo, nome, capitulos }) => {
  const cor = claro ? C.tinta : C.branco;
  const fraco = claro ? 'rgba(15,23,41,0.45)' : 'rgba(255,255,255,0.45)';
  const entra = interpolate(f, [4, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const s = Math.floor(f / 30);
  const tc = `00:00:${String(s).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`;
  const canto = (estilo: React.CSSProperties) => <div style={{ position: 'absolute', width: 34, height: 34, borderColor: cor, borderStyle: 'solid', borderWidth: 0, ...estilo }} />;
  const txt: React.CSSProperties = { ...MONO, fontSize: 21, color: cor, letterSpacing: '0.1em' };
  return (
    <AbsoluteFill style={{ opacity: entra, pointerEvents: 'none' }}>
      {canto({ left: 34, top: 34, borderLeftWidth: 3, borderTopWidth: 3 })}
      {canto({ right: 34, top: 34, borderRightWidth: 3, borderTopWidth: 3 })}
      {canto({ left: 34, bottom: 34, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {canto({ right: 34, bottom: 34, borderRightWidth: 3, borderBottomWidth: 3 })}
      <div style={{ position: 'absolute', left: 74, top: 62, ...txt, fontWeight: 700 }}>
        M2 AUTO CENTER
        <div style={{ color: fraco, fontWeight: 400 }}>APP DO CLIENTE</div>
      </div>
      <div style={{ position: 'absolute', right: 74, top: 62, ...txt, fontWeight: 700, textAlign: 'right' }}>
        LANÇAMENTO ’26
        <div style={{ color: fraco, fontWeight: 400 }}>iPHONE · ANDROID</div>
      </div>
      <div style={{ position: 'absolute', left: 74, bottom: 92, ...txt, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 12, height: 12, borderRadius: 6, background: C.azul, opacity: f % 30 < 18 ? 1 : 0.25, boxShadow: `0 0 12px ${C.azul}` }} />
        {tc}
      </div>
      <div style={{ position: 'absolute', right: 74, bottom: 92, ...txt }}>
        {String(capitulo).padStart(2, '0')}/{String(capitulos).padStart(2, '0')}&nbsp;&nbsp;{nome}
      </div>
      <div style={{ position: 'absolute', left: 74, right: 74, bottom: 70, height: 2, background: fraco }}>
        <div style={{ width: `${(f / total) * 100}%`, height: 2, background: C.azul }} />
        {Array.from({ length: 21 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: `${i * 5}%`, top: -6, width: 2, height: i % 5 ? 6 : 12, background: fraco }} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** Corte com glitch: faixas deslocadas por 3 quadros. */
export const Glitch: React.FC<{ f: number; cortes: number[] }> = ({ f, cortes }) => {
  const c = cortes.find((x) => f >= x - 1 && f < x + 2);
  if (c === undefined) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 9 }, (_, i) => {
        const r = random(`g${f}-${i}`);
        return (
          <div key={i} style={{ position: 'absolute', left: (r - 0.5) * 300, top: random(`y${f}-${i}`) * 1920, width: 1080, height: 12 + r * 70, background: i % 3 ? C.azul : C.branco, opacity: 0.55, mixBlendMode: 'screen' }} />
        );
      })}
    </AbsoluteFill>
  );
};
