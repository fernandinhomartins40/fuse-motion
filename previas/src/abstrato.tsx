import React from 'react';
import { Anton, Cena, De, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, W, mola, n, passo, pontosDaMarca, r, v, vaivem } from './lib';

const Liquido: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, o = t === 1 ? K : L, b = t === 1 ? L : '#15081f', g = f - [0, 55, 115][t];
  const onda = v(f, 40, 66, 2200, -500, vaivem), onda2 = v(f, 100, 126, 2200, -500, vaivem);
  const pingos = n(9).map((i) => ({ x: 540 + r(i, -380, 380), y: 960 + r(i + 20, -560, 560) + Math.sin(f / 11 + i) * 90, R: r(i + 40, 60, 170) * mola(g, i * 1.5 - 6, 8) }));
  return (
    <Tela bg={b}><svg width="0" height="0" style={{ position: 'absolute' }}><filter id="goo" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceGraphic" stdDeviation="26" result="d" /><feColorMatrix in="d" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 30 -13" result="g" /><feGaussianBlur in="g" stdDeviation="10" result="h" /><feSpecularLighting in="h" surfaceScale="14" specularConstant="1.1" specularExponent="26" lightingColor="#fff" result="s"><fePointLight x="250" y="-200" z="700" /></feSpecularLighting><feComposite in="s" in2="g" operator="in" result="s2" /><feMerge><feMergeNode in="g" /><feMergeNode in="s2" /></feMerge></filter></svg>
      {t < 2 && <div style={{ position: 'absolute', inset: 0, filter: 'url(#goo)' }}><Svg>{pingos.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.R} fill={o} />)}<circle cx={540 + Math.sin(f / 9) * 60} cy={960} r={400 * mola(g, -4, 7)} fill={o} /></Svg></div>}
      {t === 2 && <div style={{ position: 'absolute', inset: 0, filter: 'url(#goo)' }}><Svg>{pontosDaMarca(12, 9).map(([x, y], i) => { const e = v(g, i % 12, 22 + (i % 12)); return <circle key={i} cx={540 + x * 13 * e + r(i, -500, 500) * (1 - e)} cy={720 + y * 13 * e + r(i + 60, -800, 800) * (1 - e)} r={40} fill={L} />; })}<circle cx={360} cy={930 + v(g, 34, 60, 0, 900, (x) => x * x)} r={34} fill={L} /></Svg></div>}
      {t < 2 && <Meio><div style={{ ...Inter, fontWeight: 900, fontSize: t ? 175 : 190, textAlign: 'center', color: t ? L : '#15081f', transform: `scale(${mola(g, 4, 8)})` }}>{t ? <>feito<br />por IA</> : <>seu<br />vídeo</>}</div></Meio>}
      {t === 2 && <Meio s={{ paddingTop: 560, gap: 40 }}><Nome s={{ opacity: v(g, 20, 32) }} /><Site s={{ opacity: v(g, 28, 40) }} /></Meio>}
      <Svg>{[[onda, L], [onda2, '#15081f']].map(([y, c], k) => +y > -500 && +y < 2200 && <path key={k} d={`M0 ${+y + 2600}V${y}${n(12).map((i) => `Q${i * 90 + 45} ${+y + (i % 2 ? 130 : -130) * Math.cos(f / 6 + i)} ${(i + 1) * 90} ${+y + Math.sin(f / 5 + i) * 40}`).join('')}V${+y + 2600}Z`} fill={c as string} opacity={k === 0 ? (f < 56 ? 1 : 0) : f < 116 ? 1 : 0} />)}</Svg></Tela>
  );
};

const Bauhaus: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], R = '#E2382C', A = '#1F4FD8', Y = '#F7C325', P = '#F3EAD7';
  const sc = (i: number) => mola(g, i * 4 - 6, 15, 170);
  return (
    <Tela bg={t === 1 ? Y : P}><Svg>{t === 0 ? <><circle cx={700} cy={520} r={380 * sc(0)} fill={R} /><rect x={0} y={960} width={540 * sc(1)} height={540} fill={A} /><path d="M540 960H1080L540 1500Z" fill={K} transform={`translate(${(1 - sc(2)) * 800} 0)`} />{n(5).map((i) => <rect key={i} x={60 + i * 60} y={120} width={30} height={620 * sc(i * 0.5 + 1)} fill={K} />)}<rect x={0} y={1500} width={1080} height={420} fill={Y} transform={`translate(0 ${(1 - sc(1.5)) * 500})`} /></>
      : t === 1 ? <><path d="M0 0H540A540 540 0 0 1 0 540Z" fill={A} transform={`rotate(${(1 - sc(0)) * 90} 0 0)`} /><path d="M1080 540A540 540 0 0 0 540 1080H1080Z" fill={R} transform={`rotate(${(1 - sc(1)) * -90} 1080 1080)`} /><circle cx={270} cy={810} r={200 * sc(2)} fill={K} /><circle cx={270} cy={810} r={90 * sc(3)} fill={L} /><rect x={0} y={1180} width={1080 * sc(1.5)} height={740} fill={K} /></>
        : <>{[[0, 0, R], [540, 0, Y], [0, 1380, A], [540, 1380, L]].map(([x, y, c], i) => <rect key={i} x={+x + 270 - 270 * sc(i * 0.5)} y={+y + 270 - 270 * sc(i * 0.5)} width={540 * sc(i * 0.5)} height={540 * sc(i * 0.5)} fill={c as string} />)}<circle cx={270} cy={270} r={180 * sc(2)} fill={P} /><path d="M540 540L1080 0V540Z" fill={K} /><circle cx={810} cy={1650} r={180 * sc(3)} fill={K} /></>}</Svg>
      {t < 2 ? <div style={{ position: 'absolute', left: 60, top: t ? 1260 : 1540, ...Inter, fontWeight: 900, fontSize: t ? 240 : 180, lineHeight: 0.95, color: t ? P : K, transform: `translateY(${(1 - mola(g, 4, 16)) * 500}px)` }}>{t ? <>feito<br />por IA</> : <>seu<br />vídeo</>}</div>
        : <Meio s={{ gap: 30 }}><Marca w={300} c={K} s={{ transform: `scale(${sc(1)})` }} /><Nome t={170} c={K} /><Site t={48} c={K} /></Meio>}<Grao f={0} o={0.2} modo="multiply" /></Tela>
  );
};

const Hud: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], c = '#C6FF00', gl = g < 6 ? r(f) * 60 - 30 : 0;
  return (
    <Tela bg="radial-gradient(circle at 50% 45%, #10210c, #020402 75%)"><div style={{ position: 'absolute', left: -700, right: -700, top: 1150, height: 1500, background: `repeating-linear-gradient(0deg, ${c}55 0 3px, transparent 3px 110px), repeating-linear-gradient(90deg, ${c}55 0 3px, transparent 3px 110px)`, backgroundPositionY: `${f * 8}px`, transform: 'perspective(700px) rotateX(64deg)', transformOrigin: '50% 0', WebkitMaskImage: 'linear-gradient(transparent, #000 40%)' }} />
      <Svg s={{ fill: 'none', stroke: c, filter: `drop-shadow(0 0 14px ${c})` }}><g transform="translate(540 860)">{[460, 420, 330].map((R, i) => <circle key={i} r={R * mola(f, i * 3 - 5, 14)} strokeWidth={[4, 26, 5][i]} strokeDasharray={['40 12', '4 22', '520 160'][i]} transform={`rotate(${f * [0.8, -1.4, 2.6][i]})`} opacity={[0.9, 0.5, 1][i]} />)}
        {[0, 90, 180, 270].map((a) => <path key={a} d={`M-190 -${300 - v(g, 0, 10, 0, 60)}H-260V-230`} transform={`rotate(${a})`} strokeWidth={9} />)}</g>
        <path d={`M60 ${(f * 26) % 1920}H1020`} strokeWidth={4} opacity={0.6} /><path d={`M60 1700${n(60).map((i) => `L${60 + i * 16.3} ${1700 + Math.sin(i * 0.8 + f / 2) * r(i + passo(f, 4)) * 60}`).join('')}`} strokeWidth={5} /></Svg>
      <div style={{ position: 'absolute', left: 60, top: 90, ...Mono, fontSize: 34, color: c, whiteSpace: 'pre', lineHeight: 1.5 }}>{`FUSE-OS 1.0\nALVO: ${['SEU VÍDEO', 'PROCESSANDO', 'TRAVADO'][t]}\nX ${(r(passo(f, 3)) * 999).toFixed(1)}  Y ${(r(passo(f, 3) + 9) * 999).toFixed(1)}`}</div>
      <div style={{ position: 'absolute', right: 60, top: 90, ...Mono, fontSize: 34, color: c, textAlign: 'right', whiteSpace: 'pre', lineHeight: 1.5 }}>{n(5).map(() => '').join('')}{`REC ${f % 20 < 12 ? '●' : '○'}\n${Math.floor(v(f, 0, 110, 0, 100, (x) => x))}%`}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 860, transform: `translate(${gl}px,-50%)`, textAlign: 'center' }}>{t < 2 ? [['#ff2d6f', -9], ['#22e0ff', 9], [W, 0]].map(([k, x], i) => <div key={i} style={{ ...Anton, position: i < 2 ? 'absolute' : 'relative', inset: 0, fontSize: t ? 230 : 260, color: k as string, mixBlendMode: i < 2 ? 'screen' : undefined, transform: `translateX(${+x * (1 + Math.abs(gl) / 8)}px)`, opacity: i < 2 ? 0.8 : 1 }}>{t ? <>FEITO<br />POR IA</> : <>SEU<br />VÍDEO</>}</div>) : <Marca w={400} c={c} s={{ filter: `drop-shadow(0 0 40px ${c})`, transform: `scale(${mola(g)})` }} />}</div>
      {t === 2 && <Meio s={{ paddingTop: 1010, gap: 30 }}><Nome t={160} s={{ opacity: g > 10 && g % 5 !== 2 ? 1 : g > 24 ? 1 : 0.2 }} /><Site t={50} c={c} s={{ opacity: v(g, 18, 28) }} /></Meio>}<Tela bg="repeating-linear-gradient(0deg, #0005 0 3px, transparent 3px 7px)" /></Tela>
  );
};

const Gradiente: Cena = ({ f }) => {
  const m: [string, number, number, number, number][] = [['#D8FF3E', 20, 20, 23, 1300], ['#FF7A45', 85, 30, 19, 1100], ['#7C5CFF', 20, 80, 27, 1300], ['#19D3C5', 85, 85, 21, 1200], ['#FFF3B0', 50, 50, 17, 800]];
  return (
    <Tela bg="#FFB36B"><div style={{ position: 'absolute', inset: 0, filter: 'saturate(1.2)' }}>{m.map(([c, x, y, q, s], i) => <div key={i} style={{ position: 'absolute', left: `${x + Math.sin(f / q + i * 2) * 26}%`, top: `${y + Math.cos(f / q + i) * 22}%`, width: s * 1.4, height: s * 1.4, marginLeft: -s * 0.7, marginTop: -s * 0.7, borderRadius: '50%', background: `radial-gradient(closest-side, ${c}, ${c}00)` }} />)}</div>
      {f < 115 ? <De f={f} a={f < 55 ? 0 : 55}>{(g) => <Meio>{(f < 55 ? ['Seu', 'vídeo'] : ['Feito', 'por IA']).map((p, i) => <div key={p} style={{ overflow: 'hidden', padding: '0 30px 40px', marginTop: -20 }}><div style={{ ...Inter, fontWeight: 600, letterSpacing: '-.065em', fontSize: f < 55 ? 370 : 330, color: '#17120b', transform: `translateY(${v(g, i * 4 - 8, 18 + i * 4, 110, 0)}%)` }}>{p}</div></div>)}</Meio>}</De> : <Fecho g={f - 115} c="#17120b" c2="#17120b" />}<Grao f={f} o={0.45} /></Tela>
  );
};

const Truchet: Cena = ({ f }) => {
  const s = 180, t = f < 115;
  return (
    <Tela bg={K}><Svg>{n(11).flatMap((j) => n(6).map((i) => { const k = i + j * 6, gira = [0, 40, 84, 112].reduce((a, q) => a + (r(k + q * 13) > 0.35 ? v(f, q + (i + j) * 1.1 - 6, q + (i + j) * 1.1 + 12, 0, 90, vaivem) : 0), 0), c = (i + j) % 2; return <g key={k} transform={`translate(${i * s + 90} ${j * s + 60}) rotate(${(r(k) > 0.5 ? 90 : 0) + gira})`}><rect x={-90.5} y={-90.5} width={181} height={181} fill={c ? L : '#15181b'} /><path d="M-90 -30A60 60 0 0 0 -30 -90H30A120 120 0 0 1 -90 30ZM90 30A60 60 0 0 0 30 90H-30A120 120 0 0 1 90 -30Z" fill={c ? '#15181b' : L} /></g>; }))}</Svg>
      {t ? <Meio><div style={{ background: f < 55 ? W : K, color: f < 55 ? K : L, padding: '50px 60px', textAlign: 'center', ...Anton, fontSize: f < 55 ? 330 : 300, transform: `scale(${mola(f, f < 55 ? -2 : 55)})` }}>{f < 55 ? <>SEU<br />VÍDEO</> : <>FEITO<br />POR IA</>}</div></Meio> : <Meio><div style={{ width: 1000, height: 900, background: K, position: 'relative', transform: `scale(${mola(f, 115, 15)})` }}><Fecho g={f - 117} w={290} /></div></Meio>}</Tela>
  );
};

const Caleidoscopio: Cena = ({ f }) => {
  const fora = v(f, 112, 132), P = ['#C6FF00', '#FF4FA3', '#22C7FF', '#FFC83D', '#7A4DFF'];
  return (
    <Tela bg="#12061f"><Svg><g transform={`translate(540 960) rotate(${f * 1.1}) scale(${1 + fora * 0.5})`}><defs><clipPath id="fatia"><path d="M0 0L1300 0L1126 650Z" /></clipPath></defs>{n(12).map((i) => <g key={i} transform={`rotate(${i * 30}) ${i % 2 ? 'scale(1 -1) rotate(-30)' : ''}`} clipPath="url(#fatia)">{n(13).map((k) => { const d = 60 + k * 95 + Math.sin(f / 13 + k) * 50, a = 15 + Math.sin(f / 17 + k * 1.3) * 16; const x = Math.cos((a * Math.PI) / 180) * d, y = Math.sin((a * Math.PI) / 180) * d; return k % 3 === 0 ? <circle key={k} cx={x} cy={y} r={70 + k * 6} fill={P[k % 5]} /> : k % 3 === 1 ? <rect key={k} x={x - 60} y={y - 60} width={120 + k * 6} height={120 + k * 6} fill={P[k % 5]} transform={`rotate(${f * 3 + k * 20} ${x} ${y})`} /> : <path key={k} d={`M${x} ${y - 90}L${x + 90} ${y + 70}H${x - 90}Z`} fill={P[k % 5]} transform={`rotate(${-f * 2} ${x} ${y})`} />; })}</g>)}</g>
      <circle cx={540} cy={960} r={f < 115 ? 340 : 340 + fora * 1200} fill="#12061f" /></Svg>
      {f < 115 ? <Meio><div style={{ ...Inter, fontWeight: 900, fontSize: f < 55 ? 220 : 185, color: W, textAlign: 'center', lineHeight: 0.95, transform: `scale(${mola(f, f < 55 ? -2 : 55)}) rotate(${(1 - mola(f, f < 55 ? -2 : 55)) * 90}deg)` }}>{f < 55 ? <>seu<br />vídeo</> : <>feito<br />por IA</>}</div></Meio> : <Fecho g={f - 118} />}</Tela>
  );
};

const Osciloscopio: Cena = ({ f }) => {
  const c = '#9CFF57', liss = (a: number, b: number, d: number, R: number) => 'M' + n(260).map((i) => { const q = (i / 259) * Math.PI * 2; return `${(540 + Math.sin(a * q + d) * R).toFixed(1)} ${(960 + Math.sin(b * q) * R * 1.25).toFixed(1)}`; }).join('L');
  const on = 'M' + n(200).map((i) => { const x = i * 5.5 - 10, e = Math.exp(-(((i - 100) / 60) ** 2)); return `${x} ${(960 + Math.sin(i / 5 + f / 2) * Math.sin(i / 17 - f / 6) * 420 * e * mola(f, -4)).toFixed(1)}`; }).join('L');
  return (
    <Tela bg="#04100a"><Svg s={{ fill: 'none' }}><g stroke="#9CFF5722" strokeWidth={3}>{n(9).map((i) => <path key={i} d={`M${i * 135} 0V1920`} />)}{n(15).map((i) => <path key={i} d={`M0 ${i * 135 + 15}H1080`} />)}</g><g stroke={c} strokeWidth={7} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px ${c}) drop-shadow(0 0 40px ${c})` }}>
      {f < 55 ? [0, 3, 6].map((d) => <path key={d} d={on} opacity={1 - d / 8} transform={`translate(0 ${d * 5})`} />) : f < 115 ? n(4).map((i) => <path key={i} d={liss(3, 2 + (f > 85 ? 2 : 0), (f - i * 1.5) / 11, 400)} opacity={1 - i * 0.24} />) : <g transform="translate(190 450) scale(14)" strokeWidth={0.5}>{[FAIXA1, FAIXA2].map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray="1 2" strokeDashoffset={v(f, 115 + i * 5, 138 + i * 5, 1, 0)} fill={c} fillOpacity={v(f, 140, 156, 0, 0.35)} />)}</g>}</g></Svg>
      {f < 115 ? <div style={{ position: 'absolute', left: 0, right: 0, top: f < 55 ? 280 : 860, textAlign: 'center', ...Mono, fontWeight: 800, letterSpacing: '-.06em', fontSize: f < 55 ? 190 : 140, color: '#E9FFD9', textShadow: `0 0 34px ${c}`, background: f < 55 ? undefined : '#04100acc', opacity: r(f) > 0.06 ? 1 : 0.4 }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div> : <Meio s={{ paddingTop: 520, gap: 40 }}><Nome c="#E9FFD9" s={{ textShadow: `0 0 40px ${c}`, opacity: v(f, 134, 146) }} /><Site c={c} s={{ opacity: v(f, 142, 154) }} /></Meio>}<Tela bg="radial-gradient(circle, transparent 50%, #000c)" /></Tela>
  );
};

const GradePontos: Cena = ({ f }) => {
  const col = 18, lin = 32, marca = new Set(pontosDaMarca(16, 12).map(([x, y]) => `${Math.round((x + 25) / 50 * 16 - 0.5) + 1},${Math.round((y + 18) / 36 * 12 - 0.5) + 6}`)), z = v(f, 112, 132);
  return (
    <Tela bg={W}><Svg>{n(lin).flatMap((j) => n(col).map((i) => { const x = 30 + i * 60, y = 30 + j * 60, d = Math.hypot(i - 8.5, j - 15.5), w = (Math.sin(d * 0.75 - f / 4.5) + 1) / 2, w2 = (Math.sin(i * 0.6 + f / 5) + Math.cos(j * 0.5 - f / 6) + 2) / 4, k = f < 55 ? w : w2, mk = marca.has(`${i},${j}`); const texto = f < 115 && j > 11 && j < 20; const R = (4 + k * 24) * (texto ? 0.15 : 1) * (1 - z) + z * (mk ? 27 : 4); return <circle key={`${i}-${j}`} cx={x} cy={y} r={R} fill={z > 0.5 && mk ? '#8FC400' : k > 0.72 && !mk && z < 0.5 ? '#9BD400' : K} />; }))}</Svg>
      {f < 115 ? <Meio><div style={{ ...Anton, fontSize: f < 55 ? 300 : 245, color: K, transform: `scale(${mola(f, f < 55 ? -3 : 55)})` }}>{f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA'}</div></Meio> : <Meio s={{ paddingTop: 420, gap: 36 }}><div style={{ background: W, padding: '30px 46px', display: 'grid', justifyItems: 'center', gap: 34, opacity: v(f, 128, 138) }}><Nome t={170} c={K} /><Site t={54} c={K} /></div></Meio>}</Tela>
  );
};

const Glitch: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], forte = g < 9 || (g > 26 && g < 31) || (t < 2 && g > 49), q = passo(f, 2);
  const c = <>{t < 2 ? <Meio><div style={{ ...Inter, fontWeight: 900, fontSize: t ? 300 : 360, textAlign: 'center', lineHeight: 0.92 }}>{t ? <>feito<br />por IA</> : <>seu<br />vídeo</>}</div></Meio> : <Meio s={{ gap: 46 }}><Marca w={380} c="currentColor" /><Nome t={170} c="currentColor" /><Site t={50} c="currentColor" /></Meio>}</>;
  return (
    <Tela bg={forte && r(q) > 0.75 ? L : '#0A0A0C'}>{[['#FF0055', -1], ['#00E5FF', 1]].map(([k, s], i) => <div key={i} style={{ position: 'absolute', inset: 0, color: k as string, mixBlendMode: 'screen', transform: `translate(${+s * (forte ? 24 + r(q + i) * 30 : 6)}px,${forte ? r(q + 4, -14, 14) : 0}px)` }}>{c}</div>)}
      {n(14).map((i) => { const a = (i / 14) * 100, dx = forte && r(q * 3 + i) > 0.45 ? r(q * 5 + i, -190, 190) : 0; return <div key={i} style={{ position: 'absolute', inset: 0, color: i % 5 === 2 && forte ? L : W, clipPath: `inset(${a}% -30% ${100 - a - 7.2}% -30%)`, transform: `translateX(${dx}px)` }}>{c}</div>; })}
      {forte && n(9).map((i) => <div key={i} style={{ position: 'absolute', left: r(q + i * 3) * 900, top: r(q * 2 + i) * 1900, width: 80 + r(i + q) * 420, height: 12 + r(i * 2 + q) * 60, background: [L, '#FF0055', '#00E5FF', W][i % 4], mixBlendMode: 'difference' }} />)}<Tela bg="repeating-linear-gradient(0deg, #0004 0 3px, transparent 3px 8px)" /></Tela>
  );
};

const Memphis: Cena = ({ f }) => {
  const P = ['#FF6B9D', '#3DD6C4', '#FFD93D', '#6C4DFF', K], t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t];
  const fig = (i: number) => { const c = P[i % 5]; switch (i % 6) { case 0: return <path d="M-120 0L-72 -50 -24 0 24 -50 72 0 120 -50" fill="none" stroke={c} strokeWidth={24} />; case 1: return <circle r={70} fill="none" stroke={c} strokeWidth={30} />; case 2: return <path d="M0 -90L90 70H-90Z" fill={c} />; case 3: return <g fill={c}>{n(9).map((k) => <circle key={k} cx={(k % 3 - 1) * 50} cy={(Math.floor(k / 3) - 1) * 50} r={13} />)}</g>; case 4: return <path d="M-80 40A80 80 0 0 1 80 40Z" fill={c} />; default: return <path d="M-70 0H70M0 -70V70" stroke={c} strokeWidth={34} />; } };
  return (
    <Tela bg={['#FFF4E0', '#CFF7F0', L][t]}><Svg>{n(22).map((i) => { const e = mola(g, (i % 8) * 1.5 - 5, 8), lado = i % 2; const x = lado ? 560 + r(i + t * 40) * 480 : 40 + r(i + t * 40) * 480, y = i % 4 < 2 ? r(i + 70 + t * 9) * 560 + 60 : 1330 + r(i + 70 + t * 9) * 540; return <g key={i} transform={`translate(${x} ${y}) rotate(${r(i) * 360 + f * (i % 2 ? 1.4 : -1.4)}) scale(${e * (0.8 + r(i + 3) * 0.6)})`}>{fig(i + t)}</g>; })}</Svg>
      {t < 2 ? <Meio><div style={{ position: 'relative', background: '#fff', border: `14px solid ${K}`, padding: '50px 60px 70px', boxShadow: `34px 34px 0 ${P[t ? 0 : 3]}`, ...Inter, fontWeight: 900, fontSize: t ? 230 : 270, color: K, textAlign: 'center', lineHeight: 0.95, transform: `rotate(${t ? 5 : -5}deg) scale(${mola(g, -3, 8)})` }}>{t ? <>feito<br />por IA!</> : <>seu<br />vídeo</>}</div></Meio> : <Fecho g={g} c={K} c2={K} />}</Tela>
  );
};

const OpArt: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], a = t === 1 ? L : W;
  return (
    <Tela bg={a}><Svg>{t === 0 ? n(34).map((i) => { const R = ((i * 48 + f * 7) % 1632); return { R, i }; }).sort((x, y) => y.R - x.R).map(({ R, i }) => <ellipse key={i} cx={540 + Math.sin(R / 160 + f / 9) * 70} cy={960 + Math.cos(R / 190 + f / 11) * 90} rx={R} ry={R} fill={i % 2 ? K : a} />)
      : t === 1 ? n(40).map((i) => <path key={i} d={`M-20 ${i * 52 - 40}${n(28).map((k) => { const x = k * 42, d = Math.hypot(x - 540, i * 52 - 960); return `L${x} ${(i * 52 - 40 + Math.cos(d / 110 - f / 5) * 74 * Math.exp(-d / 800)).toFixed(1)}`; }).join('')}`} stroke={K} strokeWidth={26} fill="none" />)
        : <>{n(48).map((i) => <path key={i} d="M540 960L470 -900H610Z" fill={K} transform={`rotate(${i * 15 + f * 0.8} 540 960) scale(1)`} opacity={i < 24 ? 1 : 0} />)}<circle cx={540} cy={960} r={510 * mola(g, 0, 12)} fill={L} /></>}</Svg>
      {t < 2 ? <Meio><div style={{ background: t ? K : L, color: t ? L : K, padding: '36px 56px', ...Anton, fontSize: t ? 210 : 260, transform: `scale(${mola(g, -2)})` }}>{t ? 'FEITO POR IA' : 'SEU VÍDEO'}</div></Meio> : <Fecho g={g - 2} c={K} c2={K} w={290} />}</Tela>
  );
};

export default { 'liquid-motion': Liquido, bauhaus: Bauhaus, 'hud-cyber': Hud, 'gradiente-vivo': Gradiente, 'azulejos-girando': Truchet, caleidoscopio: Caleidoscopio, osciloscopio: Osciloscopio, 'grade-de-pontos': GradePontos, glitch: Glitch, memphis: Memphis, 'op-art': OpArt } as Record<string, Cena>;
