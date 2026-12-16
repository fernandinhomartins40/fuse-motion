import React from 'react';
import { Anton, Cena, De, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Svg, Tela, W, mola, n, v, vaivem } from './lib';

/** Telinha de um editor de vídeo, usada como "o produto" nas prévias. */
export const App: React.FC<{ f: number; claro?: boolean; s?: React.CSSProperties }> = ({ f, claro, s }) => {
  const bg = claro ? '#fff' : '#101216', p = claro ? '#F0F1EC' : '#1B1E24', t = claro ? K : W;
  return (
    <div style={{ width: 620, height: 1240, borderRadius: 84, background: bg, padding: 34, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 24, flexShrink: 0, ...s }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 10px 6px' }}><Marca w={54} c={claro ? K : L} /><Nome t={42} c={t} /></div>
      <div style={{ flex: 1, borderRadius: 44, background: L, position: 'relative', overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
        <div style={{ position: 'absolute', left: -140, top: 0, width: 900, height: 900, borderRadius: 999, background: '#A4D600', transform: `translate(${Math.sin(f / 14) * 130}px, ${400 + Math.cos(f / 18) * 60}px)` }} />
        <div style={{ position: 'relative', ...Anton, fontSize: 190, textAlign: 'center', color: K, transform: `rotate(-6deg) scale(${1 + Math.sin(f / 9) * 0.04})` }}>SEU<br />VÍDEO</div></div>
      <div style={{ height: 96, borderRadius: 28, background: p, display: 'flex', alignItems: 'center', gap: 7, padding: '0 24px' }}>{n(26).map((i) => <i key={i} style={{ flex: 1, height: 14 + Math.abs(Math.sin(i * 1.3 + f / 6)) * 54, borderRadius: 8, background: i / 26 < (f % 120) / 120 ? (claro ? K : L) : '#8a8f9655' }} />)}</div>
      <div style={{ height: 112, borderRadius: 60, background: claro ? K : L, color: claro ? L : K, display: 'grid', placeItems: 'center', ...Inter, fontSize: 42 }}>Gerar vídeo</div>
    </div>
  );
};

const Showreel: Cena = ({ f }) => {
  const C = [['01', 'TIPOGRAFIA'], ['02', 'FORMA'], ['03', 'PRODUTO'], ['04', 'RITMO'], ['05', 'MARCA']], lim = [0, 28, 55, 85, 115, 999], i = lim.findIndex((x) => x > f) - 1, g = f - lim[i];
  const t = i === 1 || i === 3 ? K : W;
  return (
    <Tela bg={[K, L, '#16181d', W, K][i]}>
      {i === 0 && <Meio><div style={{ ...Anton, fontSize: 470, color: L, transform: `scale(${1.6 - 0.6 * mola(g)})` }}>SEU</div><div style={{ ...Anton, fontSize: 400, color: W, transform: `translateX(${(1 - mola(g, 8)) * 900}px)` }}>VÍDEO</div></Meio>}
      {i === 1 && <Svg>{n(5).map((k) => <circle key={k} cx={540} cy={960} r={(90 + k * 95) * mola(g, k * 2)} fill="none" stroke={K} strokeWidth={46} strokeDasharray={`${400 + k * 200} ${160 + k * 70}`} transform={`rotate(${g * (k % 2 ? 7 : -6) + k * 40} 540 960)`} />)}</Svg>}
      {i === 2 && <Meio><App f={f} s={{ transform: `perspective(2000px) rotateY(${-30 + mola(g) * 44}deg) rotateX(8deg) scale(${0.95 + g * 0.004})`, boxShadow: `0 0 200px ${L}44` }} /></Meio>}
      {i === 3 && <Meio s={{ flexDirection: 'row', gap: 22 }}>{n(9).map((k) => <div key={k} style={{ width: 74, height: 200 + Math.abs(Math.sin(g / 4 + k)) * 900 * mola(g, k), background: k % 3 ? K : '#8FBF00', borderRadius: 40 }} />)}</Meio>}
      {i === 4 && <Fecho g={g} />}
      {[[60, 60, 0], [1020, 60, 90], [1020, 1860, 180], [60, 1860, 270]].map(([x, y, a]) => <svg key={a} width={80} height={80} viewBox="0 0 80 80" style={{ position: 'absolute', left: x - 40, top: y - 40, transform: `rotate(${a}deg)`, overflow: 'visible' }}><path d="M40 100V40H100" fill="none" stroke={t} strokeWidth={5} /></svg>)}
      <div style={{ position: 'absolute', left: 120, right: 120, top: 74, display: 'flex', justifyContent: 'space-between', ...Mono, fontSize: 30, color: t }}><span>{C[i][0]}/05 {C[i][1]}</span><span>● REC 00:0{Math.floor(f / 30)}:{String(f % 30).padStart(2, '0')}</span></div>
      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 84, height: 6, background: `${t}33` }}><div style={{ height: 6, width: `${(f / 180) * 100}%`, background: t }} /></div>
    </Tela>
  );
};

const Aurora: Cena = ({ f }) => {
  const vidro: React.CSSProperties = { background: 'linear-gradient(140deg, #ffffff38, #ffffff0d)', border: '2px solid #ffffff55', borderRadius: 60, backdropFilter: 'blur(40px)', boxShadow: '0 40px 90px #0006, inset 0 2px 0 #fff8' };
  const luzes: [string, number, number, number][] = [[L, 20, 25, 13], ['#00D9A3', 80, 35, 17], ['#2B5BFF', 30, 75, 21], ['#B6FF3B', 80, 85, 15]];
  return (
    <Tela bg="#06120f">
      {luzes.map(([c, x, y, q], i) => <div key={i} style={{ position: 'absolute', left: `${x + Math.sin(f / q + i) * 18}%`, top: `${y + Math.cos(f / q) * 12}%`, width: 1000, height: 1000, margin: -500, borderRadius: '50%', background: `radial-gradient(closest-side, ${c}cc, transparent)` }} />)}
      <De f={f} a={0} b={118}>{(g) => <Meio s={{ gap: 50, opacity: v(g, 108, 117, 1, 0) }}>
        <div style={{ ...vidro, width: 860, padding: '80px 70px', boxSizing: 'border-box', transform: `translateY(${(1 - mola(g, 0, 16)) * 900}px) rotate(${(1 - mola(g, 0, 16)) * 9}deg)` }}><div style={{ ...Inter, fontSize: 230, color: '#fff' }}>Seu<br />vídeo</div></div>
        <div style={{ ...vidro, width: 860, padding: '60px 70px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transform: `translateY(${(1 - mola(g, 46, 16)) * 1200}px)` }}><div style={{ ...Inter, fontSize: 112, color: '#fff' }}>feito por IA</div><div style={{ width: 120, height: 120, borderRadius: 60, background: L, display: 'grid', placeItems: 'center', transform: `scale(${mola(g, 62, 8)})` }}><svg width="64" viewBox="0 0 24 24"><path d="M4 12l6 6L20 6" fill="none" stroke={K} strokeWidth="4" strokeDasharray="30" strokeDashoffset={v(g, 66, 80, 30, 0)} /></svg></div></div></Meio>}</De>
      <De f={f} a={115}>{(g) => <Meio><div style={{ ...vidro, position: 'relative', width: 940, height: 900, transform: `scale(${mola(g, 0, 14)})` }}><Fecho g={g - 4} c="#fff" w={270} s={{ transform: 'scale(.95)' }} /></div></Meio>}</De>
    </Tela>
  );
};

const Bento: Cena = ({ f }) => {
  const B: [number, number, number, number, string][] = [[0, 0, 2, 2, L], [2, 0, 1, 1, '#1b1e24'], [2, 1, 1, 1, W], [0, 2, 1, 2, '#1b1e24'], [1, 2, 2, 1, '#2A2E36'], [1, 3, 2, 1, L]];
  const u = 310, sp = 24;
  return (
    <Tela bg={K}><div style={{ position: 'absolute', left: 51, top: 305 }}>
      {B.map(([x, y, w, h, c], i) => { const e = mola(f, i * 4, 13), troca = v(f, 55 + i * 3, 70 + i * 3, 0, 1, vaivem), fora = v(f, 108 + (5 - i) * 2, 124 + (5 - i) * 2); const t = c === L || c === W ? K : W;
        return <div key={i} style={{ position: 'absolute', left: x * (u + sp), top: y * (u + sp), width: w * u + (w - 1) * sp, height: h * u + (h - 1) * sp, borderRadius: 52, background: c, overflow: 'hidden', transform: `scale(${e * (1 - fora)}) translateY(${(1 - e) * 300}px)` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '200%', transform: `translateY(${-troca * 50}%)` }}>
            {[0, 1].map((k) => <div key={k} style={{ height: '50%', display: 'grid', placeItems: 'center', color: t, ...Inter, fontSize: 90 }}>
              {i === 0 ? <div style={{ ...Anton, fontSize: 270, textAlign: 'center' }}>{k ? <>FEITO<br />POR IA</> : <>SEU<br />VÍDEO</>}</div>
                : i === 1 ? <Marca w={170} s={{ transform: `rotate(${f * 2}deg)` }} /> : i === 2 ? <div>{k ? 'MP4' : '9:16'}</div>
                : i === 3 ? <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 480 }}>{n(5).map((q) => <i key={q} style={{ width: 32, height: 100 + Math.abs(Math.sin(f / 8 + q)) * 380, background: q === 2 ? L : W, borderRadius: 20 }} />)}</div>
                : i === 4 ? <div style={{ fontSize: 100 }}>{k ? 'sem editor' : 'com a sua voz'}</div> : <div style={{ fontSize: 96 }}>{k ? 'com seu logo' : 'sua marca'}</div>}</div>)}</div></div>; })}</div>
      <De f={f} a={122}>{(g) => <Fecho g={g} />}</De></Tela>
  );
};

const Morph: Cena = ({ f }) => {
  // Uma forma só: ponto, barra de busca, cartão, botão e fundo.
  const K2 = [[0, 70, 70, 35], [14, 900, 170, 85], [50, 900, 170, 85], [64, 820, 1060, 80], [94, 820, 1060, 80], [106, 260, 260, 130], [116, 260, 260, 130], [132, 2600, 2600, 1300], [999, 2600, 2600, 1300]];
  const i = K2.findIndex((x) => x[0] > f) - 1, q = (j: number) => v(f, K2[i][0], K2[i + 1][0], K2[i][j], K2[i + 1][j], vaivem);
  const txt = 'seu vídeo, feito por IA';
  return (
    <Tela bg="#ECEEE6"><Meio><div style={{ width: q(1), height: q(2), borderRadius: q(3), background: f < 54 ? '#fff' : L, boxShadow: '0 40px 90px #0002', flexShrink: 0, overflow: 'hidden', position: 'relative', display: 'grid', placeItems: 'center' }}>
      {f < 12 && <div style={{ position: 'absolute', inset: 0, background: K }} />}
      {f >= 12 && f < 58 && <div style={{ ...Inter, fontWeight: 600, fontSize: 64, color: K, width: 780, opacity: v(f, 50, 55, 1, 0) }}>{txt.slice(0, Math.floor(v(f, 14, 44, 0, txt.length, (x) => x)))}<span style={{ color: '#8FBF00', opacity: f % 14 < 8 ? 1 : 0 }}>|</span></div>}
      {f >= 60 && f < 102 && <div style={{ opacity: v(f, 62, 70) * v(f, 95, 100, 1, 0), textAlign: 'center' }}><div style={{ position: 'absolute', left: '50%', top: '50%', width: 900, height: 900, margin: -450, borderRadius: 999, background: '#B2EB00', transform: `scale(${v(f, 62, 100, 0.2, 1)})` }} /><div style={{ position: 'relative', ...Anton, fontSize: 270, color: K, transform: `scale(${mola(f, 66)})` }}>FEITO<br />POR IA</div></div>}
      {f >= 104 && f < 122 && <svg width={110} viewBox="0 0 24 24" style={{ transform: `scale(${mola(f, 104, 8)})` }}><path d="M6 3l15 9L6 21z" fill={K} /></svg>}</div></Meio>
      <De f={f} a={122}>{(g) => <Fecho g={g} c={K} c2={K} />}</De></Tela>
  );
};

const Cursor: React.FC<{ x: number; y: number; c?: number }> = ({ x, y, c = 0 }) => <svg width={110} height={130} viewBox="0 0 22 26" style={{ position: 'absolute', left: x, top: y, transform: `scale(${1 - c * 0.2})`, filter: 'drop-shadow(0 12px 14px #0007)' }}><path d="M2 2l17 10-8 2-4 8z" fill={K} stroke="#fff" strokeWidth={2} strokeLinejoin="round" /></svg>;
const CursorUi: Cena = ({ f }) => {
  const cl = v(f, 46, 49) * v(f, 49, 54, 1, 0), x = v(f, 6, 44, 980, 600, vaivem), y = v(f, 6, 44, 1800, 1580, vaivem), z = v(f, 10, 45, 1, 1.18, vaivem) - v(f, 55, 72, 0, 0.18, vaivem);
  return (
    <Tela bg="linear-gradient(160deg, #39404b, #0b0c0f)"><div style={{ position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 80%' }}>
      <Meio><App f={f < 55 ? 0 : f} s={{ width: 780, height: 1480, boxShadow: '0 60px 160px #000', transform: `scale(${mola(f, 0, 16)})` }} /></Meio>
      {f > 48 && f < 74 && <div style={{ position: 'absolute', left: 560, top: 1590, width: 10, height: 10, borderRadius: 999, boxShadow: `0 0 0 ${v(f, 48, 72, 0, 420)}px rgba(255,255,255,${v(f, 48, 72, 0.6, 0)})` }} />}
      {f > 54 && f < 118 && <div style={{ position: 'absolute', left: 184, right: 184, top: 1535, height: 118, borderRadius: 60, background: K, border: `4px solid ${L}`, boxSizing: 'border-box', overflow: 'hidden', display: 'grid', placeItems: 'center' }}><div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${v(f, 58, 100, 0, 100, vaivem)}%`, background: '#5d7800' }} /><span style={{ position: 'relative', ...Inter, fontSize: 48, color: W }}>{f < 100 ? `Feito por IA ${Math.floor(v(f, 58, 100, 0, 100, vaivem))}%` : 'Vídeo pronto'}</span></div>}
      {f < 118 && <Cursor x={x + v(f, 60, 85, 0, 300, vaivem)} y={y + v(f, 60, 85, 0, 150, vaivem)} c={cl} />}</div>
      <De f={f} a={115}>{(g) => <Tela bg={L} s={{ clipPath: `circle(${v(g, 0, 18, 0, 120)}% at 50% 80%)` }}><Fecho g={g - 4} c={K} c2={K} /></Tela>}</De></Tela>
  );
};

const Keynote: Cena = ({ f }) => (
  <Tela bg="#F5F5F3">
    {([['Seu vídeo.', 0, 40], ['Feito por IA.', 40, 78]] as const).map(([t, a, b]) => <De key={t} f={f} a={a} b={b}>{(g) => <Meio><div style={{ ...Inter, fontWeight: 700, fontSize: t.length > 10 ? 158 : 190, background: `linear-gradient(100deg, ${K} ${v(g, 0, 34, 0, 60)}%, #8FBF00 ${v(g, 0, 34, 20, 80)}%, ${K} ${v(g, 0, 34, 40, 100)}%)`, WebkitBackgroundClip: 'text', color: 'transparent', padding: 20, opacity: v(g, 0, 10) * v(g, b - a - 8, b - a, 1, 0), filter: `blur(${v(g, 0, 12, 22, 0) + v(g, b - a - 8, b - a, 0, 22)}px)`, transform: `scale(${v(g, 0, 40, 0.94, 1.03, (x) => x)})` }}>{t}</div></Meio>}</De>)}
    <De f={f} a={78} b={128}>{(g) => <Meio><App f={f} claro s={{ border: '12px solid #17181b', boxShadow: '0 90px 120px -20px #0004', transform: `perspective(2400px) translateY(${(1 - mola(g, 0, 18)) * 1300 - v(g, 36, 50, 0, 1900, (x) => x * x)}px) rotateX(${(1 - mola(g, 0, 18)) * 40}deg) rotateY(${v(g, 0, 50, -16, 10, (x) => x)}deg)` }} /></Meio>}</De>
    <De f={f} a={124}>{(g) => <Fecho g={g} c={K} c2={K} />}</De>
  </Tela>
);

const Painel: Cena = ({ f }) => {
  const num = Math.floor(v(f, 4, 70, 0, 12480)), p = n(9).map((i) => [90 + i * 112, 1150 - [60, 130, 110, 220, 190, 330, 300, 430, 520][i]]);
  const d = 'M' + p.map((q) => q.join(' ')).join('L');
  return (
    <Tela bg="#0D0F12"><div style={{ opacity: v(f, 110, 118, 1, 0), transform: `scale(${1 + v(f, 95, 118, 0, 0.5, (x) => x * x)})`, position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: 80, top: 190, ...Inter, fontWeight: 600, letterSpacing: '-.02em', fontSize: 64, color: '#a7adb6' }}>{f < 55 ? 'Views do seu vídeo' : 'Feito por IA'}</div>
      <div style={{ position: 'absolute', left: 74, top: 290, ...Inter, fontSize: 250, color: W, fontVariantNumeric: 'tabular-nums' }}>{num.toLocaleString('pt-BR')}</div>
      <Svg>{n(5).map((i) => <line key={i} x1={80} x2={1000} y1={620 + i * 132} y2={620 + i * 132} stroke="#ffffff14" strokeWidth={3} />)}
        <defs><linearGradient id="pg" x2="0" y2="1"><stop stopColor={L} stopOpacity=".5" /><stop offset="1" stopColor={L} stopOpacity="0" /></linearGradient><clipPath id="pc"><rect width={v(f, 4, 60, 80, 1040, vaivem)} height={1920} /></clipPath></defs>
        <g clipPath="url(#pc)"><path d={`${d}L986 1150L90 1150Z`} fill="url(#pg)" /><path d={d} fill="none" stroke={L} strokeWidth={14} strokeLinejoin="round" />{p.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={18} fill="#0D0F12" stroke={L} strokeWidth={9} />)}</g>
        {n(3).map((i) => <g key={i} transform={`translate(${220 + i * 320} 1480)`}><circle r={118} fill="none" stroke="#ffffff16" strokeWidth={30} /><circle r={118} fill="none" stroke={i === 1 ? W : L} strokeWidth={30} strokeLinecap="round" strokeDasharray={`${v(f, 20 + i * 8, 70 + i * 8, 0, [0.92, 0.74, 0.86][i]) * 741} 800`} transform="rotate(-90)" /><text textAnchor="middle" y={22} fill={W} fontFamily="Inter" fontWeight={800} fontSize={62}>{Math.floor(v(f, 20 + i * 8, 70 + i * 8, 0, [92, 74, 86][i]))}%</text></g>)}</Svg></div>
      <De f={f} a={115}>{(g) => <Fecho g={g} />}</De></Tela>
  );
};

const Holofote: Cena = ({ f }) => {
  const x = 50 + Math.sin(f / 16) * 34, y = 46 + Math.cos(f / 21) * 14, R = f < 110 ? 46 : v(f, 110, 135, 46, 150);
  return (
    <Tela bg="#030303"><Tela bg="#1d2026" s={{ WebkitMaskImage: `radial-gradient(circle at ${x}% ${y}%, #000 ${R * 0.35}%, transparent ${R}%)` }}>
      <Tela bg="repeating-linear-gradient(90deg, #ffffff0a 0 2px, transparent 2px 90px), repeating-linear-gradient(0deg, #ffffff0a 0 2px, transparent 2px 90px)" />
      {f < 55 ? <Meio><div style={{ ...Inter, fontWeight: 900, fontSize: 330, color: W, textAlign: 'center', lineHeight: 0.95 }}>seu<br />vídeo</div></Meio> : f < 115 ? <Meio><App f={f} s={{ border: '4px solid #3c4149', transform: `perspective(2000px) rotateY(${Math.sin(f / 16) * -18}deg)` }} /></Meio> : <Fecho g={f - 115} />}</Tela>
      <Tela s={{ background: `radial-gradient(circle at ${x}% ${y}%, ${L}30, transparent ${R * 0.8}%)`, mixBlendMode: 'screen' }} />
      {f > 55 && f < 115 && <Meio s={{ justifyContent: 'flex-end', paddingBottom: 130 }}><div style={{ ...Inter, fontSize: 110, color: L, opacity: v(f, 62, 76) }}>feito por IA</div></Meio>}<Grao f={f} /></Tela>
  );
};

const Avisos: Cena = ({ f }) => {
  const A = [['Seu vídeo', 'está na fila', 0], ['Roteiro', 'escrito pela IA', 16], ['Voz', 'gravada em português', 32], ['Cenas', 'animadas por IA', 48], ['Render', 'seu vídeo ficou pronto', 66]] as const;
  return (
    <Tela bg="linear-gradient(170deg, #cfe88a, #f3f6e8 45%, #b9d7ff)">
      <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', ...Inter, fontWeight: 700, fontSize: 250, color: '#10120c', opacity: v(f, 105, 115, 1, 0) }}>9:4{Math.min(9, Math.floor(f / 18))}</div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 1480 }}>{A.map(([t, s, a], i) => { const e = mola(f, a, 15), sobe = A.slice(i + 1).reduce((q, b) => q + mola(f, b[2], 15), 0), fora = v(f, 104 + i * 2, 118 + i * 2, 0, 1, (x) => x * x);
        return <div key={t} style={{ position: 'absolute', left: 0, right: 0, height: 210, borderRadius: 56, background: '#ffffffe6', boxShadow: '0 30px 60px #2a3a0022', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', transform: `translate(${fora * 1300}px, ${(1 - e) * 600 - sobe * 236}px) scale(${0.8 + e * 0.2})`, opacity: e }}>
          <div style={{ width: 130, height: 130, borderRadius: 36, background: K, display: 'grid', placeItems: 'center' }}><Marca w={84} /></div><div><div style={{ ...Inter, fontSize: 66, color: K }}>{t}</div><div style={{ ...Inter, fontWeight: 500, letterSpacing: '-.02em', fontSize: 52, color: '#4d5245', marginTop: 14 }}>{s}</div></div></div>; })}</div>
      <De f={f} a={118}>{(g) => <Fecho g={g} c={K} c2={K} />}</De></Tela>
  );
};

const Wireframe: Cena = ({ f }) => {
  const p = v(f, 46, 90, -5, 105, vaivem), z = v(f, 108, 120);
  const fio: React.CSSProperties = { border: '4px dashed #5c86ff', borderRadius: 30, boxSizing: 'border-box' };
  return (
    <Tela bg="#F3F5FA"><Tela bg="radial-gradient(#b9c4df 3px, transparent 4px) 0 0 / 60px 60px" /><div style={{ position: 'absolute', inset: 0, opacity: 1 - z, transform: `scale(${1 + z * 0.3})` }}>
      <div style={{ position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', ...Inter, fontSize: 130, color: K }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div>
      <Meio s={{ paddingTop: 160 }}><div style={{ position: 'relative', width: 620, height: 1240 }}>
        <div style={{ position: 'absolute', inset: 0, ...fio, borderRadius: 84, borderStyle: 'solid', clipPath: `inset(0 0 ${v(f, 0, 20, 100, 0)}% 0)` }} />
        {[[34, 50, 300, 60], [34, 150, 552, 760], [34, 940, 552, 90], [34, 1060, 552, 110]].map(([x, y, w, h], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...fio, transform: `scale(${mola(f, 8 + i * 5)})` }}><svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ opacity: 0.5 }}><path d="M0 0L100 100M100 0L0 100" stroke="#5c86ff" strokeWidth={4} vectorEffect="non-scaling-stroke" /></svg></div>)}
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(-5% ${100 - p}% -5% -5%)` }}><App f={f} s={{ boxShadow: '0 50px 100px #2233' }} /></div>
        {p > 0 && p < 100 && <div style={{ position: 'absolute', left: `${p}%`, top: -60, bottom: -60, width: 8, background: L, boxShadow: `0 0 50px 14px ${L}` }} />}</div></Meio></div>
      <De f={f} a={115}>{(g) => <Tela bg={K} s={{ opacity: v(g, 0, 8) }}><Fecho g={g} /></Tela>}</De></Tela>
  );
};

const Conversa: Cena = ({ f }) => {
  const M: [string, number, boolean][] = [['quero um vídeo da loja', 0, true], ['qual estilo?', 20, false], ['o mais bonito', 40, true], ['feito por IA, olha só', 56, false]];
  return (
    <Tela bg="#101214"><div style={{ position: 'absolute', left: 50, right: 50, top: 190, display: 'flex', flexDirection: 'column', gap: 34, opacity: v(f, 108, 117, 1, 0), transform: `translateY(${-v(f, 72, 88, 0, 300, vaivem)}px)` }}>
      {M.map(([t, a, eu]) => f >= a && <div key={t} style={{ alignSelf: eu ? 'flex-end' : 'flex-start', background: eu ? L : '#2b3038', color: eu ? K : W, borderRadius: 60, [eu ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 12, padding: '46px 54px', ...Inter, fontWeight: 600, letterSpacing: '-.03em', fontSize: 72, transform: `scale(${mola(f, a, 11, 180)})`, transformOrigin: eu ? '100% 100%' : '0 100%' }}>{!eu && f < a + 9 ? <span style={{ letterSpacing: 12 }}>{'•'.repeat(1 + (Math.floor(f / 3) % 3))}</span> : t}</div>)}
      {f >= 72 && <div style={{ alignSelf: 'flex-start', width: 640, height: 900, borderRadius: 60, background: L, overflow: 'hidden', display: 'grid', placeItems: 'center', position: 'relative', transform: `scale(${mola(f, 72, 13)})`, transformOrigin: '0 0' }}><div style={{ position: 'absolute', width: 900, height: 900, borderRadius: 999, background: '#9CCB00', transform: `translate(${Math.sin(f / 8) * 150}px,300px)` }} /><div style={{ position: 'relative', ...Anton, fontSize: 230, color: K, textAlign: 'center', transform: `rotate(-6deg) scale(${1 + Math.sin(f / 5) * 0.05})` }}>SUA<br />LOJA</div></div>}</div>
      <De f={f} a={115}>{(g) => <Fecho g={g} />}</De></Tela>
  );
};

const LinhaTempo: Cena = ({ f }) => {
  const cam = v(f, 0, 112, 0, 2700, vaivem), E = [['IDEIA', 'você escreve'], ['ROTEIRO', 'a IA organiza'], ['VOZ', 'a IA grava'], ['MOTION', 'a IA anima']];
  return (
    <Tela bg={W}><div style={{ position: 'absolute', inset: 0, transform: `translateX(${-cam}px)`, opacity: v(f, 108, 116, 1, 0) }}>
      <div style={{ position: 'absolute', left: 0, top: 955, width: 540 + cam, height: 12, background: K }} />
      {E.map(([t, s], i) => { const x = 540 + i * 900, e = i ? v(cam, x - 1060, x - 740) : mola(f, 0); return <div key={t}>
        <div style={{ position: 'absolute', left: x - 46, top: 915, width: 92, height: 92, borderRadius: 99, background: L, border: `12px solid ${K}`, boxSizing: 'border-box', transform: `scale(${e})` }} />
        <div style={{ position: 'absolute', left: x - 450, width: 900, textAlign: 'center', top: i % 2 ? 1070 : 580, ...Anton, fontSize: 290, color: K, transform: `translateY(${(1 - e) * (i % 2 ? -200 : 200)}px)`, opacity: e }}>{t}</div>
        <div style={{ position: 'absolute', left: x - 400, width: 800, textAlign: 'center', top: i % 2 ? 760 : 1090, ...Inter, fontWeight: 600, fontSize: 84, color: '#50554a', opacity: e }}>{s}</div></div>; })}</div>
      <De f={f} a={114}>{(g) => <Tela bg={L} s={{ clipPath: `circle(${v(g, 0, 18, 2, 120)}% at 50% 50%)` }}><Fecho g={g - 4} c={K} c2={K} /></Tela>}</De></Tela>
  );
};

export default { 'showreel-moldura': Showreel, 'aurora-vidro': Aurora, bento: Bento, 'morph-interface': Morph, 'cursor-demonstracao': CursorUi, 'keynote-minimalista': Keynote, 'painel-de-dados': Painel, holofote: Holofote, notificacoes: Avisos, 'do-rascunho-ao-final': Wireframe, conversa: Conversa, 'linha-do-tempo': LinhaTempo } as Record<string, Cena>;
