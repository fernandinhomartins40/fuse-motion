// Estilos grátis, segunda leva: abstrato, retrô, ilustração e 3D.
import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Anton, Cena, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Site, Svg, Tela, Tremor, W, mola, n, passo, pontosDaMarca, r, v, vaivem } from './lib';

type S = React.CSSProperties;
const { sin, cos, abs, floor, min, max, PI } = Math;
const par = (f: number) => (f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']);
const loc = (f: number) => (f < 55 ? f : f - 55);
/** Duas linhas grandes que entram escalonadas. */
const Fala: React.FC<{ f: number; c?: string; t?: number; s?: S; caixa?: S }> = ({ f, c = W, t = 400, s, caixa }) => f >= 115 ? null : <Meio s={caixa}>{par(f).map((x, i) => { const e = mola(loc(f), i * 5, 13); return <div key={x} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? t : t * 0.86, color: c, opacity: min(1, e * 2), transform: `translateY(${(1 - e) * 160}px)`, ...s }}>{x}</div>; })}</Meio>;

const RelevoSonoro: Cena = ({ f }) => {
  const linhas = n(34), onda = (j: number, x: number) => { const env = Math.exp(-(((x - 540) / 210) ** 2)); return env * (abs(sin(x / 37 + j * 1.7 + f / 11)) * 90 + abs(sin(x / 19 + j * 3.1 - f / 8)) * 70 + r(j) * 60) * (0.75 + 0.35 * abs(sin(f / 6 + j / 4))); };
  return (
    <Tela bg={K}>
      <Svg s={{ opacity: v(f, 108, 122, 1, 0.16) }}>{linhas.map((j) => { const y = 480 + j * 32, a = v(f, j * 0.8, j * 0.8 + 16) * v(f, 106, 120, 1, 0); return <path key={j} d={`M90 ${y}${n(61).map((i) => `L${90 + i * 15} ${y - onda(j, 90 + i * 15) * a}`).join('')}`} fill={K} stroke={f >= 55 && j % 6 === floor(f / 5) % 6 ? L : W} strokeWidth={4.5} strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(f, j * 0.5, j * 0.5 + 18, 0, 1, vaivem)} />; })}</Svg>
      {f < 115 && <><div style={{ position: 'absolute', left: 90, top: 120, ...Inter, fontWeight: 500, fontSize: 130, color: W, letterSpacing: '-.05em', opacity: v(loc(f), 2, 14) }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div><div style={{ position: 'absolute', left: 90, right: 90, bottom: 170, display: 'flex', justifyContent: 'space-between', ...Mono, fontSize: 34, color: '#9a9ea5' }}><span>FREQUÊNCIA {(80 + sin(f / 9) * 12).toFixed(1)}</span><span>FAIXA 0{f < 55 ? 1 : 2}</span></div></>}
      {f >= 112 && <Fecho g={f - 112} />}
    </Tela>
  );
};

const Vitral: Cena = ({ f }) => {
  const pts = n(64).map((i) => [(i % 8) * 170 - 60 + r(i, -62, 62), floor(i / 8) * 270 + 10 + r(i + 99, -90, 90)] as const), pal = ['#c81d4a', '#f28f1c', '#1c5fb8', '#0f8f6e', '#7a2fa8', L, '#f7d046', '#1ba7c4'];
  const luz = [540 + sin(f / 22) * 380, 760 + cos(f / 28) * 420];
  // Células de Voronoi: corta o retângulo pela mediatriz de cada vizinho.
  const celulas = React.useMemo(() => pts.map(([x, y], i) => { let p: [number, number][] = [[-200, -200], [1280, -200], [1280, 2150], [-200, 2150]]; pts.forEach(([a, b], j) => { if (j === i) return; const mx = (x + a) / 2, my = (y + b) / 2, dx = a - x, dy = b - y, lado = (q: [number, number]) => (q[0] - mx) * dx + (q[1] - my) * dy, o: [number, number][] = []; p.forEach((q, k) => { const u = p[(k + 1) % p.length], s1 = lado(q), s2 = lado(u); if (s1 <= 0) o.push(q); if (s1 * s2 < 0) { const t = s1 / (s1 - s2); o.push([q[0] + (u[0] - q[0]) * t, q[1] + (u[1] - q[1]) * t]); } }); p = o; }); return p.map((q) => q.map((z) => z.toFixed(1)).join(' ')).join('L'); }), []);
  return (
    <Tela bg="#0b0a10">
      <Svg>{celulas.map((d, i) => { const [x, y] = pts[i], dist = Math.hypot(x - luz[0], y - luz[1]), e = v(f, dist / 90, dist / 90 + 14), k = max(0.18, 1.15 - dist / 900); return <path key={i} d={`M${d}Z`} fill={pal[(i * 5 + (f >= 55 ? 3 : 0)) % 8]} fillOpacity={k * e} stroke="#0b0a10" strokeWidth={18} strokeLinejoin="round" />; })}
        <radialGradient id="sol" gradientUnits="userSpaceOnUse" cx={luz[0]} cy={luz[1]} r="620"><stop stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient><rect width="1080" height="1920" fill="url(#sol)" style={{ mixBlendMode: 'overlay' }} /></Svg>
      <Fala f={f} t={430} s={{ WebkitTextStroke: '26px #0b0a10', paintOrder: 'stroke fill' }} />
      {f >= 115 && <><Tela bg="#0b0a10e0" s={{ opacity: v(f, 115, 126) }} /><Fecho g={f - 115} c="#f7d046" /></>}
      <Grao f={0} o={0.2} />
    </Tela>
  );
};

const CampoDeSetas: Cena = ({ f }) => {
  const g = loc(f), alvo = [540 + cos(f / 13) * 330, 900 + sin(f / 9) * 560];
  return (
    <Tela bg={f < 115 ? '#F4F3EE' : K}>
      <Svg>{n(12 * 21).map((i) => { const x = 45 + (i % 12) * 90, y = 60 + floor(i / 12) * 90, d = Math.hypot(alvo[0] - x, alvo[1] - y), a = f < 115 ? (Math.atan2(alvo[1] - y, alvo[0] - x) * 180) / PI : v(f, 115, 135, 0, -45), p = max(0, 1 - d / 420), some = v(f, 116 + d / 90, 126 + d / 90, 1, 0.25); return <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${(0.7 + p * 0.9) * v(f, d / 120, d / 120 + 10) * (f >= 115 ? some : 1)})`}><path d="M-26 0H20M4 -17L24 0L4 17" fill="none" stroke={f >= 115 ? '#2b2f26' : p > 0.35 ? '#FF4B2B' : K} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" /></g>; })}
        {f < 115 && <circle cx={alvo[0]} cy={alvo[1]} r={46 + sin(f / 3) * 6} fill={L} stroke={K} strokeWidth={10} />}</Svg>
      {f < 115 ? <Meio s={{ gap: 14 }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.1, fontSize: f < 55 ? 330 : 280, background: K, color: i ? L : W, padding: '4px 44px', clipPath: `inset(0 ${v(g, i * 5, 16 + i * 5, 100, 0, vaivem)}% 0 0)` }}>{t}</div>)}</Meio> : <Fecho g={f - 118} />}
    </Tela>
  );
};

const FitasFluidas: Cena = ({ f }) => {
  const cores = ['#FF3D6E', '#FF7A3D', '#FFC23D', L, '#23D3A7', '#2E8BFF', '#7A4BFF'], fim = v(f, 108, 126, 0, 1, vaivem);
  return (
    <Tela bg="#fff6ec">
      <Svg>{cores.map((c, i) => { const d = `M-200 ${420 + i * 150}${n(8).map((k) => { const x = k * 200 - 100, a = 210 * sin(k * 1.1 + f / 15 + i * 0.16); return `S${x + 40} ${420 + i * 150 + a} ${x + 100} ${420 + i * 150 + a * 0.6}`; }).join('')}`; return <g key={c} transform={`translate(${fim * (i % 2 ? 1500 : -1500)} 0)`}><path d={d} fill="none" stroke="#5a1f0a" strokeOpacity=".16" strokeWidth={156} transform="translate(0 34)" pathLength={1} strokeDasharray="1.02" strokeDashoffset={v(f, i * 2, 26 + i * 2, 1.02, 0, vaivem)} style={{ filter: 'blur(16px)' }} /><path d={d} fill="none" stroke={c} strokeWidth={156} pathLength={1} strokeDasharray="1.02" strokeDashoffset={v(f, i * 2, 26 + i * 2, 1.02, 0, vaivem)} /><path d={d} fill="none" stroke="#fff" strokeOpacity=".32" strokeWidth={14} transform="translate(0 -46)" pathLength={1} strokeDasharray="1.02" strokeDashoffset={v(f, i * 2, 26 + i * 2, 1.02, 0, vaivem)} /></g>; })}</Svg>
      <Fala f={f} t={440} c="#fff" s={{ textShadow: '0 14px 40px #5a1f0a88' }} />
      {f >= 115 && <Fecho g={f - 116} c="#FF3D6E" c2="#2a1208" />}
    </Tela>
  );
};

const Orbitas: Cena = ({ f }) => {
  const an = [210, 330, 460, 600, 760], cores = [L, '#FF6B4A', '#6C7BFF', '#FFD166', '#fff'], zoom = f < 115 ? 1 + v(f, 50, 60, 0, 0.12, vaivem) : v(f, 115, 130, 1.12, 1.9, vaivem);
  return (
    <Tela bg="radial-gradient(circle at 50% 50%, #1c1840, #07060f 75%)">
      {n(90).map((i) => <i key={i} style={{ position: 'absolute', left: r(i) * 1080, top: r(i + 200) * 1920, width: r(i + 5, 2, 6), height: r(i + 5, 2, 6), borderRadius: 5, background: '#fff', opacity: 0.2 + 0.6 * abs(sin(f / 14 + i)) }} />)}
      <Svg s={{ transform: `rotate(-18deg) scale(${zoom}, ${zoom * 0.92})` }}>{an.map((R, i) => { const e = v(f, i * 4, 22 + i * 4, 0, 1, vaivem), a = f / (9 + i * 5) + i * 1.9, ap = v(f, 116, 130, 1, 0.25); return <g key={R} opacity={ap}><circle cx={540} cy={960} r={R} fill="none" stroke="#ffffff40" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - e} />{n(9).map((k) => <circle key={k} cx={540 + cos(a - k * 0.055) * R} cy={960 + sin(a - k * 0.055) * R} r={(24 + i * 7) * (1 - k / 10) * e} fill={cores[i]} opacity={k ? 0.22 : 1} />)}{i % 2 === 1 && <circle cx={540 + cos(a + PI) * R} cy={960 + sin(a + PI) * R} r={14 * e} fill={cores[i - 1]} />}</g>; })}</Svg>
      {f < 115 && <Meio>{par(f).map((t, i) => <div key={t} style={{ ...Inter, fontSize: f < 55 ? 190 : 170, lineHeight: 1.02, color: '#fff', textTransform: f < 55 ? 'lowercase' : 'none', opacity: v(loc(f), i * 5, 14 + i * 5), filter: `blur(${v(loc(f), i * 5, 14 + i * 5, 24, 0)}px)`, textShadow: '0 0 50px #07060f, 0 0 20px #07060f' }}>{f < 55 ? t : ['feito', 'por IA'][i]}</div>)}</Meio>}
      {f >= 118 && <Fecho g={f - 118} />}
    </Tela>
  );
};

const Janelas95: Cena = ({ f }) => {
  const q = passo(f, 2), rel: S = { borderStyle: 'solid', borderWidth: 5, borderColor: '#fff #404040 #404040 #fff', background: '#c3c3c3' };
  const Janela: React.FC<{ x: number; y: number; w: number; h: number; a: number; t: string; children?: React.ReactNode }> = ({ x, y, w, h, a, t, children }) => q < a ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...rel, boxShadow: '10px 10px 0 #0005', padding: 8, boxSizing: 'border-box' }}><div style={{ height: 62, background: 'linear-gradient(90deg, #000080, #1084d0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', ...Mono, fontWeight: 800, fontSize: 32, color: '#fff' }}><span>{t}</span><span style={{ ...rel, borderWidth: 3, color: K, width: 42, height: 40, lineHeight: '34px', textAlign: 'center' }}>×</span></div>{children}</div>;
  return (
    <Tela bg="#008080">
      {n(5).map((i) => <div key={i} style={{ position: 'absolute', left: 50, top: 90 + i * 210, width: 170, textAlign: 'center', ...Mono, fontSize: 26, color: '#fff' }}><div style={{ width: 90, height: 80, margin: '0 auto 12px', background: ['#ffe27a', '#fff', L, '#9ad0ff', '#c3c3c3'][i], border: `5px solid ${K}`, boxShadow: `8px 8px 0 #0004` }} />{['Ideias', 'Roteiro', 'Vídeo.exe', 'Fotos', 'Lixeira'][i]}</div>)}
      {f < 115 && n(9).map((i) => <Janela key={i} x={250 + i * 22} y={150 + i * 36} w={620} h={330} a={56 + i * 2} t="IA.exe" />)}
      {f < 118 && <><Janela x={90} y={520} w={860} h={760} a={2} t="Seu vídeo.exe"><div style={{ background: K, height: 520, margin: 8, display: 'grid', placeItems: 'center', ...Anton, fontSize: 245, lineHeight: 1.02, color: L, textAlign: 'center' }}>{q > 10 ? <span>SEU<br />VÍDEO</span> : ''}</div><div style={{ display: 'flex', gap: 14, padding: 10 }}>{['▶', '■', '●'].map((t) => <div key={t} style={{ ...rel, width: 110, height: 76, display: 'grid', placeItems: 'center', fontSize: 34 }}>{t}</div>)}<div style={{ flex: 1, height: 76, border: '5px solid', borderColor: '#404040 #fff #fff #404040', padding: 6, boxSizing: 'border-box' }}><div style={{ width: `${floor(v(q, 10, 52, 0, 12, (x) => x)) * 8.3}%`, height: '100%', background: 'repeating-linear-gradient(90deg, #000080 0 30px, transparent 30px 36px)' }} /></div></div></Janela>
        <Janela x={150} y={760} w={850} h={560} a={76} t="Mensagem"><div style={{ display: 'flex', alignItems: 'center', gap: 40, padding: '56px 40px 30px' }}><div style={{ width: 150, height: 150, flexShrink: 0, borderRadius: 90, background: '#000080', color: '#fff', display: 'grid', placeItems: 'center', ...Inter, fontSize: 110 }}>i</div><div style={{ ...Inter, fontSize: 108, color: K }}>Feito<br />por IA.</div></div><div style={{ ...rel, width: 260, margin: '14px auto', padding: 18, textAlign: 'center', ...Mono, fontWeight: 800, fontSize: 40, outline: q > 98 ? '3px dotted #000' : 'none', borderColor: q > 102 ? '#404040 #fff #fff #404040' : rel.borderColor }}>OK</div></Janela>
        <svg width="70" viewBox="0 0 12 19" style={{ position: 'absolute', left: v(q, 78, 98, 980, 600), top: v(q, 78, 98, 1650, 1240), zIndex: 5 }}><path d="M0 0V16L4 12.5L6.5 18.5L9 17.4L6.5 11.6H12Z" fill="#fff" stroke="#000" /></svg></>}
      {f >= 116 && <Janela x={70} y={420} w={940} h={1040} a={116} t="Fusemotion"><div style={{ position: 'relative', height: 930, background: '#fff', margin: 6 }}><Fecho g={passo(f, 2) - 118} c="#000080" c2={K} w={290} s={{ transform: 'scale(.9)' }} /></div></Janela>}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, ...rel, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', boxSizing: 'border-box' }}><div style={{ ...rel, padding: '10px 26px', display: 'flex', gap: 16, alignItems: 'center', ...Inter, fontSize: 36 }}><Marca w={46} c="#000080" />Iniciar</div><div style={{ ...Mono, fontSize: 34 }}>09:{42 + floor(f / 90)}</div></div>
    </Tela>
  );
};

const Fliperama: Cena = ({ f }) => {
  const q = passo(f, 3), pts = React.useMemo(() => pontosDaMarca(13, 9), []), cores = ['#ff3b6b', '#ffd23f', '#3bf0ff', L];
  const inv = ['00100100', '00011000', '01111110', '11011011', '11111111', '10100101'], nave = 540 + sin(q / 10) * 300, tiros = n(6).map((i) => (q * 26 + i * 260) % 1560);
  return (
    <Tela bg="#07040f">
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(#fff 2px, transparent 3px)', backgroundSize: '130px 190px', backgroundPosition: `0 ${f * 8}px`, opacity: 0.5 }} />
      <div style={{ position: 'absolute', left: 70, right: 70, top: 100, display: 'flex', justifyContent: 'space-between', ...Mono, fontWeight: 800, fontSize: 46, color: '#fff' }}><span style={{ color: '#ff3b6b' }}>1UP<br />{String(f * 130).padStart(6, '0')}</span><span style={{ textAlign: 'right', color: '#3bf0ff' }}>RECORDE<br />023400</span></div>
      {f < 115 && <Svg><g>{n(15).map((i) => { const morto = f > 20 + r(i) * 85, x = 190 + (i % 5) * 175 + (floor(q / 9) % 2 ? 26 : -26), y = 330 + floor(i / 5) * 160; return morto ? (f < 26 + r(i) * 85 ? <g key={i}>{n(8).map((k) => <rect key={k} x={x + cos(k) * (f % 8) * 11} y={y + sin(k * 2) * (f % 8) * 11} width="16" height="16" fill="#fff" />)}</g> : null) : <g key={i} fill={cores[floor(i / 5)]}>{inv.map((l, a) => [...l].map((c, b) => c === '1' && <rect key={a * 8 + b} x={x + (b - 4) * 13} y={y + (a - 3) * 13} width="13" height="13" />))}</g>; })}
        {tiros.map((y, i) => <rect key={i} x={nave - 6} y={1560 - y} width="12" height="46" fill={L} />)}<path d={`M${nave - 78} 1640v-36h30v-24h30v-30h36v30h30v24h30v36z`} fill={L} /></g></Svg>}
      {f < 115 ? <Meio s={{ paddingTop: 340 }}><div style={{ ...Anton, lineHeight: 1.1, textAlign: 'center', fontSize: f < 55 ? 320 : 270, color: '#fff', WebkitTextStroke: '10px #07040f', paintOrder: 'stroke fill', textShadow: '0 12px 0 #ff3b6b, 0 24px 0 #7a1440', transform: `scale(${floor(mola(q, f < 55 ? 0 : 55, 10) * 8) / 8})` }}>{par(f)[0]}<br />{par(f)[1]}</div></Meio>
        : <><Svg s={{ transform: 'translateY(-200px)' }}>{pts.map(([x, y], i) => <rect key={i} x={540 + x * 13.6 - 24} y={960 + y * 13.6 - 24} width={49} height={49} fill={L} opacity={q > 115 + r(i) * 18 ? 1 : 0} />)}</Svg><Meio s={{ paddingTop: 500, gap: 50 }}><Site c="#fff" t={56} /><div style={{ ...Mono, fontWeight: 800, fontSize: 52, color: '#ffd23f', opacity: f % 16 < 10 ? 1 : 0 }}>APERTE START</div></Meio></>}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(#0000 0 5px, #0006 5px 9px)', boxShadow: 'inset 0 0 260px #000' }} />
    </Tela>
  );
};

const FitaCassete: Cena = ({ f }) => {
  const g = loc(f), lado = v(f, 48, 64, 0, 180, vaivem), Carretel: React.FC<{ x: number; R: number }> = ({ x, R }) => <g transform={`translate(${x} 250)`}><circle r={R} fill="#3a2418" /><circle r={R - 14} fill="none" stroke="#52352400" /><circle r="56" fill="#f2ede0" /><g transform={`rotate(${f * 7})`}>{n(6).map((i) => <rect key={i} x="-7" y="-56" width="14" height="24" fill="#26221d" transform={`rotate(${i * 60})`} />)}</g><circle r="24" fill="#26221d" /></g>;
  return (
    <Tela bg="#f0a63a">
      {['#e8622c', '#c93a2b', '#7d2348'].map((c, i) => <div key={c} style={{ position: 'absolute', left: -200, right: -200, top: 1050 + i * 150, height: 150, background: c, transform: `rotate(-12deg) translateX(${v(f, i * 3, 20 + i * 3, -1500, 0)}px)` }} />)}
      {f < 118 ? <div style={{ position: 'absolute', left: 60, top: 560, width: 960, perspective: 2400 }}><svg viewBox="0 0 960 620" style={{ width: '100%', overflow: 'visible', filter: 'drop-shadow(0 50px 40px #5a1a0c66)', transform: `translateY(${(1 - mola(f, 0, 12)) * -1400 + v(f, 106, 118, 0, 1700, (x) => x * x)}px) rotateY(${lado}deg) rotate(${(lado > 90 ? 1 : -1) * 5 + sin(f / 15) * 2}deg)`, transformOrigin: '50% 310px' }}>
        <rect width="960" height="620" rx="44" fill="#26221d" /><rect x="14" y="14" width="932" height="592" rx="34" fill="none" stroke="#4a443b" strokeWidth="4" /><path d="M170 620L215 500H745L790 620Z" fill="#1a1713" />
        <g transform={lado > 90 ? 'translate(960 0) scale(-1 1)' : ''}><rect x="54" y="44" width="852" height="430" rx="26" fill="#f2ede0" /><rect x="54" y="376" width="852" height="34" fill="#e8622c" /><rect x="54" y="410" width="852" height="34" fill="#c93a2b" /><rect x="84" y="66" width="66" height="66" rx="8" fill="#26221d" /><text x="117" y="118" textAnchor="middle" fill="#f2ede0" style={{ fontFamily: 'Anton', fontSize: 52 }}>{lado > 90 ? 'B' : 'A'}</text><text x="180" y="124" style={{ fontFamily: 'Inter', fontWeight: 800, fontStyle: 'italic', fontSize: 78, letterSpacing: '-.04em' }} fill="#7d2348">{lado > 90 ? 'feito por IA' : 'seu vídeo'}</text><path d="M180 140H880" stroke="#26221d55" strokeWidth="3" /></g>
        <rect x="190" y="160" width="580" height="190" rx="95" fill="#26221d" /><clipPath id="jan"><rect x="200" y="170" width="560" height="170" rx="85" /></clipPath><g clipPath="url(#jan)"><Carretel x={300} R={150 - f * 0.4} /><Carretel x={660} R={88 + f * 0.4} /></g>{[[40, 40], [920, 40], [40, 580], [920, 580]].map(([x, y]) => <circle key={x + y * 2} cx={x} cy={y} r="11" fill="#7d766a" />)}</svg></div> : <Fecho g={f - 118} c="#7d2348" c2="#26221d" />}
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', ...Anton, lineHeight: 1.1, fontSize: f < 55 ? 230 : 180, color: '#7d2348', transform: `scale(${mola(g, 4, 11)})` }}>{f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA'}</div>}
      <Grao f={0} o={0.25} modo="multiply" />
    </Tela>
  );
};

const Polaroid: Cena = ({ f }) => {
  const fotos: [number, number, number, number, string, number][] = [[60, 260, -9, 0, 'verão', 0], [430, 420, 7, 9, 'amigos', 1], [120, 640, -4, 19, 'seu vídeo', 2], [380, 330, 10, 58, 'sem editor', 3], [110, 600, -6, 70, 'feito por IA', 4]];
  const cena = (k: number) => <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill={['#ffb36b', '#7ec8e3', '#C6FF00', '#ff8fa3', '#7B61FF'][k]} />{k === 0 && <><circle cx="50" cy="52" r="20" fill="#fff0b8" /><path d="M0 62Q25 54 50 62T100 62V100H0Z" fill="#1f7a8c" /></>}{k === 1 && <><path d="M0 80L30 38L52 66L70 46L100 80V100H0Z" fill="#2e6f57" /><circle cx="78" cy="22" r="10" fill="#fff" /></>}{k === 2 && <path d="M36 26L74 50L36 74Z" fill={K} transform={`rotate(${sin(f / 8) * 6} 50 50)`} />}{k === 3 && <>{n(5).map((i) => <circle key={i} cx={20 + i * 15} cy={50 + sin(i * 2 + f / 6) * 18} r="9" fill="#fff" />)}</>}{k === 4 && <g fill="none" stroke="#fff" strokeWidth="4">{n(4).map((i) => <circle key={i} cx="50" cy="50" r={8 + i * 11 + (f % 12) / 2} />)}</g>}</svg>;
  return (
    <Tela bg="#d8c3a5"><Tela bg="repeating-linear-gradient(92deg, #0000 0 46px, #8b6a4522 46px 50px, #0000 50px 97px)" />
      {fotos.map(([x, y, rot, a, t, k]) => { const e = v(f, a, a + 9), fora = v(f, 106 + k * 1.5, 118 + k * 1.5, 0, 1, vaivem); return f < a ? null : <div key={k} style={{ position: 'absolute', left: x + (1 - e) * 500 * (k % 2 ? 1 : -1), top: y - fora * 2200, width: 760 - (k === 2 || k === 4 ? 0 : 160), background: '#fdfbf5', padding: 40, boxSizing: 'border-box', boxShadow: `0 ${20 + (1 - e) * 60}px 50px #3c281455`, transform: `rotate(${rot + (1 - e) * 40}deg) scale(${v(f, a, a + 9, 1.35, 1)})` }}><div style={{ aspectRatio: '1', filter: `brightness(${v(f, a + 4, a + 34, 0.25, 1)}) saturate(${v(f, a + 4, a + 34, 0.1, 1.1)}) sepia(${v(f, a + 4, a + 34, 0.8, 0.12)})` }}>{cena(k)}</div><div style={{ ...Inter, fontWeight: 700, fontStyle: 'italic', fontSize: k === 2 || k === 4 ? 106 : 66, color: '#2b2b33', textAlign: 'center', padding: '34px 0 14px', transform: 'rotate(-2deg)' }}>{t}</div></div>; })}
      {f >= 110 && <div style={{ position: 'absolute', left: 90, top: 380, width: 900, height: 1160, background: '#fdfbf5', boxShadow: '0 30px 60px #3c281455', transform: `translateY(${(1 - mola(f, 112, 14)) * 1700}px) rotate(2deg)` }}><Fecho g={f - 120} c="#e4572e" c2={K} w={290} s={{ transform: 'scale(.86)' }} /></div>}
      <Tela bg={W} s={{ opacity: max(...fotos.map(([, , , a]) => (f >= a ? v(f, a, a + 5, 0.55, 0) : 0))) }} /><Grao f={0} o={0.22} modo="multiply" />
    </Tela>
  );
};

const Teletexto: Cena = ({ f }) => {
  const cores = ['#ff0', '#0ff', '#0f0', '#f0f', '#f33', '#fff'], q = passo(f, 3), arte: Record<string, string[]> = { S: ['1111', '1000', '1111', '0001', '1111'], E: ['1111', '1000', '1110', '1000', '1111'], U: ['1001', '1001', '1001', '1001', '1111'], V: ['1001', '1001', '1001', '1010', '0100'], I: ['1', '1', '1', '1', '1'], D: ['1110', '1001', '1001', '1001', '1110'], O: ['1111', '1001', '1001', '1001', '1111'], F: ['1111', '1000', '1110', '1000', '1000'], T: ['111', '010', '010', '010', '010'], P: ['1111', '1001', '1111', '1000', '1000'], R: ['1111', '1001', '1110', '1010', '1001'], A: ['1111', '1001', '1111', '1001', '1001'], ' ': ['00', '00', '00', '00', '00'] };
  const Bloco: React.FC<{ t: string; y: number; c: string; a: number }> = ({ t, y, c, a }) => { const cols = n(5).map((l) => [...t].map((x) => arte[x][l]).join('0')), w = cols[0].length, u = min(44, 940 / w), x0 = (1080 - w * u) / 2; return <g fill={c}>{cols.map((l, j) => [...l].map((b, i) => b === '1' && q - a > (i + j) / 2 && <rect key={i + j * 99} x={x0 + i * u} y={y + j * u * 1.35} width={u + 1} height={u * 1.35 + 1} />))}</g>; };
  const linhas = [['101', 'Manchetes do dia', '#fff'], ['120', 'Previsão: mais vendas', '#0ff'], ['200', 'Vídeos em destaque', '#ff0'], ['888', 'Legendas', '#0f0']];
  return (
    <Tela bg="#000">
      <div style={{ position: 'absolute', left: 50, right: 50, top: 80, display: 'flex', justifyContent: 'space-between', ...Mono, fontWeight: 800, fontSize: 46, color: '#fff' }}><span style={{ background: '#00f', padding: '0 14px' }}>P{f < 115 ? (f < 6 ? 100 + q * 33 : f < 55 ? 100 : 200) : 300}</span><span style={{ color: '#ff0' }}>FUSETEXTO</span><span>21:42:{String(10 + floor(f / 30)).padStart(2, '0')}</span></div>
      {f < 115 ? <><Svg><rect x="0" y="200" width="1080" height={v(q, 0, 9, 0, 800)} fill={f < 55 ? '#00f' : '#a0007a'} />{f < 55 ? <><Bloco t="SEU" y={260} c="#ff0" a={6} /><Bloco t="VIDEO" y={630} c="#fff" a={14} />{q > 24 && <rect x={326} y={574} width={42} height={36} fill="#fff" />}</> : <><Bloco t="FEITO" y={260} c="#0ff" a={55} /><Bloco t="POR IA" y={630} c="#ff0" a={64} /></>}{n(24).map((i) => <rect key={i} x={i * 45} y={1010} width="45" height="45" fill={cores[(i + floor(q / 3)) % 6]} />)}</Svg>
        <div style={{ position: 'absolute', left: 50, right: 50, top: 1130 }}>{linhas.map(([p, t, c], i) => <div key={p} style={{ ...Mono, fontWeight: 700, fontSize: 52, lineHeight: 1.75, color: c, display: 'flex', gap: 40, opacity: q > 18 + i * 5 ? 1 : 0 }}><span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden' }}>{t} {'.'.repeat(30)}</span><span>{p}</span></div>)}</div></>
        : <Fecho g={passo(f - 114, 3)} c="#ff0" c2="#fff" />}
      <div style={{ position: 'absolute', left: 50, right: 50, bottom: 80, display: 'flex', justifyContent: 'space-between', ...Mono, fontWeight: 800, fontSize: 44 }}>{[['#f33', 'Vídeo'], ['#0f0', 'Estilo'], ['#ff0', 'Voz'], ['#0ff', 'Marca']].map(([c, t]) => <span key={t} style={{ color: c }}>{t}</span>)}</div>
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(#0000 0 4px, #0005 4px 7px)' }} />
    </Tela>
  );
};

const Aquarela: Cena = ({ f }) => {
  const manchas: [number, number, number, string, number][] = [[330, 520, 430, '#ff7aa8', 0], [780, 700, 400, '#ffb14a', 5], [420, 1080, 460, '#5ab8ff', 10], [800, 1300, 400, '#8d6bff', 16], [300, 1500, 330, '#4fd6b0', 20]], troca = v(f, 52, 72, 0, 1);
  return (
    <Tela bg="#fbf8f1">
      <svg width="0" height="0"><filter id="agua" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="5" seed="4" /><feDisplacementMap in="SourceGraphic" scale="190" /><feGaussianBlur stdDeviation="2" /></filter><filter id="papel"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" /><feDiffuseLighting lightingColor="#fff" surfaceScale="1.6"><feDistantLight azimuth="45" elevation="62" /></feDiffuseLighting></filter></svg>
      <Svg s={{ mixBlendMode: 'multiply', filter: 'url(#agua)' }}>{manchas.map(([x, y, R, c, a], i) => { const e = v(f, a, a + 46), s = v(f, 112, 128, 1, 0.15); return n(4).map((k) => <ellipse key={i * 9 + k} cx={x + r(i + k, -70, 70) + troca * r(i, -160, 160)} cy={y + r(i * 3 + k, -70, 70) + troca * r(i + 8, -160, 160)} rx={R * e * (1 - k * 0.17) * s} ry={R * e * (0.94 - k * 0.15) * s} fill={c} opacity={0.24} style={{ filter: `hue-rotate(${troca * 60}deg)` }} />); })}{n(26).map((i) => <circle key={i} cx={r(i) * 1080} cy={r(i + 40) * 1920} r={r(i + 9, 5, 26) * v(f, 10 + i, 16 + i)} fill={manchas[i % 5][3]} opacity=".45" />)}</Svg>
      {f < 115 ? <Meio>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: 280, lineHeight: 1.05, padding: '0 40px', color: '#25234a', WebkitMaskImage: `radial-gradient(circle at ${20 + i * 40}% 50%, #000 ${v(loc(f), i * 6, 30 + i * 6, -10, 110)}%, transparent ${v(loc(f), i * 6, 30 + i * 6, 0, 150)}%)`, opacity: 0.92 }}>{t}</div>)}</Meio> : <Fecho g={f - 115} c="#ff5a94" c2="#25234a" />}
      <svg width="100%" height="100%" style={{ position: 'absolute', mixBlendMode: 'multiply', opacity: 0.5 }}><rect width="100%" height="100%" filter="url(#papel)" /></svg>
    </Tela>
  );
};

const Bordado: Cena = ({ f }) => {
  const mapa = (t: string[], tam: number) => { const k = document.createElement('canvas'); k.width = 54; k.height = 60; const x = k.getContext('2d')!; x.font = `${tam}px Anton`; x.textAlign = 'center'; x.textBaseline = 'middle'; t.forEach((l, i) => x.fillText(l, 27, 17 + i * 27)); const d = x.getImageData(0, 0, 54, 60).data, o: [number, number][] = []; for (let i = 0; i < 54 * 60; i++) if (d[i * 4 + 3] > 120) o.push([i % 54, floor(i / 54)]); return o; };
  const [a, b, c] = React.useMemo(() => [mapa(['SEU', 'VÍDEO'], 25), mapa(['FEITO', 'POR IA'], 21), pontosDaMarca(36, 26).map(([x, y]) => [27 + x * 0.72, 30 + y * 0.72] as [number, number])], []);
  const u = 18, X = (x: number, y: number, cor: string, k: React.Key) => <path key={k} d={`M${x + 2} ${y + 2}l${u - 4} ${u - 4}M${x + u - 2} ${y + 2}l${-u + 4} ${u - 4}`} stroke={cor} strokeWidth="6.4" strokeLinecap="round" />;
  const pts = f < 55 ? a : f < 115 ? b : c, g = f < 55 ? f : f < 115 ? f - 55 : f - 115, cor = ['#c8283c', '#1f5fa8', '#c8283c'][f < 55 ? 0 : f < 115 ? 1 : 2];
  return (
    <Tela bg="#f3ead8"><Tela bg="repeating-linear-gradient(0deg, #0000 0 15px, #b9a57e55 15px 18px), repeating-linear-gradient(90deg, #0000 0 15px, #b9a57e55 15px 18px)" />
      <Svg s={{ filter: 'drop-shadow(2px 4px 2px #0004)' }}>
        {n(2).map((lado) => n(60).map((i) => { const y = lado ? 1728 : 126; return n(5).map((j) => abs((i % 10) - 5) + abs(j - 2) < 3 && f > i / 2.6 ? X(i * u, y + j * u, ['#2f8f5b', '#c8283c', '#e9a820'][floor(i / 10) % 3], `${lado}${i}-${j}`) : null); }))}
        <g transform={`translate(54 ${f < 115 ? 420 : 240})`}>{pts.map(([x, y], i) => i / pts.length < v(g, 0, f < 115 ? 34 : 30, 0, 1.01, (q) => q) ? X(x * u, y * u, i % 7 ? cor : `${cor}cc`, i) : null)}</g>
        {f < 115 && g < 34 && (() => { const p = pts[min(pts.length - 1, floor((g / 34) * pts.length))]; return <g transform={`translate(${54 + p[0] * u} ${430 + p[1] * u}) rotate(38)`}><path d="M0 0V-250" stroke="#8d9299" strokeWidth="13" strokeLinecap="round" /><path d="M0 -205V-235" stroke="#f3ead8" strokeWidth="5" /><path d="M0 -225Q160 -330 330 -60" fill="none" stroke={cor} strokeWidth="6" /></g>; })()}
      </Svg>
      {f >= 115 && <Meio s={{ paddingTop: 760, gap: 40 }}><div style={{ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: 150, color: '#1f5fa8', opacity: v(g, 14, 28) }}>Fusemotion</div><Site c="#5d4a2c" s={{ opacity: v(g, 22, 34) }} /></Meio>}
    </Tela>
  );
};

const Cordel: Cena = ({ f }) => {
  const q = passo(f, 3), Sol = <g transform={`translate(540 520) rotate(${q * 1.2})`}>{n(16).map((i) => <path key={i} d="M-26 -190L0 -330L26 -190Z" transform={`rotate(${i * 22.5})`} />)}<circle r="170" /></g>;
  return (
    <Tela bg={f < 115 ? (f < 55 ? '#e9b949' : '#e2725b') : '#e9b949'}><Tremor id="xilo" f={f} q={3} força={13} freq={0.028} />
      {f < 115 ? <>
        <Svg s={{ filter: 'url(#xilo)' }}><g fill="#1a1410"><g transform={`translate(0 ${v(f, 0, 20, 700, 0)})`}>{Sol}</g><g fill={f < 55 ? '#e9b949' : '#e2725b'} transform={`translate(540 ${520 + v(f, 0, 20, 700, 0)})`}><circle cx="-58" cy="-30" r="22" /><circle cx="58" cy="-30" r="22" /><path d="M-80 40Q0 120 80 40Q0 76 -80 40Z" /></g>
          <path d="M-20 1500Q200 1380 420 1470T1100 1420V1960H-20Z" /><g stroke={f < 55 ? '#e9b949' : '#e2725b'} strokeWidth="9" fill="none">{n(16).map((i) => <path key={i} d={`M${-40 + (i % 4) * 300 + floor(i / 4) * 60} ${1590 + floor(i / 4) * 90}q80 -34 180 0`} />)}</g>
          {[[150, 1], [930, 1.25]].map(([x, s], k) => <g key={k} transform={`translate(${x} 1460) scale(${s * mola(f, 6 + k * 5, 11)})`}><rect x="-34" y="-330" width="68" height="340" rx="34" /><path d="M-30 -120H-110V-230M30 -170H108V-280" fill="none" stroke="#1a1410" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" /></g>)}
          <g transform={`translate(${v(f, 10, 112, -260, 1300, (x) => x)} ${1395 + sin(q / 2) * 9}) scale(.78)`}><ellipse cx="0" cy="0" rx="130" ry="58" /><path d="M80 -30L138 -128L150 -156L168 -130L252 -78L238 -46L182 -62L142 24ZM-120 -20Q-190 -10 -170 70" stroke="#1a1410" strokeWidth="14" />{n(4).map((i) => <path key={i} d={`M${-90 + i * 58} 30L${-90 + i * 58 + sin(q / 2 + i * 1.6) * 36} 150`} stroke="#1a1410" strokeWidth="22" />)}<path d="M-20 -50L-26 -170H34L30 -50Z" /><circle cx="4" cy="-196" r="36" /><path d="M-70 -206Q4 -292 78 -206Z" /></g></g></Svg>
        <Meio s={{ paddingTop: 190, filter: 'url(#xilo)' }}><div style={{ ...Anton, lineHeight: 1.08, fontSize: f < 55 ? 250 : 200, color: '#fdf3dc', WebkitTextStroke: '30px #1a1410', paintOrder: 'stroke fill', transform: `scale(${mola(passo(loc(f), 3), 0, 11)}) rotate(-3deg)` }}>{f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA'}</div></Meio></>
        : <><Svg s={{ filter: 'url(#xilo)' }}><rect x="60" y="60" width="960" height="1800" fill="none" stroke="#1a1410" strokeWidth="26" /><rect x="104" y="104" width="872" height="1712" fill="none" stroke="#1a1410" strokeWidth="8" />{n(4).map((i) => <g key={i} transform={`translate(${i % 2 ? 900 : 180} ${i > 1 ? 1740 : 180})`} fill="#1a1410">{n(8).map((k) => <ellipse key={k} rx="12" ry="42" cy="-34" transform={`rotate(${k * 45 + q})`} />)}</g>)}</Svg><Fecho g={f - 115} c="#c0392b" c2="#1a1410" /></>}
      <Grao f={0} o={0.35} modo="multiply" />
    </Tela>
  );
};

const RecortesOrganicos: Cena = ({ f }) => {
  const alga = 'M0 160C-30 100 -90 120 -100 60S-40 50 -34 20 -96 -10 -84 -60 -26 -50 -20 -84 -44 -150 0 -170 32 -120 22 -82 80 -100 88 -52 36 -14 38 18 104 14 104 66 30 100 0 160Z', cs = ['#1846c9', '#ef4136', '#f9b233', '#0b8f55', '#ff8ab5', '#111'];
  return (
    <Tela bg={f < 55 ? '#fbe8d0' : f < 115 ? '#1846c9' : '#fbe8d0'}>
      {n(6).map((i) => { const e = mola(f, i * 3 + (f >= 55 ? 55 : 0), 14), fim = f < 115 ? 1 : v(f, 115, 128, 1, 0), c = f < 55 ? cs[i] : cs[(i + 2) % 6] === '#1846c9' ? '#fbe8d0' : cs[(i + 2) % 6]; return <div key={i} style={{ position: 'absolute', left: (i % 2) * 540, top: floor(i / 2) * 640, width: 540, height: 640, background: [0, 3, 4].includes(i) ? 'transparent' : f < 55 ? ['', '#f9b233', '#ff8ab5', '', '', '#0b8f55'][i] : ['', '#ef4136', '#f9b233', '', '', '#ff8ab5'][i], transform: `scale(${fim})`, transformOrigin: i % 2 ? 'right' : 'left', clipPath: `inset(0 0 ${v(loc(f), i * 2, 14 + i * 2, 100, 0, vaivem)}% 0)` }}><svg viewBox="-150 -190 300 380" width="100%" height="100%" style={{ overflow: 'visible' }}><path d={alga} fill={c} transform={`rotate(${r(i) * 360 + sin(passo(f, 3) / 16 + i) * 9}) scale(${e * 0.95})`} /></svg></div>; })}
      {f < 115 ? <Meio s={{ gap: 0 }}>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontSize: 230, lineHeight: 1, color: '#fff8ea', background: '#111', padding: '26px 54px 40px', transform: `rotate(${i ? 2.5 : -3}deg) scale(${mola(loc(f), 8 + i * 5, 12)})`, clipPath: 'polygon(2% 6%, 50% 0, 99% 5%, 100% 92%, 60% 100%, 1% 95%)', marginTop: i ? -14 : 0 }}>{t}</div>)}</Meio> : <Fecho g={f - 122} c="#ef4136" c2="#111" />}
      <Grao f={0} o={0.24} modo="multiply" />
    </Tela>
  );
};

const CuboDeTexto: Cena = ({ f }) => {
  const giro = v(f, 0, 14, -120, 0) + v(f, 28, 42, 0, 90, vaivem) + v(f, 56, 70, 0, 90, vaivem) + v(f, 82, 96, 0, 90, vaivem), t = ['SEU', 'VÍDEO', 'FEITO', 'POR IA'], cor = [[L, K], ['#FF5A36', '#fff'], ['#6C4BFF', '#fff'], ['#fff', K]], fim = v(f, 108, 122, 0, 1, vaivem), H = 760;
  return (
    <Tela bg="linear-gradient(#22252c, #0b0c0f)"><div style={{ position: 'absolute', left: 540, top: 1420, width: 1500, height: 320, margin: '-160px -750px', borderRadius: '50%', background: 'radial-gradient(closest-side, #000, transparent)', opacity: 0.8 * (1 - fim) }} />
      {f < 124 && <div style={{ position: 'absolute', inset: 0, perspective: 2200, perspectiveOrigin: '50% 30%' }}><div style={{ position: 'absolute', left: 540, top: 930, transformStyle: 'preserve-3d', transform: `translateZ(${-H / 2 - 260 + fim * 700}px) rotateX(${-14 + sin(f / 20) * 4 + fim * 14}deg) rotateY(${-giro - 18 + sin(f / 12) * 5 + fim * 18}deg) rotateZ(${sin(f / 17) * 2}deg)` }}>
        {t.map((x, i) => <div key={x} style={{ position: 'absolute', width: H, height: H, left: -H / 2, top: -H / 2, background: `linear-gradient(150deg, ${cor[i][0]}, ${cor[i][0]}cc)`, backgroundColor: '#111', color: cor[i][1], display: 'grid', placeItems: 'center', transform: `rotateY(${i * 90}deg) translateZ(${H / 2}px)`, backfaceVisibility: 'hidden', ...Anton, fontSize: [430, 320, 330, 285][i], boxShadow: 'inset 0 0 0 16px #0002' }}>{x}</div>)}
        <div style={{ position: 'absolute', width: H, height: H, left: -H / 2, top: -H / 2, background: '#d9dccf', transform: `rotateX(90deg) translateZ(${H / 2}px)`, display: 'grid', placeItems: 'center' }}><Marca w={420} c={K} /></div></div></div>}
      {f >= 116 && <><Tela bg={L} s={{ clipPath: `circle(${v(f, 116, 132, 0, 75, vaivem)}% at 50% 48%)` }} /><Fecho g={f - 124} c={K} c2={K} /></>}
    </Tela>
  );
};

const BlocosDeMontar: Cena = ({ f }) => {
  const pts = React.useMemo(() => pontosDaMarca(12, 8), []), cores = ['#e3000b', '#ffd500', '#0057a6', '#00a04a', '#fff'];
  const Bloco: React.FC<{ x: number; y: number; w: number; c: string; a: number; t?: string; h?: number }> = ({ x, y, w, c, a, t, h = 190 }) => { const T = f - a, q = T < 0 ? -2200 : T < 8 ? -2200 * (1 - (T / 8) ** 2) : -abs(sin((T - 8) / 1.6)) * 26 * max(0, 1 - (T - 8) / 7), sol = v(f, 106 + (y % 7), 118 + (y % 7), 0, 1, (k) => k * k); return <div style={{ position: 'absolute', left: x + sol * (x > 400 ? 900 : -900), top: y + q + sol * 700, width: w, height: h, transform: `rotate(${sol * (x > 400 ? 50 : -50)}deg)` }}>{n(max(1, Math.round(w / 118))).map((i, _, l) => <i key={i} style={{ position: 'absolute', left: (w / l.length) * (i + 0.5) - 38, top: -30, width: 76, height: 40, borderRadius: '16px 16px 0 0', background: `linear-gradient(90deg, #ffffff55, #0000 40%, #0003), ${c}` }} />)}<div style={{ position: 'absolute', inset: 0, borderRadius: 8, background: `linear-gradient(#ffffff40, #0000 14%, #0000 82%, #0003), ${c}`, boxShadow: 'inset -6px 0 0 #0002, inset 6px 0 0 #ffffff30', display: 'grid', placeItems: 'center', ...Anton, fontSize: h * 0.82, color: c === '#ffd500' || c === '#fff' ? '#1b1b1f' : '#fff' }}>{t}</div></div>; };
  return (
    <Tela bg="#8fd3f4"><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 330, background: 'radial-gradient(circle at 50% 38%, #37b24d 0 32%, #2b9a40 33% 38%, #37b24d 39%) 0 0 / 120px 110px, #37b24d' }} />
      {f < 118 ? (f < 55 ? <>{n(3).map((i) => <Bloco key={i} x={130 + i * 274} y={1400} w={272} c={cores[i]} a={i * 2} />)}{[...'VÍDEO'].map((c, i) => <Bloco key={i} x={60 + i * 193} y={1068} w={190} h={330} c={cores[(i + 2) % 5]} a={9 + i * 2.5} t={c} />)}<Bloco x={150} y={876} w={780} c="#ffd500" a={23} />{[...'SEU'].map((c, i) => <Bloco key={i} x={150 + i * 262} y={452} w={258} h={422} c={cores[(i * 2) % 5]} a={28 + i * 3} t={c} />)}</>
        : <>{n(4).map((i) => <Bloco key={i} x={60 + i * 241} y={1400} w={239} c={cores[(i + 1) % 5]} a={48} />)}{[...'PORIA'].map((c, i) => <Bloco key={i} x={60 + i * 193} y={1028} w={190} h={370} c={i > 2 ? L : cores[i]} a={57 + i * 2.5} t={c} />)}<Bloco x={150} y={836} w={780} c="#0057a6" a={70} />{[...'FEITO'].map((c, i) => <Bloco key={i} x={60 + i * 193} y={464} w={190} h={370} c={cores[(i * 3 + 1) % 5]} a={75 + i * 3} t={c} />)}</>)
        : <>{pts.map(([x, y], i) => { const e = mola(f, 118 + r(i) * 14, 12); return <div key={i} style={{ position: 'absolute', left: 540 + x * 14 - 31, top: 560 + y * 14 * 1.03 - 31 + (1 - e) * -900, width: 59, height: 59, borderRadius: 7, background: `radial-gradient(circle at 46% 42%, #ffffff66 0 24%, #0000 26%), radial-gradient(circle at 50% 50%, #e3000b 0 40%, #a50008 43% 47%, #e3000b 49%)`, opacity: min(1, e * 2) }} />; })}<Meio s={{ paddingTop: 330 }}><Fecho g={f - 126} w={1} c="transparent" c2="#1b1b1f" /></Meio></>}
    </Tela>
  );
};

const PiscinaDeBolas: Cena = ({ f }) => {
  const bolas = React.useMemo(() => n(120).map((i) => ({ x: r(i, -5.2, 5.2), z: r(i + 300, -3.2, 2.6), c: [L, '#FF5A7A', '#5AC8FF', '#FFC83D', '#fff', '#9B7BFF'][i % 6], R: r(i + 9, 0.42, 0.85), y: -9.2 + floor(i / 15) * 1.15 + r(i + 50, -0.4, 0.4) })), []);
  const nivel = f < 55 ? v(f, 0, 50, -8, -1.6, vaivem) : f < 115 ? v(f, 55, 100, -1.6, -2.2, vaivem) : v(f, 115, 135, -2.2, -9, vaivem);
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#ffd9e6, #ffc0a8)' : 'linear-gradient(#ffd9e6, #ffc0a8)'}>
      <Fala f={f} t={430} c="#3b1530" caixa={{ paddingBottom: 720 }} />
      {f >= 118 && <Fecho g={f - 118} c="#FF3D6E" c2="#3b1530" />}
      <ThreeCanvas flat width={1080} height={1920} shadows camera={{ fov: 35, position: [0, 0, 30], near: 0.1, far: 100 }} style={{ position: 'absolute', inset: 0 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <ambientLight intensity={1.5} /><directionalLight position={[5, 10, 9]} intensity={2.4} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={11} shadow-camera-bottom={-11} />
        {bolas.map((b, i) => { const pula = f >= 55 && f < 115 ? abs(sin((f - 55) / 8 + b.x)) * 2.6 * v(f, 55, 110, 1, 0.1) * r(i) : 0; return <mesh key={i} castShadow receiveShadow position={[b.x + sin(f / 14 + i) * 0.14, b.y + nivel + 0.6 + pula + (1 - mola(f, (i % 40) / 2, 11)) * 14, b.z]}><sphereGeometry args={[b.R, 36, 36]} /><meshPhysicalMaterial color={b.c} roughness={0.3} clearcoat={0.8} clearcoatRoughness={0.2} /></mesh>; })}
      </ThreeCanvas>
    </Tela>
  );
};

export default {
  'relevo-sonoro': RelevoSonoro, vitral: Vitral, 'campo-de-setas': CampoDeSetas, 'fitas-fluidas': FitasFluidas, orbitas: Orbitas, 'janelas-95': Janelas95, fliperama: Fliperama, 'fita-cassete': FitaCassete, polaroid: Polaroid, teletexto: Teletexto,
  aquarela: Aquarela, bordado: Bordado, cordel: Cordel, 'recortes-organicos': RecortesOrganicos, 'cubo-de-texto': CuboDeTexto, 'blocos-de-montar': BlocosDeMontar, 'piscina-de-bolas': PiscinaDeBolas,
};
