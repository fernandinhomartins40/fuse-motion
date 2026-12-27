// Pacote Datas e festas: do Natal ao aniversário.
import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { CONTORNOS } from './logo';
import { Anton, Cena, De, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, Tremor, W, mola, n, passo, pontosDaMarca, r, v, vaivem } from './lib';

type S = React.CSSProperties;
const { sin, cos, abs, floor, min, max, PI } = Math;
const par = (f: number) => (f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']);
const loc = (f: number) => (f < 55 ? f : f - 55);
/** Estúdio de reflexos feito de placas de luz. */
const Luzes: React.FC<{ placas: [string, number, number, number, number][]; fundo?: string; força?: number }> = ({ placas, fundo = '#111', força = 1 }) => {
  const { gl, scene } = useThree();
  React.useMemo(() => {
    const s = new THREE.Scene(); s.background = new THREE.Color(fundo);
    for (const [c, i, x, y, z] of placas) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    scene.environment = new THREE.PMREMGenerator(gl).fromScene(s, 0.03).texture; scene.environmentIntensity = força;
  }, [gl, scene]);
  return null;
};
const Palco3: React.FC<{ z?: number; children: React.ReactNode }> = ({ z = 19, children }) => <ThreeCanvas flat width={1080} height={1920} shadows camera={{ fov: 35, position: [0, 0, z], near: 0.1, far: 200 }} style={{ position: 'absolute', inset: 0 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>{children}</ThreeCanvas>;
const marcaGeo = (d: number, b: number, seg = 10) => CONTORNOS.map((p) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, y]) => new THREE.Vector2((x - 25) * 0.11, -(y - 18) * 0.11))), { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: seg, curveSegments: 16 }); g.translate(0, 0, -d / 2); return g; });
const Pe3: React.FC<{ f: number; c: string; topo?: number }> = ({ f, c, topo = 900 }) => f < 115 ? null : <Meio s={{ paddingTop: topo, gap: 36 }}><div style={{ overflow: 'hidden', padding: '10px 30px' }}><Nome t={160} c={c} s={{ transform: `translateY(${v(f, 126, 142, 120, 0)}%)` }} /></div><Site t={48} c={c} s={{ opacity: v(f, 138, 150) }} /></Meio>;

/** Duas linhas grandes que entram escalonadas. */
const Fala: React.FC<{ f: number; c?: string; t?: number; s?: S; caixa?: S }> = ({ f, c = W, t = 400, s, caixa }) => f >= 115 ? null : <Meio s={caixa}>{par(f).map((x, i) => { const e = mola(loc(f), i * 5, 13); return <div key={x} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? t : t * 0.86, color: c, opacity: min(1, e * 2), transform: `translateY(${(1 - e) * 160}px)`, ...s }}>{x}</div>; })}</Meio>;

const Neve: React.FC<{ f: number; q?: number; c?: string }> = ({ f, q = 70, c = '#fff' }) => <Svg>{n(q).map((i) => { const vel = r(i, 3, 10); return <circle key={i} cx={(r(i + 9) * 1180 + sin(f / 16 + i) * 40) - 50} cy={((r(i) * 2000 + f * vel) % 2000) - 40} r={vel * 1.3} fill={c} opacity={0.35 + vel / 16} />; })}</Svg>;
const Fogos: React.FC<{ f: number; lista: [number, number, number, string][] }> = ({ f, lista }) => <Svg>{lista.map(([x, y, a, c], k) => { const g = f - a; if (g < 0 || g > 44) return null; return <g key={k}>{g < 12 && <path d={`M${x} 1920L${x} ${1920 - (1920 - y) * (g / 12)}`} stroke={c} strokeWidth="6" strokeDasharray="60 2000" strokeDashoffset={-(1920 - y) * (g / 12) + 60} />}{g >= 12 && n(40).map((i) => { const h = g - 12, an = (i / 40) * PI * 2 + k, R = v(h, 0, 24, 0, i % 2 ? 330 : 210), px = x + cos(an) * R, py = y + sin(an) * R + h * h * 0.22, R0 = R * 0.72; return <path key={i} d={`M${x + cos(an) * R0} ${y + sin(an) * R0 + h * h * 0.16}L${px} ${py}`} stroke={i % 4 ? c : '#fff'} strokeWidth="8" strokeLinecap="round" opacity={v(h, 12, 32, 1, 0)} style={{ filter: `drop-shadow(0 0 9px ${c})` }} />; })}</g>; })}</Svg>;

const Natal: Cena = ({ f }) => {
  const luz = (i: number) => ['#ffd23f', '#ff4d5e', '#4dd2ff', '#C6FF00'][(i + floor(f / 8)) % 4];
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#0b1f3f, #1f4a7a 60%, #cfe6f5)' : 'linear-gradient(#7a0f1f, #c4182f)'}>{f < 118 && <Tela s={{ opacity: v(f, 108, 118, 1, 0) }}>
      <Svg>{n(5).map((i) => <path key={i} d={`M${i * 260 - 40} 1560L${i * 260 + 70} ${1150 + (i % 2) * 90}L${i * 260 + 180} 1560Z`} fill="#16365c" opacity=".7" />)}<path d="M-20 1560Q300 1430 620 1540T1100 1480V1940H-20Z" fill="#fff" /><path d="M-20 1700Q340 1600 700 1710T1100 1660V1940H-20Z" fill="#dcecf7" />
        <g transform={`translate(540 1640) scale(${mola(f, -3, 11)} ${mola(f, -1, 9)})`}><rect x="-44" y="-70" width="88" height="110" fill="#6b3a1e" />{[[380, -60, 330], [310, -270, 300], [230, -450, 260], [150, -600, 220]].map(([w, y, h], i) => <g key={i}><path d={`M0 ${y - h}Q${w * 0.35} ${y - h * 0.4} ${w} ${y}Q${w * 0.5} ${y + 46} 0 ${y + 40}Q${-w * 0.5} ${y + 46} ${-w} ${y}Q${-w * 0.35} ${y - h * 0.4} 0 ${y - h}Z`} fill={['#0f5a34', '#13703f', '#178a4c', '#1fa35c'][i]} /><path d={`M${-w * 0.72} ${y - 30}Q0 ${y + 50} ${w * 0.72} ${y - 30}`} stroke="#ffe08a" strokeOpacity=".5" strokeWidth="5" fill="none" />{n(7 - i).map((k) => { const u = (k + 0.5) / (7 - i), x = -w * 0.72 + u * w * 1.44; return <circle key={k} cx={x} cy={y - 30 + sin(u * PI) * 40} r="17" fill={luz(k + i)} style={{ filter: `drop-shadow(0 0 16px ${luz(k + i)})` }} />; })}</g>)}<g transform={`translate(0 -820) scale(${1 + 0.14 * sin(f / 5)}) rotate(${sin(f / 10) * 10})`}><path d="M0 -74L20 -24 72 -22 31 10 46 62 0 32 -46 62 -31 10 -72 -22 -20 -24Z" fill="#ffd23f" style={{ filter: 'drop-shadow(0 0 44px #ffd23f)' }} /></g></g>
        {([[190, 1690, 170, '#c4182f', '#fff'], [840, 1720, 200, '#ffd23f', '#c4182f'], [350, 1790, 130, '#1c4f9c', '#ffd23f']] as const).map(([x, y, s, a, b], i) => <g key={i} transform={`translate(${x} ${y - (1 - mola(f, 8 + i * 5, 9)) * 1500})`}><rect x={-s / 2} y={-s} width={s} height={s} fill={a} /><rect x={-s / 10} y={-s} width={s / 5} height={s} fill={b} /><path d={`M0 ${-s}C-80 ${-s - 90} -110 ${-s} 0 ${-s}C80 ${-s - 90} 110 ${-s} 0 ${-s}`} fill="none" stroke={b} strokeWidth="18" /></g>)}</Svg>
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center' }}><div style={{ ...Anton, lineHeight: 1.1, fontSize: f < 55 ? 240 : 205, color: '#fff', textShadow: '0 12px 0 #0b1f3f', transform: `scale(${mola(loc(f), 0, 9)})` }}>{par(f).join(' ')}</div></div>}</Tela>}
      <Neve f={f} />{f >= 113 && <Fecho g={f - 115} c="#ffd23f" />}
    </Tela>
  );
};

const AnoNovo: Cena = ({ f }) => {
  const cont = f < 45 ? 3 - floor(f / 15) : 0, q = f % 15;
  return (
    <Tela bg="linear-gradient(#060419, #1c1048 65%, #3a1a5e)"><Fogos f={f} lista={[[250, 420, -14, '#6be3ff'], [840, 520, -4, '#ff5a8a'], [540, 300, 6, '#C6FF00'], [170, 640, 16, '#ffb14a'], [900, 330, 24, '#c89bff'], [300, 460, 34, '#ffd23f'], [800, 340, 40, '#ff5a8a'], [540, 640, 50, '#6be3ff'], [220, 700, 62, '#C6FF00'], [860, 640, 70, '#ffb14a'], [520, 330, 80, '#c89bff'], [250, 380, 96, '#ff5a8a'], [830, 420, 104, '#ffd23f'], [170, 330, 122, '#ffd23f'], [900, 300, 130, '#6be3ff'], [540, 260, 138, '#C6FF00'], [190, 1330, 144, '#ff5a8a'], [880, 1380, 150, '#ffd23f']]} />
      <Svg><g fill="#0a0620">{n(14).map((i) => { const h = r(i + 2, 220, 520); return <g key={i}><rect x={i * 80 - 20} y={1820 - h} width="84" height={h + 200} />{n(12).map((k) => r(i * 20 + k) > 0.5 && <rect key={k} x={i * 80 - 6 + (k % 3) * 22} y={1850 - h + floor(k / 3) * 46} width="12" height="22" fill="#ffd98a" opacity={0.5 + 0.4 * sin(f / 9 + k + i)} />)}</g>; })}</g></Svg>
      {cont > 0 && <Meio s={{ paddingBottom: 260 }}><div style={{ ...Anton, fontSize: 900, lineHeight: 1.1, color: '#ffd23f', textShadow: '0 0 90px #ffb300aa', transform: `scale(${v(q, 0, 15, 1.25, 0.9)})`, opacity: v(q, 11, 15, 1, 0, (x) => x) }}>{cont}</div></Meio>}
      {f >= 45 && f < 115 && <Meio s={{ paddingBottom: 60 }}>{par(f < 62 ? 0 : 60).map((t, i) => <div key={t + (f < 62)} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 62 ? 430 : 370, background: 'linear-gradient(#fff6cf, #ffd23f 45%, #b8780a 55%, #ffe9a0)', WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 0 36px #ffb30088)', transform: `scale(${mola(f, (f < 62 ? 45 : 62) + i * 4, 9)})` }}>{t}</div>)}</Meio>}
      {f < 45 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 560, textAlign: 'center', ...Anton, fontSize: 190, color: '#fff' }}>SEU VÍDEO</div>}
      {f > 45 && <Svg>{n(60).map((i) => { const g = f - 45; return <rect key={i} x={r(i) * 1080 + sin(g / 9 + i) * 40} y={((r(i + 5) * 2000 + g * r(i + 2, 9, 18)) % 2100) - 60} width="20" height="30" fill={['#ffd23f', '#fff', '#ff5a8a'][i % 3]} opacity=".8" transform={`rotate(${g * 7 + i * 40} ${r(i) * 1080 + sin(g / 9 + i) * 40} ${((r(i + 5) * 2000 + g * r(i + 2, 9, 18)) % 2100) - 60})`} />; })}</Svg>}
      {f >= 115 && <Fecho g={f - 115} c="#ffd23f" />}
    </Tela>
  );
};

const Carnaval: Cena = ({ f }) => {
  const Pena: React.FC<{ a: number; c: string; i: number }> = ({ a, c, i }) => <g transform={`rotate(${a + sin(f / 9 + i) * 4}) scale(${mola(f, 2 + abs(i - 5) * 1.6, 9)})`}><path d="M0 0C-90 -260 -70 -560 0 -740C70 -560 90 -260 0 0Z" fill={c} /><path d="M0 0V-700" stroke="#fff" strokeOpacity=".5" strokeWidth="7" /><circle cy="-600" r="50" fill="#ffd23f" /><circle cy="-600" r="27" fill="#5b1fd0" /></g>, cs = ['#ff2e93', '#ff7a1a', '#ffd23f', '#22c55e', '#22b8ff', '#8b3dff'];
  const brilho = 'M0 -30L7 -7 30 0 7 7 0 30 -7 7 -30 0 -7 -7Z';
  return (
    <Tela bg={f < 115 ? 'radial-gradient(circle at 50% 42%, #7a2bff, #2a0a6b)' : '#2a0a6b'}><Svg s={{ opacity: v(f, 108, 118, 1, 0) }}>
        <g transform="translate(540 960)">{n(11).map((i) => <Pena key={i} i={i} a={(i - 5) * 21} c={cs[i % 6]} />)}</g>
        <g transform={`translate(540 960) scale(${mola(f, 0, 10) * 1.25}) rotate(${sin(f / 13) * 4})`}><path d="M0 -90C-90 -170 -330 -190 -380 -90C-400 60 -260 160 -120 110C-60 90 -30 40 0 40C30 40 60 90 120 110C260 160 400 60 380 -90C330 -190 90 -170 0 -90Z" fill="#ffd23f" stroke="#fff" strokeWidth="13" /><path d="M-90 0C-140 -70 -250 -70 -290 -10C-240 50 -140 60 -90 0ZM90 0C140 -70 250 -70 290 -10C240 50 140 60 90 0Z" fill="#2a0a6b" stroke="#ff2e93" strokeWidth="15" /><circle cy="-116" r="36" fill="#ff2e93" stroke="#fff" strokeWidth="9" />{n(12).map((i) => <circle key={i} cx={(i - 5.5) * 60} cy={-124 + abs(i - 5.5) * -4 + (i > 3 && i < 8 ? 40 : 0)} r="11" fill="#22b8ff" />)}</g>
        {n(7).map((i) => { const x = 60 + i * 160, d = `M${x} -40${n(9).map((k) => `q${k % 2 ? -90 : 90} 60 0 120`).join('')}`; return <path key={i} d={d} fill="none" stroke={cs[i % 6]} strokeWidth="22" pathLength={1} strokeDasharray="1.02" strokeDashoffset={1.02 - v(f, i * 2, 26 + i * 2, 0, r(i, 0.35, 0.75))} transform={`translate(${sin(f / 12 + i) * 24} 0)`} />; })}
        {n(70).map((i) => { const x = r(i) * 1080 + sin(f / 10 + i) * 30, y = ((r(i + 4) * 2000 + f * r(i + 7, 8, 18)) % 2050) - 50; return i % 4 ? <rect key={i} x={x} y={y} width="24" height="24" rx={i % 3 ? 12 : 0} fill={cs[i % 6]} transform={`rotate(${f * 9 + i * 30} ${x} ${y})`} /> : <path key={i} d={brilho} fill="#fff" transform={`translate(${x} ${y}) scale(${abs(sin(f / 6 + i))})`} />; })}</Svg>
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 110, textAlign: 'center' }}>{par(f).map((t, i) => <div key={t}>{[...t].map((c, k) => <span key={k} style={{ display: 'inline-block', ...Anton, whiteSpace: 'pre', lineHeight: 1.12, fontSize: f < 55 ? 340 : 300, color: '#fff', WebkitTextStroke: '30px #2a0a6b', paintOrder: 'stroke fill', transform: `translateY(${abs(sin(f / 5 + k * 0.7 + i)) * -26}px) rotate(${sin(f / 6 + k) * 4}deg) scale(${mola(loc(f), k * 2 + i * 5, 8)})` }}>{c}</span>)}</div>)}</div>}
      {f >= 113 && <Fecho g={f - 115} c="#ffd23f" />}
    </Tela>
  );
};

const FestaJunina: Cena = ({ f }) => {
  const q = passo(f, 2), cs = ['#ff4d4d', '#ffd23f', '#3ec46d', '#2e9bff', '#ff8ad0'], Corda: React.FC<{ y: number; d: number; a: number }> = ({ y, d, a }) => <g transform={`translate(0 ${(1 - mola(f, a, 9)) * -400})`}><path d={`M-20 ${y}Q540 ${y + d} 1100 ${y}`} stroke="#5a2a12" strokeWidth="8" fill="none" />{n(11).map((i) => { const u = (i + 0.5) / 11, x = -20 + u * 1120, yy = y + 2 * u * (1 - u) * d; return <path key={i} d="M-42 0H42V110L0 70L-42 110Z" fill={cs[(i + a) % 5]} transform={`translate(${x} ${yy}) rotate(${sin(f / 8 + i) * 10}) scale(1 ${0.94 + 0.08 * sin(f / 5 + i)})`} />; })}</g>;
  const chama = (s: number, k: number) => `M0 0C${-170 * s} -20 ${-190 * s} -200 ${-80 * s + sin(q / 3 + k) * 30} ${-330 * s}C${-60 * s} -240 ${-20 * s} -300 ${sin(q / 4 + k) * 50} ${-520 * s - abs(sin(q / 3)) * 50}C${50 * s} -330 ${70 * s} -260 ${110 * s} ${-350 * s}C${200 * s} -190 ${170 * s} -20 0 0Z`;
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#14184f, #3b2168 62%, #8a3b3b)' : '#14184f'}>{f < 118 && <Tela s={{ opacity: v(f, 108, 118, 1, 0) }}>
      <Svg>{n(50).map((i) => <circle key={i} cx={r(i) * 1080} cy={r(i + 6) * 1100} r={r(i + 2, 2, 6)} fill="#fff" opacity={0.4 + 0.5 * sin(f / 8 + i)} />)}<path d="M-20 1560Q540 1480 1100 1560V1940H-20Z" fill="#3a1c10" /><Corda y={90} d={260} a={0} /><Corda y={250} d={330} a={4} />
        {[[180, 640, 1], [900, 700, 1.15]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y + sin(f / 14 + i * 2) * 40 - v(f, 0, 110, -200, 60, (z) => z)}) scale(${s}) rotate(${sin(f / 12 + i) * 6})`}><path d="M0 -150C110 -150 130 -40 60 100H-60C-130 -40 -110 -150 0 -150Z" fill={i ? '#ff4d4d' : '#ffd23f'} /><path d="M0 -150C40 -150 50 -40 24 100H-24C-50 -40 -40 -150 0 -150Z" fill={i ? '#ffd23f' : '#ff7a3d'} /><rect x="-44" y="100" width="88" height="22" fill="#5a2a12" /><circle cy="96" r="60" fill="#ffb347" opacity=".45" style={{ filter: 'blur(20px)' }} /></g>)}
        <circle cx="540" cy="1500" r="560" fill="#ff7a1a" opacity={0.24 + 0.05 * sin(q)} style={{ filter: 'blur(70px)' }} /><g transform={`translate(540 1620) scale(${1.05 * mola(f, 4, 9)})`}><path d={chama(1, 0)} fill="#ff5a1f" /><path d={chama(0.72, 1)} fill="#ffa21f" /><path d={chama(0.42, 2)} fill="#ffe27a" /></g>{[-24, 0, 24].map((a, i) => <g key={a} transform={`translate(540 1650) rotate(${a})`}><rect x="-270" y="-34" width="540" height="62" rx="30" fill={['#7a4326', '#5e3019', '#8c5030'][i]} /><circle cx="250" cy="-3" r="28" fill="#d9a066" /></g>)}{n(24).map((i) => { const t = (f / 34 + r(i)) % 1; return <circle key={i} cx={540 + r(i + 3, -190, 190) + sin(t * 9 + i) * 40} cy={1420 - t * 1000} r={8 * (1 - t) + 2} fill="#ffc24d" opacity={1 - t} />; })}</Svg>
      {f < 115 && <Meio s={{ paddingBottom: 200 }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 390 : 335, color: i ? '#ffd23f' : '#fff', WebkitTextStroke: '32px #3a1c10', paintOrder: 'stroke fill', transform: `scale(${mola(passo(loc(f), 2), i * 5, 9)}) rotate(${i ? 2 : -3}deg)` }}>{t}</div>)}</Meio>}</Tela>}
      {f >= 113 && <><Svg><Corda y={120} d={300} a={113} /></Svg><Fecho g={f - 115} c="#ffd23f" /></>}
    </Tela>
  );
};

const Jardim: Cena = ({ f }) => {
  const pos = n(26).map((i) => { const a = (i / 26) * PI * 2, R = 1 + (i % 3) * 0.13; return [540 + cos(a) * 470 * R, 960 + sin(a) * 800 * R, r(i, 0.75, 1.5), i] as const; }), cs = [['#ff8fb5', '#e0527e'], ['#fff', '#f1c0d0'], ['#ffb45e', '#e8832a'], ['#b79bff', '#7f5be0'], ['#ff6b6b', '#c93a3a']];
  const Flor: React.FC<{ i: number; e: number }> = ({ i, e }) => { const [c, d] = cs[i % 5], p = i % 2 ? 7 : 9; return <g transform={`rotate(${sin(f / 17 + i) * 8 + (1 - e) * -140})`}>{n(p).map((k) => <path key={k} d="M0 0C-52 -40 -46 -130 0 -140C46 -130 52 -40 0 0Z" fill={d} transform={`rotate(${(k / p) * 360 + 18}) scale(${e})`} />)}{n(p).map((k) => <path key={k} d="M0 0C-42 -30 -38 -98 0 -108C38 -98 42 -30 0 0Z" fill={c} transform={`rotate(${(k / p) * 360}) scale(${v(e, 0.3, 1)})`} />)}<circle r={30 * e} fill="#ffd23f" />{n(8).map((k) => <circle key={k} cx={cos(k) * 19 * e} cy={sin(k * 1.9) * 19 * e} r="5" fill="#c98a00" />)}</g>; };
  return (
    <Tela bg={f < 55 ? '#fdf1ea' : f < 115 ? '#e8f3e4' : '#fdf1ea'}><Svg>{pos.map(([x, y, s, i]) => { const a = i * 0.9 + (f >= 115 ? 0 : 0), e = mola(f, a, 11), ab = v(f, 50, 72, 0, 1, vaivem) - v(f, 100, 118, 0, 1, vaivem), dx = (x - 540) * ab * 0.16, dy = (y - 960) * ab * 0.1; return <g key={i} transform={`translate(${x + dx} ${y + dy})`}>{n(3).map((k) => <path key={k} d="M0 0C90 -50 210 -40 280 30C190 80 80 70 0 0Z" fill={['#4e9a5b', '#6db872', '#357a49'][k]} transform={`rotate(${k * 118 + i * 50 + sin(f / 15 + i) * 6}) scale(${e * s * 0.9})`} />)}<g transform={`scale(${s * 1.12})`}><Flor i={i} e={mola(f, a + 5, 10)} /></g></g>; })}
        {n(16).map((i) => { const t = (f / 90 + r(i)) % 1; return <ellipse key={i} cx={r(i + 3) * 1080 + sin(t * 9 + i) * 90} cy={t * 2000 - 40} rx="22" ry="12" fill={cs[i % 5][0]} transform={`rotate(${f * 4 + i * 50} ${r(i + 3) * 1080 + sin(t * 9 + i) * 90} ${t * 2000 - 40})`} opacity=".8" />; })}
        {f < 118 && [[0, '#ff9d3d'], [1, '#6c7bff']].map(([k, c]) => { const i = k as number, x = 540 + sin(f / 19 + i * 3) * 330, y = 600 + i * 760 + cos(f / 13 + i) * 120, b = abs(cos(f / 2.2 + i)); return <g key={i} transform={`translate(${x} ${y}) rotate(${sin(f / 9) * 20})`}>{[1, -1].map((m) => <g key={m} transform={`scale(${m * (0.25 + b * 0.75)} 1)`}><path d="M0 0C30 -110 130 -110 120 -30C115 20 40 20 0 0C50 20 100 40 80 90C50 120 10 60 0 0Z" fill={c as string} stroke="#2c1a2a" strokeWidth="7" /></g>)}<rect x="-6" y="-34" width="12" height="80" rx="6" fill="#2c1a2a" /></g>; })}</Svg>
      {f < 115 ? <Meio>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: f < 55 ? 250 : 215, lineHeight: 1.02, color: '#4a1f38', opacity: v(loc(f), 4 + i * 5, 16 + i * 5), transform: `scale(${v(loc(f), 4 + i * 5, 22 + i * 5, 0.8, 1)})` }}>{t}</div>)}</Meio> : <Fecho g={f - 116} c="#e0527e" c2="#4a1f38" w={280} s={{ transform: 'scale(.74)' }} />}
    </Tela>
  );
};

const CoracaoDeFitas: Cena = ({ f }) => {
  const d = 'M540 1500C140 1200 60 960 90 760C130 480 420 440 540 700C660 440 950 480 990 760C1020 960 940 1200 540 1500Z', bat = 1 + 0.045 * abs(sin(f / 7)) ** 6, cs = ['#ff2e5f', '#ff6b8f', '#c40f3f', '#ff9ab0', '#ff3f7a'];
  return (
    <Tela bg={f < 55 ? 'radial-gradient(circle, #fff0f0, #ffc9d3)' : f < 115 ? 'radial-gradient(circle, #ff7a95, #c40f3f)' : '#7a0626'}><svg width="0" height="0"><filter id="cetim"><feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#5a0018" floodOpacity=".45" /></filter></svg>
      <Svg s={{ transform: `scale(${bat * v(f, 104, 118, 1, 3.2, vaivem)})`, opacity: v(f, 110, 118, 1, 0) }}>{cs.map((c, i) => { const s = 1 - i * 0.075, t = v(f, i * 3, 34 + i * 3, 0, 1, vaivem); return <g key={i} transform={`translate(540 1000) scale(${s}) rotate(${sin(f / 14 + i) * 2}) translate(-540 -1000)`} fill="none" strokeLinecap="round" filter="url(#cetim)"><path d={d} stroke={f < 55 || i % 2 ? c : '#fff'} strokeWidth="46" pathLength={1} strokeDasharray={`${t} 2`} /><path d={d} stroke="#fff" strokeOpacity=".45" strokeWidth="9" transform="translate(-9 -11)" pathLength={1} strokeDasharray={`${t} 2`} /></g>; })}
        <path d="M540 1500C500 1620 640 1640 560 1760S420 1800 470 1920" fill="none" stroke="#ff2e5f" strokeWidth="46" strokeLinecap="round" pathLength={1} strokeDasharray={`${v(f, 34, 54)} 2`} filter="url(#cetim)" /></Svg>
      {f < 115 && <Meio s={{ paddingTop: 60 }}>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: f < 55 ? 160 : 145, lineHeight: 1.02, color: f < 55 ? '#7a0626' : '#fff', transform: `scale(${bat * mola(loc(f), 4 + i * 5, 10)})` }}>{t}</div>)}</Meio>}
      <Svg>{n(18).map((i) => { const t = (f / 70 + r(i)) % 1; return <path key={i} d="M0 20C-30 0 -30 -26 -12 -26 -4 -26 0 -20 0 -14 0 -20 4 -26 12 -26 30 -26 30 0 0 20Z" fill={cs[i % 5]} opacity={sin(t * PI) * 0.85} transform={`translate(${r(i + 5) * 1080 + sin(t * 8 + i) * 40} ${1960 - t * 2050}) scale(${r(i + 2, 1, 2.6)}) rotate(${sin(f / 9 + i) * 20})`} />; })}</Svg>
      {f >= 113 && <Fecho g={f - 115} c="#ff6b8f" />}
    </Tela>
  );
};

const BlackFriday: Cena = ({ f }) => {
  const pisca = f < 14 ? (r(floor(f / 2)) > 0.45 ? 1 : 0.12) : 1, B = f >= 55;
  const Faixa: React.FC<{ y: number; a: number; c: string; c2: string; dir: number; t: string }> = ({ y, a, c, c2, dir, t }) => <div style={{ position: 'absolute', left: -300, width: 1700, top: y, height: 130, background: c, color: c2, transform: `rotate(${a}deg)`, display: 'flex', alignItems: 'center', overflow: 'hidden', boxShadow: '0 20px 40px #000c', ...Anton, fontSize: 92 }}><div style={{ transform: `translateX(${dir > 0 ? -900 + f * 8 : -f * 8}px)`, whiteSpace: 'pre' }}>{`${t}  ✕  `.repeat(9)}</div></div>;
  return (
    <Tela bg="#050505">{f < 119 && <Tela s={{ opacity: v(f, 110, 119, 1, 0) }}><Tela bg="radial-gradient(circle at 50% 46%, #2c2c30, #050505 65%)" /><Svg>{n(60).map((i) => { const a = r(i) * PI * 2, t = (f / 40 + r(i + 5)) % 1; return <rect key={i} x={540 + cos(a) * t * 1100} y={900 + sin(a) * t * 1100} width={8 + t * 22} height={8 + t * 22} fill={i % 3 ? '#fff' : '#ffd000'} opacity={t * 0.8} transform={`rotate(${f * 6 + i * 20} ${540 + cos(a) * t * 1100} ${900 + sin(a) * t * 1100})`} />; })}</Svg>
        <Meio s={{ paddingBottom: 120, opacity: pisca }}>{B ? <><div style={{ ...Anton, fontSize: 460, lineHeight: 1.1, color: '#ffd000', transform: `scale(${v(f, 55, 64, 2.4, 1)})`, textShadow: '0 0 90px #ffd00077' }}>{floor(v(f, 58, 78, 10, 70))}%</div><div style={{ ...Anton, fontSize: 200, lineHeight: 1.12, color: '#fff' }}>FEITO POR IA</div></> : par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: 470, color: i ? 'transparent' : '#fff', WebkitTextStroke: i ? '10px #ffd000' : undefined, filter: i ? 'drop-shadow(0 0 30px #ffd000)' : undefined, transform: `translateX(${Math.exp(-f / 5) * (i ? 200 : -200)}px)` }}>{t}</div>)}</Meio>
        <Faixa y={250} a={-9} c="#ffd000" c2="#050505" dir={1} t="ÚLTIMAS HORAS" /><Faixa y={1430} a={7} c="#fff" c2="#050505" dir={-1} t="SÓ HOJE" /><Faixa y={1560} a={-6} c="#e3001b" c2="#fff" dir={1} t="OFERTA DO ANO" /></Tela>}
      {f >= 114 && <Fecho g={f - 116} c="#ffd000" />}
    </Tela>
  );
};

const NoiteAssombrada: Cena = ({ f }) => {
  const Morc: React.FC<{ x: number; y: number; s: number; i: number }> = ({ x, y, s, i }) => { const b = sin(f / 2 + i) * 24; return <path d={`M0 -14L-9 -30L-13 -12Q-60 ${-60 + b} -130 ${-30 + b}Q-104 ${-14 + b} -98 ${14 + b}Q-64 ${-8 + b / 2} -46 20Q-18 6 0 34Q18 6 46 20Q64 ${-8 + b / 2} 98 ${14 + b}Q104 ${-14 + b} 130 ${-30 + b}Q60 ${-60 + b} 13 -12L9 -30Z`} fill="#0d0518" transform={`translate(${x} ${y}) scale(${s})`} />; }, luz = 0.8 + 0.2 * sin(f * 1.1) * sin(f / 3);
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#1c0b3a, #5a1f7a 55%, #ff7a1a)' : '#1c0b3a'}>{f < 118 && <Tela s={{ opacity: v(f, 108, 118, 1, 0) }}><Svg><circle cx="700" cy={620 + v(f, 0, 30, 500, 0)} r="330" fill="#ffe9b0" style={{ filter: 'drop-shadow(0 0 90px #ffcf6b)' }} /><circle cx="800" cy={540 + v(f, 0, 30, 500, 0)} r="52" fill="#f3d58c" /><circle cx="590" cy={720 + v(f, 0, 30, 500, 0)} r="78" fill="#f3d58c" />
          <g fill="#0d0518"><path d="M-20 1480Q240 1330 520 1440T1100 1380V1940H-20Z" /><path d="M150 1420V1080L120 1080L210 900L300 1080H270V1010H360L460 850L560 1010V1430Z" /><path d="M900 1420C930 1200 880 1090 960 940M925 1200Q850 1130 800 1140M935 1130Q1010 1060 1060 1080M930 1060Q880 990 860 960" stroke="#0d0518" strokeWidth="30" fill="none" strokeLinecap="round" /></g>{[[190, 1130], [400, 1090], [490, 1090], [400, 1230], [220, 1270]].map(([x, y], i) => <path key={i} d={`M${x} ${y + 70}V${y + 22}Q${x + 22} ${y - 14} ${x + 44} ${y + 22}V${y + 70}Z`} fill="#ffb52e" opacity={r(i + floor(f / 11)) > 0.25 ? 1 : 0.15} />)}
          {n(9).map((i) => <Morc key={i} i={i} x={540 + sin(f / 20 + i * 1.7) * 480} y={330 + i * 100 + cos(f / 13 + i) * 80} s={r(i, 0.5, 1.4) * mola(f, i * 2, 10)} />)}
          {[[270, 1690, 1.25], [820, 1740, 1]].map(([x, y, s], i) => <g key={i} transform={`translate(${x} ${y + (1 - mola(f, 10 + i * 6, 9)) * 700}) scale(${s}) rotate(${sin(f / 8 + i) * 4})`}><path d="M-10 -150Q-6 -210 40 -220" stroke="#3f7a2e" strokeWidth="32" fill="none" strokeLinecap="round" />{[[-90, 120], [90, 120], [-46, 130], [46, 130], [0, 100]].map(([a, w], k) => <ellipse key={k} cx={a} rx={w} ry="150" fill={['#d95a0c', '#d95a0c', '#f0730f', '#f0730f', '#ff8a24'][k]} />)}<g fill="#ffe27a" opacity={luz} style={{ filter: 'drop-shadow(0 0 26px #ffcf3d)' }}><path d="M-100 -20L-60 -80L-24 -20ZM100 -20L60 -80L24 -20Z" /><path d="M-130 34L-86 62L-60 40L-30 72L0 44L30 72L60 40L86 62L130 34Q90 124 0 124T-130 34Z" /></g></g>)}</Svg>
        {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center' }}>{par(f).map((t, i) => <div key={t}>{[...t].map((c, k) => <span key={k} style={{ display: 'inline-block', ...Anton, whiteSpace: 'pre', lineHeight: 1.08, fontSize: f < 55 ? 350 : 300, color: '#ff8a24', WebkitTextStroke: '28px #0d0518', paintOrder: 'stroke fill', transform: `translateY(${sin(f / 8 + k + i) * 14 + (1 - mola(loc(f), k * 2 + i * 4, 9)) * -700}px) rotate(${r(k + i * 9, -7, 7)}deg)` }}>{c}</span>)}</div>)}</div>}
        <div style={{ position: 'absolute', left: -300, right: -300, bottom: -80, height: 360, background: 'radial-gradient(ellipse at 30% 60%, #cdb6ff88, #0000 45%), radial-gradient(ellipse at 70% 50%, #cdb6ff77, #0000 45%)', filter: 'blur(24px)', transform: `translateX(${sin(f / 25) * 160}px)` }} /></Tela>}
      {f >= 113 && <><Svg>{n(6).map((i) => <Morc key={i} i={i} x={540 + sin(f / 20 + i * 1.1) * 440} y={i % 2 ? 330 + i * 20 : 1560 + i * 20} s={0.9} />)}</Svg><Fecho g={f - 115} c="#ff8a24" /></>}
    </Tela>
  );
};

const Aniversario: Cena = ({ f }) => {
  const apaga = f >= 84, cs = ['#ff5a8a', '#ffd23f', '#4dc4ff', '#8dde5a', '#b68bff'];
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#bfeaff, #ffe3f0)' : '#ff5a8a'}><Svg s={{ opacity: v(f, 108, 118, 1, 0) }}>
        {n(12).map((i) => { const x = 60 + (i * 97) % 1000, y = 2100 - v(f, i * 2, 60 + i * 3, 0, 1500 + r(i) * 500, (q) => q * (2 - q)) + sin(f / 14 + i) * 24, s = r(i, 0.8, 1.25); return <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${sin(f / 13 + i) * 6})`}><path d={`M0 120Q${sin(f / 9 + i) * 40} 260 0 420`} stroke="#8a7a99" strokeWidth="4" fill="none" /><path d="M0 -130C95 -130 110 -20 0 108C-110 -20 -95 -130 0 -130Z" fill={cs[i % 5]} /><path d="M-14 122L0 104L14 122Z" fill={cs[i % 5]} /><path d="M-46 -76Q-34 -104 -12 -108" stroke="#fff" strokeWidth="15" strokeLinecap="round" fill="none" opacity=".75" /></g>; })}
        <g transform={`translate(540 ${1760 + (1 - mola(f, 0, 11)) * 900})`}><ellipse rx="430" ry="52" cy="6" fill="#fff" /><rect x="-340" y="-260" width="680" height="260" rx="34" fill="#ff8fb5" /><path d={`M-340 -230Q-340 -270 -300 -270H300Q340 -270 340 -230V-190${n(8).map((i) => `a42.500 ${i % 2 ? 60 : 36} 0 0 1 -85 0`).join('')}Z`} fill="#fff" /><rect x="-230" y="-480" width="460" height="220" rx="30" fill="#8fd6ff" /><path d={`M-230 -450Q-230 -490 -190 -490H190Q230 -490 230 -450V-410${n(6).map((i) => `a38.330 ${i % 2 ? 54 : 32} 0 0 1 -76.660 0`).join('')}Z`} fill="#fff" />{n(16).map((i) => <circle key={i} cx={-300 + i * 40} cy={-80 + (i % 2) * 36} r="13" fill={cs[i % 5]} />)}
          {n(5).map((i) => <g key={i} transform={`translate(${(i - 2) * 80} -490)`}><rect x="-13" y={-130 * mola(f, 8 + i * 3, 9)} width="26" height={130 * mola(f, 8 + i * 3, 9)} fill={cs[i]} /><path d="M-13 -90L13 -110M-13 -50L13 -70" stroke="#fff" strokeWidth="9" />{f > 20 + i * 3 && !apaga && <path d={`M0 -140C-30 -160 -22 -190 ${sin(f / 2 + i) * 9} -226C22 -190 30 -160 0 -140Z`} fill="#ffb62e" style={{ filter: 'drop-shadow(0 0 20px #ffcf3d)' }} />}{apaga && f < 108 && <path d={`M0 -140Q${20 * sin(f / 5 + i)} -200 0 ${-240 - (f - 84) * 4}`} stroke="#8a7a99" strokeWidth="9" fill="none" opacity={v(f, 84, 108, 0.7, 0)} strokeLinecap="round" />}</g>)}</g>
        {apaga && n(70).map((i) => { const g = f - 84, a = -PI / 2 + r(i, -1.1, 1.1), d = r(i + 2, 26, 64), x = (i % 2 ? 0 : 1080) + cos(a + (i % 2 ? 0.6 : -0.6)) * d * g, y = 1500 + sin(a) * d * g + g * g * 0.95; return <rect key={i} x={x} y={y} width="24" height="38" fill={cs[i % 5]} transform={`rotate(${g * 15 + i * 40} ${x} ${y})`} />; })}</Svg>
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center' }}>{par(f).map((t, i) => <div key={t}>{[...t].map((c, k) => <span key={k} style={{ display: 'inline-block', ...Anton, whiteSpace: 'pre', lineHeight: 1.14, fontSize: f < 55 ? 390 : 340, color: cs[(k + i * 2) % 5], WebkitTextStroke: '30px #fff', paintOrder: 'stroke fill', filter: 'drop-shadow(0 12px 0 #c9a5c0)', transform: `scale(${mola(loc(f), k * 2 + i * 5, 7)}) translateY(${sin(f / 7 + k) * 10}px)` }}>{c}</span>)}</div>)}</div>}
      {f >= 113 && <Fecho g={f - 115} c="#fff" />}
    </Tela>
  );
};

const Convite: Cena = ({ f }) => {
  const aba = v(f, 10, 28, 0, 180, vaivem), sobe = v(f, 24, 46, 0, 1, vaivem), Ramo: React.FC<{ s: S }> = ({ s }) => <svg viewBox="0 0 300 300" width="420" style={{ position: 'absolute', ...s }}><path d="M10 290Q90 150 270 40" stroke="#b08a3e" strokeWidth="6" fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(f, 0, 30)} />{n(9).map((i) => { const u = i / 9, x = 10 + u * 250, y = 290 - Math.pow(u, 0.8) * 245; return <path key={i} d="M0 0C20 -34 60 -40 86 -20C64 10 26 16 0 0Z" fill={i % 2 ? '#7f9a78' : '#c5a55a'} transform={`translate(${x} ${y}) rotate(${i % 2 ? 20 : -100}) scale(${mola(f, i * 3, 11)})`} />; })}</svg>;
  return (
    <Tela bg="linear-gradient(150deg, #f2ebe0, #d9cbb5)"><Ramo s={{ left: -40, top: -30, transform: 'rotate(90deg)' }} /><Ramo s={{ right: -40, bottom: -30, transform: 'rotate(-90deg)' }} />
      {f < 119 && <div style={{ position: 'absolute', left: 90, top: 760, width: 900, height: 640, perspective: 2400, opacity: v(f, 109, 118, 1, 0), transform: `translateY(${(1 - mola(f, -4, 14)) * 900 + v(f, 24, 46, 0, 300, vaivem)}px)` }}>
        <div style={{ position: 'absolute', inset: 0, background: '#1f3d36', borderRadius: 14, boxShadow: '0 60px 90px #4a3a2055' }} />
        {aba > 90 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 400, transformOrigin: '50% 0', transform: `rotateX(${aba}deg)`, clipPath: 'polygon(0 0, 100% 0, 50% 100%)', background: 'linear-gradient(#c5a55a, #ead79f)' }} />}
        <div style={{ position: 'absolute', left: 50, right: 50, top: 40 - sobe * 830, height: 960, background: '#fffdf8', boxShadow: '0 0 40px #0003', clipPath: sobe < 1 ? `inset(-100px -100px ${360 + (1 - sobe) * 0}px -100px)` : undefined }}><div style={{ position: 'absolute', inset: 30, border: '3px solid #c5a55a' }} /><div style={{ position: 'absolute', inset: 42, border: '1.5px solid #c5a55a' }} /><Meio s={{ gap: 6, height: 600 }}><div style={{ ...Inter, fontWeight: 500, letterSpacing: '.24em', fontSize: 30, color: '#a88535', marginBottom: 34, opacity: v(f, 34, 44) }}>{f < 58 ? 'VOCÊ ESTÁ CONVIDADO' : 'COM CARINHO'}</div>{(f < 58 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 200, fontSize: 185, letterSpacing: '-.05em', lineHeight: 1.04, color: '#1f3d36', opacity: v(f, (f < 58 ? 28 : 58) + i * 6, (f < 58 ? 42 : 74) + i * 6), filter: `blur(${v(f, (f < 58 ? 28 : 58) + i * 6, (f < 58 ? 42 : 74) + i * 6, 12, 0)}px)` }}>{t}</div>)}</Meio></div>
        <svg viewBox="0 0 900 640" width="900" height="640" style={{ position: 'absolute' }}><path d="M0 0L450 360L0 640Z" fill="#2c5449" /><path d="M900 0L450 360L900 640Z" fill="#2c5449" /><path d="M0 640L420 300Q450 278 480 300L900 640Z" fill="#35655a" stroke="#1f3d36" strokeWidth="3" /></svg>
        {aba <= 90 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 400, transformOrigin: '50% 0', transform: `rotateX(${aba}deg)`, clipPath: 'polygon(0 0, 100% 0, 50% 100%)', background: 'linear-gradient(#3d7266, #2c5449)' }} />}
        {f < 24 && <div style={{ position: 'absolute', left: 370, top: 300, width: 160, height: 160, borderRadius: '48% 52% 50% 50%', background: 'radial-gradient(circle at 35% 30%, #e2b84f, #9a7320)', display: 'grid', placeItems: 'center', boxShadow: '0 12px 20px #0005, inset 0 0 0 12px #c5a55a66', transform: `scale(${v(f, 10, 15, 1, 0)})` }}><Marca w={84} c="#7a5813" /></div>}</div>}
      <Svg>{n(34).map((i) => { const t = (f / 110 + r(i)) % 1; return <circle key={i} cx={r(i + 3) * 1080 + sin(t * 7 + i) * 30} cy={t * 1960 - 20} r={r(i + 1, 3, 9)} fill="#c5a55a" opacity={abs(sin(f / 8 + i)) * 0.9} />; })}</Svg>{f >= 113 && <Fecho g={f - 115} c="#b08a3e" c2="#1f3d36" />}
    </Tela>
  );
};

export default {
  'natal-na-neve': Natal, 'ano-novo': AnoNovo, carnaval: Carnaval, 'festa-junina': FestaJunina, 'jardim-em-flor': Jardim, 'coracao-de-fitas': CoracaoDeFitas, 'black-friday': BlackFriday, 'noite-assombrada': NoiteAssombrada, aniversario: Aniversario, 'convite-elegante': Convite,
};
