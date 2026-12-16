import React from 'react';
import { Anton, Cena, De, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, W, mola, n, passo, pontosDaMarca, r, v, vaivem } from './lib';

const Synthwave: Cena = ({ f }) => {
  const d = (f * 9) % 120, cr: React.CSSProperties = { background: 'linear-gradient(#fff 0, #9be7ff 38%, #1a1450 50%, #ff4fd0 54%, #ffe1f7 90%)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 26px #ff2bd6)' };
  return (
    <Tela bg="linear-gradient(#0a0320 0, #2a0a5e 34%, #c2278e 55%, #0a0320 55.2%)">
      <Svg>{n(60).map((i) => <circle key={i} cx={r(i) * 1080} cy={r(i + 99) * 800} r={1 + r(i + 5) * 3} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 10 + i))} />)}
        <defs><linearGradient id="sol" x2="0" y2="1"><stop stopColor="#fff35c" /><stop offset=".5" stopColor="#ff7a3d" /><stop offset="1" stopColor="#ff2b9d" /></linearGradient><linearGradient id="chao" x2="0" y2="1"><stop stopColor="#ff3df0" stopOpacity="0" /><stop offset=".3" stopColor="#ff3df0" /></linearGradient></defs>
        <circle cx={540} cy={860 + (1 - mola(f, -6, 18)) * 400} r={330} fill="url(#sol)" />{n(7).map((i) => <rect key={i} x={180} width={720} y={860 + i * 42 + ((f / 3) % 42)} height={6 + i * 4} fill="#8a1c86" />)}
        <path d="M0 1058V980L140 900 260 990 420 870 560 1000 720 890 880 985 1080 900V1058Z" fill="#150636" stroke="#39e6ff" strokeWidth={5} />
        <rect y={1058} width={1080} height={900} fill="#0a0320" /><g stroke="url(#chao)" strokeWidth={5}>{n(25).map((i) => <path key={i} d={`M${540 + (i - 12) * 46} 1058L${540 + (i - 12) * 380} 1920`} />)}</g>{n(12).map((i) => { const z = (i * 120 + d) / 1440, y = 1058 + z * z * 900; return <path key={i} d={`M0 ${y}H1080`} stroke="#ff3df0" strokeWidth={2 + z * 7} opacity={0.3 + z} />; })}</Svg>
      {f < 115 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', ...Anton, fontSize: 260, fontStyle: 'italic', padding: '20px 0', transform: `scale(${v(f, f < 55 ? -6 : 55, f < 55 ? 10 : 70, 2.4, 1)}) skewX(-6deg)`, opacity: v(f, f < 55 ? -6 : 55, f < 55 ? 2 : 62) }}>{(f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']).map((x) => <div key={x} style={cr}>{x}</div>)}</div>
        : <Meio s={{ paddingBottom: 900, gap: 40 }}><Marca w={380} c={L} s={{ filter: `drop-shadow(0 0 40px ${L})`, transform: `scale(${mola(f, 115)})` }} /><div style={{ ...Anton, fontStyle: 'italic', fontSize: 190, padding: 12, ...cr, opacity: v(f, 122, 134) }}>FUSEMOTION</div><Site c="#fff" s={{ opacity: v(f, 134, 146), textShadow: '0 0 20px #39e6ff' }} /></Meio>}
      <Tela bg="repeating-linear-gradient(0deg, #0003 0 4px, transparent 4px 9px)" /></Tela>
  );
};

const Vhs: Cena = ({ f }) => {
  const jt = r(passo(f, 2)) > 0.86 ? 26 : 5, t = f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA';
  const X3: React.FC<{ c: string; x: number; m?: boolean }> = ({ c, x, m }) => <Meio s={{ mixBlendMode: 'screen', transform: `translateX(${x}px)` }}>{m ? <div style={{ display: 'grid', justifyItems: 'center', gap: 50 }}><Marca w={420} c={c} /><Nome t={175} c={c} /></div> : <div style={{ ...Inter, fontWeight: 900, fontSize: f < 55 ? 330 : 260, textAlign: 'center', color: c, lineHeight: 1.02 }}>{t.split(' ')[0]}<br />{t.split(' ').slice(1).join(' ')}</div>}</Meio>;
  return (
    <Tela bg="#0a1a6b"><svg width="0" height="0" style={{ position: 'absolute' }}><filter id="onda"><feTurbulence type="fractalNoise" baseFrequency="0.002 0.11" numOctaves="2" seed={passo(f, 2)} /><feDisplacementMap in="SourceGraphic" scale={jt * 2.2} xChannelSelector="R" yChannelSelector="A" /></filter></svg>
      <div style={{ position: 'absolute', inset: 0, filter: 'url(#onda) saturate(1.3) blur(.8px)' }}><Tela bg={f < 115 ? 'linear-gradient(#1330b8, #0a1a6b)' : 'linear-gradient(#202328, #08090b)'} /><X3 c="#ff2a3c" x={-jt} m={f >= 115} /><X3 c="#25ff5a" x={0} m={f >= 115} /><X3 c="#3a55ff" x={jt} m={f >= 115} />
        <div style={{ position: 'absolute', left: 80, top: 110, ...Mono, fontWeight: 700, fontSize: 70, color: '#fff' }}>{f % 30 < 20 ? 'PLAY ▶' : 'PLAY'}</div><div style={{ position: 'absolute', right: 80, top: 110, ...Mono, fontWeight: 700, fontSize: 70, color: '#fff' }}>SP 0:0{Math.floor(f / 30)}:{String(f % 30).padStart(2, '0')}</div>
        <div style={{ position: 'absolute', left: 80, bottom: 120, ...Mono, fontWeight: 700, fontSize: 60, color: '#fff' }}>{f < 115 ? <>16 DEZ 1986<br />FITA 01</> : 'fusemotion.com.br'}</div></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: ((f * 23) % 2300) - 300, height: 210, background: 'linear-gradient(transparent, #fff3, #fff5, transparent)', mixBlendMode: 'overlay' }} />{n(14).map((i) => <div key={i} style={{ position: 'absolute', left: r(f * 3 + i) * 1000, top: r(f + i * 9) > 0.5 ? r(f * 7 + i) * 1920 : 1800 + r(i + f) * 100, width: 60 + r(i + f) * 260, height: 5, background: '#fff', opacity: 0.7 }} />)}
      <Tela bg="repeating-linear-gradient(0deg, #0005 0 3px, transparent 3px 8px)" /><Grao f={f} o={0.4} /></Tela>
  );
};

const FONTE: Record<string, string> = { S: '01111 10000 01110 00001 11110', E: '11111 10000 11110 10000 11111', U: '10001 10001 10001 10001 01110', V: '10001 10001 10001 01010 00100', I: '11111 00100 00100 00100 11111', D: '11110 10001 10001 10001 11110', O: '01110 10001 10001 10001 01110', F: '11111 10000 11110 10000 10000', T: '11111 00100 00100 00100 00100', P: '11110 10001 11110 10000 10000', R: '11110 10001 11110 10010 10001', A: '01110 10001 11111 10001 10001', M: '10001 11011 10101 10001 10001', N: '10001 11001 10101 10011 10001' };
const Pix: React.FC<{ t: string; x: number; y: number; s: number; c: string; g: number }> = ({ t, x, y, s, c, g }) => <>{[...t].map((l, i) => (FONTE[l] ?? '').split(' ').map((q, j) => [...q].map((b, k) => b === '1' && g > i * 2 && <rect key={`${i}${j}${k}`} x={x + (i * 6 + k) * s} y={y + j * s - (g < i * 2 + 4 ? s * 2 : 0)} width={s + 0.5} height={s + 0.5} fill={c} />)))}</>;
const HEROI = ['00111100', '01111110', '01111111', '01221220', '01222220', '00222200', '03333330', '23333332', '03333330', '04400440'];
const PixelArt: Cena = ({ f }) => {
  const q = passo(f, 3), U = 18, x = passo(v(f, 0, 100, 60, 640, (a) => a), U), pula = [26, 72].reduce((s, a) => s + (q >= a && q < a + 18 ? Math.sin(((q - a) / 18) * Math.PI) * 220 : 0), 0);
  return (
    <Tela bg={f < 115 ? '#5EC7F8' : '#1B1B3A'}><Svg s={{ shapeRendering: 'crispEdges' }}>{f < 115 ? <>
      {n(3).map((i) => { const a = passo(((i * 460 - f * 4 + 2600) % 1500) - 200, U); return <g key={i} fill="#fff" transform={`translate(${a} ${180 + i * 130})`}><rect width={U * 10} height={U * 3} y={U * 2} /><rect x={U * 2} width={U * 5} height={U * 2} /></g>; })}
      {n(8).map((i) => <rect key={i} x={i * 144} y={1330 - passo(r(i) * 260, U)} width={144} height={500} fill={i % 2 ? '#3FA95C' : '#4DC06C'} />)}
      <rect y={1566} width={1080} height={36} fill="#8BE04E" /><rect y={1602} width={1080} height={400} fill="#8A5A2B" />{n(30).map((i) => <rect key={i} x={((i * 137 - passo(f * 6, U)) % 1080 + 1080) % 1080} y={1650 + (i % 5) * 54} width={36} height={18} fill="#6B4320" />)}
      <g transform={`translate(${x} ${1566 - HEROI.length * U * 1.4 - passo(pula, U)}) scale(1.4)`}>{HEROI.map((l, j) => [...l].map((c, i) => c !== '0' && <rect key={`${i}${j}`} x={i * U + (j === 9 && q % 6 ? (i < 4 ? U : -U) : 0)} y={j * U} width={U + 0.5} height={U + 0.5} fill={['', '#1B1B3A', '#FFD2A6', L, '#2E5BFF'][+c]} />))}</g>
      {[280, 560, 820].map((a, i) => x + 90 < a && <rect key={i} x={a - Math.abs(Math.cos(q / 6)) * 27} y={1230 - (i % 2) * 90} width={Math.abs(Math.cos(q / 6)) * 54 + 6} height={72} fill="#FFD23F" stroke="#B57A00" strokeWidth={9} />)}
      {f < 55 ? <><Pix t="SEU" x={216} y={420} s={38} c="#1B1B3A" g={q + 6} /><Pix t="VIDEO" x={108} y={680} s={30} c="#1B1B3A" g={q + 2} /><rect x={108 + 6 * 30 + 72} y={626} width={46} height={26} fill="#1B1B3A" opacity={q > 6 ? 1 : 0} /></> : <><Pix t="FEITO" x={108} y={420} s={30} c="#1B1B3A" g={q - 54} /><Pix t="POR IA" x={72} y={680} s={27} c="#1B1B3A" g={q - 62} /></>}</>
      : <>{n(50).map((i) => <rect key={i} x={passo(r(i) * 1080, 18)} y={passo(r(i + 70) * 1920, 18)} width={9} height={9} fill="#fff" opacity={(q / 3 + i) % 5 < 3 ? 0.8 : 0.2} />)}{pontosDaMarca(24, 17).map(([a, b], i) => { const g = v(q, 115 + (i % 23), 127 + (i % 23)); return <rect key={i} x={540 + passo(a * 14.5, 30)} y={700 + passo(b * 14.5, 30) - passo((1 - g) * 900, 30)} width={31} height={31} fill={i % 7 ? L : '#E6FF8A'} opacity={g > 0 ? 1 : 0} />; })}
        <Pix t="FUSE" x={190} y={1070} s={30} c={W} g={q - 132} /><Pix t="MOTION" x={120} y={1270} s={24} c={W} g={q - 138} /></>}</Svg>
      <De f={f} a={150}>{() => f % 20 < 14 && <Meio s={{ justifyContent: 'flex-end', paddingBottom: 250 }}><Site t={54} c={L} /></Meio>}</De></Tela>
  );
};

const Riso: Cena = ({ f }) => {
  const q = passo(f, 3), t = f < 55 ? 0 : f < 115 ? 1 : 2, g = q - [0, 54, 114][t], A = '#FF4B6E', B = '#0A7BFF', C = '#B8E600', dx = 10 + Math.sin(q) * 3;
  const cam = (c: string, x: number, y: number, k: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', transform: `translate(${x}px,${y}px)`, color: c }}>{k}</div>;
  const txt = ['SEU\nVÍDEO', 'FEITO\nPOR IA'][t], T = <Meio><div style={{ ...Anton, whiteSpace: 'pre', textAlign: 'center', fontSize: t ? 400 : 470, transform: `scale(${mola(g, -2)})` }}>{txt}</div></Meio>;
  return (
    <Tela bg="#F6EFDF">
      {cam(C, -dx, dx, <Svg>{t === 2 ? <circle cx={540} cy={800} r={480 * mola(g, 0)} fill={C} /> : <><circle cx={t ? 300 : 780} cy={560} r={360 * mola(g, 0)} fill={C} /><rect x={0} y={1330} width={1080 * v(g, 4, 24)} height={420} fill={C} /></>}</Svg>)}
      {cam(A, dx, -dx, t < 2 ? <><div style={{ position: 'absolute', inset: 0, background: `radial-gradient(${A} 32%, transparent 36%) 0 0/26px 26px`, clipPath: `circle(${30 * mola(g, 4)}% at ${t ? 70 : 28}% 74%)` }} />{T}</> : <Meio s={{ paddingBottom: 300 }}><Marca w={560} c={A} s={{ transform: `rotate(${(1 - mola(g)) * 30}deg)` }} /></Meio>)}
      {cam(B, -dx * 0.7, 0, t < 2 ? <><Svg>{n(9).map((i) => <path key={i} d={`M-20 ${190 + i * 30}Q270 ${130 + i * 30} 540 ${190 + i * 30}T1100 ${190 + i * 30}`} fill="none" stroke={B} strokeWidth={9} strokeDasharray="1300" strokeDashoffset={v(g, i, 22 + i, 1300, 0)} />)}</Svg><div style={{ opacity: 0.9 }}>{T}</div></> : <><Meio s={{ paddingBottom: 300 }}><Marca w={560} c={B} /></Meio><Meio s={{ paddingTop: 760, gap: 40 }}><Nome t={185} c={B} s={{ opacity: g > 12 ? 1 : 0 }} /><Site t={54} c={B} s={{ opacity: g > 20 ? 1 : 0 }} /></Meio></>)}
      <Grao f={q} o={0.6} modo="multiply" /></Tela>
  );
};

const MeioTom: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t];
  return (
    <Tela bg={W}><div style={{ position: 'absolute', inset: 0, filter: 'contrast(22)', background: '#fff' }}><div style={{ position: 'absolute', inset: 0, filter: 'blur(7px)' }}>
      <Tela bg={`radial-gradient(circle at ${50 + Math.sin(f / 14) * 40}% ${40 + Math.cos(f / 17) * 35}%, #555, #aaa 35%, #fff 62%)`} />
      <Meio>{t < 2 ? <div style={{ ...Anton, fontSize: t ? 400 : 470, textAlign: 'center', color: '#000', transform: `scale(${1.5 - 0.5 * mola(g)})` }}>{t ? <>FEITO<br />POR IA</> : <>SEU<br />VÍDEO</>}</div> : <Marca w={760 * mola(g)} c="#000" s={{ marginBottom: 360 }} />}</Meio></div>
      <Tela s={{ background: 'radial-gradient(#000, #fff) 0 0/30px 30px', mixBlendMode: 'screen', opacity: 0.62, transform: 'rotate(18deg) scale(1.6)' }} /></div>
      <Tela bg={t === 1 ? '#FF5A1F' : L} s={{ mixBlendMode: 'multiply' }} />
      {t === 2 && <Meio s={{ paddingTop: 760, gap: 36 }}><Nome t={165} c={L} s={{ background: K, padding: '24px 44px 34px 36px', transform: `scaleX(${v(g, 10, 24)})` }} /><Site t={54} c={K} s={{ background: W, padding: '16px 30px', opacity: v(g, 20, 30) }} /></Meio>}</Tela>
  );
};

const Ascii: Cena = ({ f }) => {
  const q = passo(f, 2), col = 45, lin = 62, rampa = ' .:-=+*#%@', logo = new Set(pontosDaMarca(37, 20).map(([a, b]) => `${Math.round((a + 25) / 50 * 37 - 0.5)},${Math.round((b + 18) / 36 * 20 - 0.5)}`));
  const z = f >= 115 ? v(f, 115, 138) : 0;
  return (
    <Tela bg="#030602"><div style={{ position: 'absolute', inset: 0, ...Mono, fontSize: 39, lineHeight: '31px', letterSpacing: '0.6px', color: L, whiteSpace: 'pre', textShadow: `0 0 12px ${L}99` }}>{n(lin).map((j) => <div key={j}>{n(col).map((i) => {
      const x = (i - col / 2) / 10, y = (j - lin / 2) / 14, p = Math.sin(x * 2 + q / 9) + Math.sin(y * 3 - q / 7) + Math.sin((x + y) * 2 + q / 11) + Math.sin(Math.hypot(x, y) * 4 - q / 5);
      const eh = logo.has(`${i - 4},${j - 14}`); let k = (p + 4) / 8; if (z > 0) k = eh && r(i * 50 + j) < z * 1.2 ? 0.98 : k * (1 - z * 0.95); else if (j > 25 && j < 37) k *= 0.12;
      return rampa[Math.min(9, Math.max(0, Math.floor(k * 10)))]; }).join('')}</div>)}</div>
      {f < 115 ? <Meio><div style={{ ...Mono, fontWeight: 800, fontSize: f < 55 ? 180 : 138, color: '#F1FFD0', textShadow: `0 0 40px ${L}` }}>{(f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA').slice(0, Math.floor((f < 55 ? f + 8 : f - 53) / 2))}<span style={{ opacity: f % 12 < 7 ? 1 : 0 }}>█</span></div></Meio> : <Meio s={{ paddingTop: 480, gap: 40 }}><Nome t={170} c="#F1FFD0" s={{ opacity: v(f, 130, 142) }} /><Site t={54} c={L} s={{ opacity: v(f, 140, 150) }} /></Meio>}
      <Tela bg="repeating-linear-gradient(0deg, #0006 0 3px, transparent 3px 7px)" /><Tela bg="radial-gradient(circle, transparent 55%, #000c)" /></Tela>
  );
};

const Y2k: Cena = ({ f }) => {
  const cr = 'linear-gradient(170deg, #fff 5%, #b7c4d8 25%, #5d6c86 44%, #f4f8ff 50%, #8796b3 62%, #fff 82%, #6d7c97)';
  const T: React.CSSProperties = { ...Inter, fontWeight: 900, fontStyle: 'italic', background: cr, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 3px #22305a) drop-shadow(0 8px 0 #2b3a63) drop-shadow(0 22px 26px #0a1a4a88)', padding: '20px 50px' };
  const estrela = (x: number, y: number, s: number, i: number) => <path key={i} d="M0 -100Q10 -10 100 0 10 10 0 100 -10 10 -100 0 -10 -10 0 -100Z" fill="#fff" transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * Math.abs(Math.sin(f / 9 + i)))}) rotate(${f * 1.4})`} />;
  return (
    <Tela bg="linear-gradient(160deg, #B9E6FF, #7E9BFF 40%, #E7B7FF 75%, #D7FF7A)"><Svg>{n(5).map((i) => <ellipse key={i} cx={540} cy={960} rx={(260 + i * 110) * mola(f, i * 3 - 4)} ry={(110 + i * 60) * mola(f, i * 3 - 4)} fill="none" stroke="#fff" strokeWidth={6} opacity={0.5 - i * 0.06} transform={`rotate(${f * (i % 2 ? 1.6 : -1.2) + i * 36} 540 960)`} />)}
      {n(7).map((i) => { const x = 150 + r(i) * 800, y = 200 + r(i + 20) * 1500 + Math.sin(f / 15 + i * 2) * 60, R = 50 + r(i + 30) * 90; return <g key={i}><circle cx={x} cy={y} r={R} fill="#ffffff44" stroke="#fff" strokeWidth={4} /><ellipse cx={x - R * 0.3} cy={y - R * 0.4} rx={R * 0.35} ry={R * 0.2} fill="#fff" transform={`rotate(-30 ${x - R * 0.3} ${y - R * 0.4})`} /></g>; })}{estrela(200, 430, 1.2, 0)}{estrela(900, 1400, 1.6, 1)}{estrela(830, 360, 0.7, 2)}{estrela(220, 1560, 0.9, 3)}</Svg>
      {f < 115 ? <Meio><div style={{ ...T, fontSize: f < 55 ? 380 : 300, textAlign: 'center', lineHeight: 0.95, transform: `perspective(1400px) rotateY(${v(f, f < 55 ? -6 : 55, f < 55 ? 18 : 78, -80, Math.sin(f / 12) * 10)}deg) scale(${mola(f, f < 55 ? -4 : 55)})` }}>{f < 55 ? <>seu<br />vídeo</> : <>feito<br />por IA</>}</div></Meio>
        : <Meio s={{ gap: 30 }}><svg width={520} viewBox="0 0 50 36" style={{ overflow: 'visible', filter: 'drop-shadow(0 .3px 0 #33415e) drop-shadow(0 2px 2px #0a1a4a88)', transform: `rotate(${(1 - mola(f, 115)) * 90}deg) scale(${mola(f, 115)})` }}><defs><linearGradient id="cr2" x2=".3" y2="1"><stop stopColor="#fff" /><stop offset=".3" stopColor="#a5b4cc" /><stop offset=".48" stopColor="#55647f" /><stop offset=".54" stopColor="#fff" /><stop offset=".8" stopColor="#8fa0bd" /><stop offset="1" stopColor="#fff" /></linearGradient></defs><path d={FAIXA1} fill="url(#cr2)" /><path d={FAIXA2} fill="url(#cr2)" /></svg><Nome t={176} c="#1a2a66" s={{ opacity: v(f, 124, 136) }} /><Site t={50} c="#1a2a66" s={{ background: '#ffffffb0', borderRadius: 50, padding: '18px 36px', opacity: v(f, 134, 146) }} /></Meio>}</Tela>
  );
};

const Anos70: Cena = ({ f }) => {
  const c = ['#E4572E', '#F3A712', '#F6E27F', '#669B3C', '#1F5C52'], t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], z = v(g, -4, 26, 0, 1, vaivem);
  return (
    <Tela bg="#3B1F14"><Svg s={{ fill: 'none', strokeWidth: 62 }}>{c.map((k, i) => t === 0 ? <path key={i} d={`M-60 ${1500 - i * 60}H${420 - i * 0}A${260 + i * 60} ${260 + i * 60} 0 0 0 ${680 + i * 60} ${1240}V-80`} stroke={k} strokeDasharray="3200" strokeDashoffset={3200 * (1 - v(g, -8 + i * 2, 26 + i * 2, 0, 1, vaivem))} /> : t === 1 ? <circle key={i} cx={540} cy={1920} r={(1400 - i * 170) * z} fill={k} stroke="none" /> : <circle key={i} cx={540} cy={800} r={Math.max(1, (1300 - i * 190) * z)} fill={k} stroke="none" />)}{t === 2 && <circle cx={540} cy={800} r={390 * z} fill="#3B1F14" stroke="none" />}</Svg>
      {t < 2 ? <div style={{ position: 'absolute', left: 0, right: 0, top: t ? 200 : 300, paddingLeft: t ? 0 : 70, textAlign: t ? 'center' : 'left', ...Inter, fontWeight: 900, fontSize: t ? 300 : 270, letterSpacing: '-.07em', lineHeight: 0.92, color: '#FBF1D3', textShadow: '10px 10px 0 #3B1F14', transform: `translateY(${(1 - mola(g, -2)) * 300}px)` }}>{t ? <>feito<br />por IA</> : <>seu<br />vídeo</>}</div>
        : <><Meio s={{ paddingBottom: 320 }}><Marca w={420} c="#FBF1D3" s={{ transform: `scale(${mola(g, 6)})` }} /></Meio><Meio s={{ paddingTop: 1180, gap: 34 }}><Nome t={165} c="#FBF1D3" s={{ background: '#3B1F14', padding: '26px 44px', borderRadius: 60, opacity: v(g, 12, 24) }} /><Site t={54} c="#3B1F14" s={{ background: '#FBF1D3', padding: '16px 34px', borderRadius: 60, opacity: v(g, 20, 32) }} /></Meio></>}<Grao f={passo(f, 2)} o={0.35} modo="multiply" /></Tela>
  );
};

const FilmeAntigo: Cena = ({ f }) => {
  const q = passo(f, 2), cont = f < 36, a = (f % 12) / 12, c = '#1c1712', num = 3 - Math.floor(f / 12);
  return (
    <Tela bg={c}><div style={{ position: 'absolute', inset: 0, background: '#D9CBA8', transform: `translate(${r(q, -5, 5)}px,${r(q + 1, -9, 9)}px)`, filter: `brightness(${r(q + 2, 0.88, 1.08)})` }}>
      {cont ? <Svg s={{ stroke: c, strokeWidth: 8, fill: 'none' }}><path d={`M540 960L540 -600A1560 1560 0 ${a > 0.5 ? 1 : 0} 1 ${540 + Math.sin(a * 6.283) * 1560} ${960 - Math.cos(a * 6.283) * 1560}Z`} fill="#0003" stroke="none" /><path d="M540 0V1920M0 960H1080" /><circle cx={540} cy={960} r={330} /><circle cx={540} cy={960} r={390} /><text x={540} y={1150} textAnchor="middle" fontFamily="Anton" fontSize={520} fill={c} stroke="none">{num}</text></Svg>
        : <><div style={{ position: 'absolute', inset: 70, border: `10px solid ${c}`, borderRadius: 30 }} /><div style={{ position: 'absolute', inset: 96, border: `4px solid ${c}`, borderRadius: 18 }} />
          {f < 115 ? <Meio s={{ gap: 40 }}><Svg>{n(40).map((i) => <path key={i} d="M540 960V-400" stroke={c} strokeWidth={5} opacity={0.12} transform={`rotate(${i * 9 + f * 0.3} 540 960)`} />)}</Svg><div style={{ ...Anton, fontSize: f < 70 ? 350 : 310, color: c, textAlign: 'center' }}>{f < 70 ? <>SEU<br />VÍDEO</> : <>FEITO<br />POR IA</>}</div></Meio> : <Fecho g={passo(f - 115, 2)} c={c} c2={c} />}</>}</div>
      <Svg>{n(5).map((i) => <path key={i} d={`M${r(passo(f, 4) + i * 7) * 1080} 0v1920`} stroke={i % 2 ? '#fff' : '#000'} strokeWidth={3} opacity={0.35} />)}{n(16).map((i) => <circle key={i} cx={r(q * 3 + i) * 1080} cy={r(q * 5 + i) * 1920} r={2 + r(q + i) * 9} fill="#000" opacity={0.6} />)}</Svg><Tela bg="radial-gradient(circle, transparent 45%, #000b)" /><Grao f={q} o={0.5} /></Tela>
  );
};

export default { synthwave: Synthwave, vhs: Vhs, 'pixel-art': PixelArt, risografia: Riso, 'meio-tom': MeioTom, ascii: Ascii, 'y2k-cromado': Y2k, 'anos-70': Anos70, 'filme-antigo': FilmeAntigo } as Record<string, Cena>;
