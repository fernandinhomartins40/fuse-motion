// Pacote Vendas: comida, imóvel, loja, oferta, clínica e produto.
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

const Hamburguer: Cena = ({ f }) => {
  const abre = v(f, 8, 34, 0, 1, vaivem) - v(f, 48, 62, 0, 1, (x) => x * x) + v(f, 84, 104, 0, 0.35, vaivem), bate = f > 61 ? Math.exp(-(f - 61) / 5) * sin((f - 61) / 1.6) * 0.09 : 0;
  // Camadas de baixo para cima: y fechado e quanto sobe quando abre.
  const cam: [number, number, React.ReactNode][] = [
    [180, 0, <path d="M-330 -50H330V20Q330 110 220 110H-220Q-330 110 -330 20Z" fill="url(#pao)" />],
    [96, 90, <><rect x="-350" y="-54" width="700" height="112" rx="54" fill="#5a2c18" />{n(26).map((i) => <circle key={i} cx={r(i, -320, 320)} cy={r(i + 9, -34, 36)} r={r(i + 3, 6, 15)} fill={i % 2 ? '#3c1a0d' : '#7c4426'} />)}</>],
    [40, 200, <path d="M-370 -26H370L330 30 280 10 230 84 170 14 60 22 0 100 -70 18 -190 24 -240 70 -290 14 -340 36Z" fill="#ffb627" />],
    [6, 330, <>{[-190, 0, 190].map((x) => <g key={x}><rect x={x - 130} y="-30" width="260" height="54" rx="26" fill="#e23b2e" /><rect x={x - 110} y="-20" width="220" height="14" rx="7" fill="#ff8a70" /></g>)}</>],
    [-34, 450, <path d={`M-380 0${n(10).map((i) => `q38 ${i % 2 ? 64 : -58} 76 0`).join('')}Q360 -46 300 -44H-300Q-370 -46 -380 0Z`} fill="#5fbf2d" stroke="#3f9418" strokeWidth="9" />],
    [-70, 600, <><path d="M-340 30Q-350 -260 0 -260T340 30Q340 56 300 56H-300Q-340 56 -340 30Z" fill="url(#pao)" /><path d="M-250 -80Q-210 -200 -40 -215" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="24" strokeLinecap="round" />{n(24).map((i) => { const a = r(i, -1, 1); return <ellipse key={i} cx={a * 260} cy={-215 + a * a * 160 + r(i + 7) * 90} rx="15" ry="9" fill="#fff0c9" transform={`rotate(${r(i) * 90 - 45} ${a * 260} ${-215 + a * a * 160 + r(i + 7) * 90})`} />; })}</>]];
  return (
    <Tela bg={f < 55 ? 'radial-gradient(circle at 50% 55%, #ff5a2a, #b3180c)' : f < 115 ? 'radial-gradient(circle at 50% 55%, #ffcf3d, #ff9a0d)' : '#b3180c'}>
      <Svg s={{ opacity: f < 115 ? 0.16 : 0 }}><g transform={`translate(540 1130) rotate(${f * 0.8})`}>{n(16).map((i) => <path key={i} d="M0 0L-120 -1600H120Z" fill="#fff" transform={`rotate(${i * 22.5})`} />)}</g></Svg>
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center' }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.08, fontSize: f < 55 ? 250 : 240, color: f < 55 ? (i ? '#ffd23f' : '#fff') : i ? '#fff' : '#b3180c', transform: `scale(${mola(loc(f), 2 + i * 5, 9)})` }}>{t}</div>)}</div>}
      {f < 120 && <Svg><defs><linearGradient id="pao" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f2a24a" /><stop offset="1" stopColor="#c86a1f" /></linearGradient></defs><ellipse cx="540" cy="1690" rx={400 - abre * 60} ry="50" fill="#0004" /><g transform={`translate(540 ${1500 + v(f, 108, 119, 0, 1100, (x) => x * x)}) scale(${(1 + bate) * mola(f, -3, 11) * 1.15} ${(1 - bate) * mola(f, -3, 11) * 1.15})`}>{cam.map(([y, s, d], i) => <g key={i} transform={`translate(${sin(f / 9 + i) * 10 * abre} ${y - s * abre * 0.7}) rotate(${sin(f / 11 + i * 1.7) * 5 * abre})`}>{d}</g>)}{abre > 0.3 && n(16).map((i) => { const t = (f / 30 + r(i)) % 1; return <circle key={i} cx={r(i, -420, 420)} cy={100 - r(i + 3) * 640 - t * 90} r={r(i + 6, 4, 13)} fill={['#ffd23f', '#fff', '#5fbf2d'][i % 3]} opacity={sin(t * PI) * abre} />; })}</g></Svg>}
      {f > 66 && f < 112 && <div style={{ position: 'absolute', right: 40, top: 760, width: 280, height: 280, borderRadius: 200, background: '#e23b2e', color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center', ...Inter, fontWeight: 900, fontSize: 64, lineHeight: 1, transform: `scale(${mola(f, 66, 7, 180)}) rotate(12deg)` }}>só<br />R$ 29</div>}
      {f >= 113 && <Fecho g={f - 115} c="#ffd23f" />}
    </Tela>
  );
};

const CafeFumegante: Cena = ({ f }) => {
  const nivel = v(f, 6, 40, 0, 1, vaivem);
  return (
    <Tela bg={f < 115 ? 'linear-gradient(#f3dfc4, #d9ab7a)' : '#2a140b'}><svg width="0" height="0"><filter id="fumo" x="-60%" y="-30%" width="220%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".009 .005" numOctaves="3" seed="3" /><feDisplacementMap in="SourceGraphic" scale="130" /><feGaussianBlur stdDeviation="13" /></filter></svg>
      {f < 120 && <Tela s={{ opacity: v(f, 108, 119, 1, 0) }}><Svg><rect x="0" y="1500" width="1080" height="420" fill="#7a4326" /><path d="M0 1500H1080" stroke="#9b5b36" strokeWidth="16" />{n(5).map((i) => <path key={i} d={`M0 ${1580 + i * 74}q300 ${20 - i * 8} 1080 0`} stroke="#693820" strokeWidth="6" fill="none" />)}
          {n(13).map((i) => <g key={i} transform={`translate(${[90, 180, 260, 800, 890, 960, 1010, 140, 850, 60, 940, 330, 760][i]} ${[1700, 1750, 1690, 1740, 1690, 1760, 1700, 1820, 1830, 1790, 1850, 1810, 1800][i] - (1 - mola(f, i, 10)) * 1500}) rotate(${i * 47})`}><ellipse rx="46" ry="30" fill="#3a1a0d" /><path d="M-40 0Q0 14 40 0" stroke="#7a4326" strokeWidth="7" fill="none" /></g>)}
          <ellipse cx="540" cy="1610" rx="390" ry="56" fill="#0003" /><ellipse cx="540" cy="1580" rx="370" ry="58" fill="#fff" /><ellipse cx="540" cy="1570" rx="230" ry="32" fill="#e6ddd0" /><path d="M800 1190C980 1170 980 1430 770 1420" fill="none" stroke="#fff" strokeWidth="52" /><path d="M260 1120H820Q820 1560 610 1570H470Q260 1560 260 1120Z" fill="#fff" /><path d="M720 1130Q730 1480 600 1560Q820 1540 820 1130Z" fill="#d8cbb9" opacity=".7" /><ellipse cx="540" cy="1120" rx="280" ry="70" fill="#efe6d8" /><clipPath id="xic"><ellipse cx="540" cy="1124" rx="256" ry="58" /></clipPath><g clipPath="url(#xic)"><rect x="260" y={1190 - nivel * 130} width="560" height="200" fill="#5a2c14" />{nivel > 0.9 && <g transform={`translate(540 1124) scale(${mola(f, 40, 14)} ${mola(f, 40, 14) * 0.34}) rotate(${f / 2})`}><path d="M0 120C-150 20 -130 -110 -50 -110 -20 -110 0 -90 0 -70 0 -90 20 -110 50 -110 130 -110 150 20 0 120Z" fill="#f6e2c4" /></g>}</g>
          {f > 4 && f < 42 && <path d={`M540 -20C${530 + sin(f / 2) * 9} 400 ${550 + sin(f / 3) * 8} 800 540 1130`} stroke="#5a2c14" strokeWidth={26 * v(f, 4, 10) * v(f, 36, 42, 1, 0)} fill="none" strokeLinecap="round" />}
          <g filter="url(#fumo)" stroke="#fff" strokeLinecap="round" fill="none" opacity={v(f, 26, 46, 0, 0.85)}>{n(4).map((i) => <path key={i} d={`M${420 + i * 80} 1060C${380 + i * 80 + sin(f / 9 + i) * 90} 860 ${470 + i * 70 + cos(f / 11 + i) * 110} 700 ${400 + i * 90 + sin(f / 8 + i * 2) * 130} ${430 - i * 30}`} strokeWidth={30 + i * 8} />)}</g></Svg>
        {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: f < 55 ? 300 : 270, lineHeight: 0.98, color: '#4a210f', opacity: v(loc(f), i * 6, 18 + i * 6), filter: `blur(${v(loc(f), i * 6, 20 + i * 6, 34, 0)}px)`, transform: `translateY(${v(loc(f), i * 6, 22 + i * 6, 130, 0)}px)` }}>{t}</div>)}</div>}</Tela>}
      {f >= 114 && <Fecho g={f - 115} c="#e9a45b" c2="#f8e9d3" />}<Grao f={0} o={0.2} modo="multiply" />
    </Tela>
  );
};

const ImovelIsometrico: Cena = ({ f }) => {
  // Casa em blocos isométricos: cada bloco cai e encaixa.
  const p = (x: number, y: number, z: number) => `${540 + (x - y) * 0.866 * 100} ${1390 + (x + y) * 50 - z * 100}`, poli = (...q: [number, number, number][]) => `M${q.map((a) => p(...a)).join('L')}Z`;
  const Bl: React.FC<{ x: number; y: number; z: number; w: number; d: number; h: number; c: [string, string, string]; a: number; children?: React.ReactNode }> = ({ x, y, z, w, d, h, c, a, children }) => { const e = mola(f, a, 11), sai1 = v(f, 106 + a / 6, 118 + a / 6, 0, 2700, (q) => q * q); return f < a ? null : <g transform={`translate(0 ${(1 - e) * -1100 - sai1})`} opacity={min(1, e * 3)}><path d={poli([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} fill={c[0]} /><path d={poli([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z])} fill={c[1]} /><path d={poli([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z])} fill={c[2]} />{children}</g>; };
  const luz = f > 58 ? '#ffe27a' : '#8fd0f0', bra: [string, string, string] = ['#fff', '#f1ece2', '#d5cdbd'];
  const JanE = ({ x, z, w = 0.9, h = 0.8, y }: { x: number; z: number; w?: number; h?: number; y: number }) => <path d={poli([x, y, z + h], [x + w, y, z + h], [x + w, y, z], [x, y, z])} fill={luz} stroke="#3b4454" strokeWidth="8" />;
  const JanD = ({ y, z, w = 0.9, h = 0.8, x }: { y: number; z: number; w?: number; h?: number; x: number }) => <path d={poli([x, y, z + h], [x, y + w, z + h], [x, y + w, z], [x, y, z])} fill={luz} stroke="#3b4454" strokeWidth="8" />;
  const arv = (x: number, y: number, a: number) => { const [X0, Y0] = p(x, y, 0.4).split(' ').map(Number), e = mola(f, a, 8); return <g key={`${x}${y}`} transform={`translate(${X0} ${Y0 - v(f, 106, 118, 0, 2700, (q) => q * q)}) scale(${e})`}><rect x="-9" y="-60" width="18" height="60" fill="#7a4a2c" /><ellipse cy="-110" rx="58" ry="74" fill="#3fa45a" /><ellipse cx="-14" cy="-126" rx="28" ry="38" fill="#69c97d" /></g>; };
  return (
    <Tela bg={f < 58 ? 'linear-gradient(#bfe7ff, #eaf6e8)' : f < 115 ? 'linear-gradient(#2a2f6b, #ff9d6b)' : '#1d2250'}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center' }}>{f < 115 && par(f).map((t, i) => <div key={t} style={{ overflow: 'hidden' }}><div style={{ ...Anton, lineHeight: 1.14, fontSize: 250, color: f < 58 && f < 55 ? '#1f4a66' : '#fff', transform: `translateY(${v(loc(f), i * 5, 18 + i * 5, 110, 0)}%)` }}>{t}</div></div>)}</div>
      <Svg><Bl x={-4} y={-4} z={0} w={8} d={8} h={0.4} c={['#8bd17c', '#a8754a', '#8c5d38']} a={0} />{f > 6 && f < 108 && <path d={poli([0.6, 2.2, 0.42], [1.7, 2.2, 0.42], [1.7, 4, 0.42], [0.6, 4, 0.42])} fill="#e8e0d0" />}{arv(-3.2, -2.6, 26)}
        <Bl x={-2.6} y={-2.6} z={0.4} w={4.8} d={4.6} h={2} c={bra} a={8}><JanE x={-2} z={1.1} y={2} w={1.5} /><path d={poli([0.7, 2, 2.1], [1.6, 2, 2.1], [1.6, 2, 0.4], [0.7, 2, 0.4])} fill="#c1552f" /><JanD y={-1.9} z={1.1} x={2.2} w={1.3} /><JanD y={0.1} z={1.1} x={2.2} w={1.3} /></Bl>
        <Bl x={-2.6} y={-2.6} z={2.4} w={3.6} d={4.6} h={1.9} c={bra} a={18}><JanE x={-2.1} z={2.9} y={2} w={1} /><JanE x={-0.6} z={2.9} y={2} w={1} /><JanD y={-1.8} z={2.9} x={1} w={2.6} /></Bl><Bl x={-3} y={-3} z={4.3} w={4.4} d={5.4} h={0.35} c={['#ff8a5c', '#e2653a', '#bf4c26']} a={28} /><Bl x={-2} y={-1.8} z={4.65} w={0.8} d={0.8} h={1} c={['#d7683d', '#b5512b', '#94401f']} a={34} />
        {arv(3.3, -2.8, 30)}{arv(3.2, 3, 33)}{arv(-3, 3.2, 36)}</Svg>
      {f > 62 && f < 112 && <div style={{ position: 'absolute', left: 130, right: 130, bottom: 50, background: '#fff', borderRadius: 50, padding: '34px 50px', display: 'flex', justifyContent: 'space-between', ...Inter, fontWeight: 700, fontSize: 50, color: '#1d2250', transform: `translateY(${(1 - mola(f, 62, 12)) * 400}px)` }}><span>3 quartos</span><span>2 vagas</span><span>120 m²</span></div>}
      {f >= 114 && <Fecho g={f - 116} c="#ff8a5c" />}
    </Tela>
  );
};

const Vitrine: Cena = ({ f }) => {
  const abre = v(f, 4, 24, 0, 1, vaivem), P: React.FC<{ x: number; a: number; t: string; preco: string; children: React.ReactNode }> = ({ x, a, t, preco, children }) => <g transform={`translate(${x} ${1250 + (1 - mola(f, a, 10)) * 700})`}><rect x="-140" y="0" width="280" height="340" fill="#fff" /><rect x="-160" y="-26" width="320" height="34" rx="8" fill="#ffd9c4" />{children}<g transform={`translate(0 170) scale(${mola(f, a + 14, 8)})`}><rect x="-112" y="-60" width="224" height="130" rx="26" fill="#ff4f6d" /><text textAnchor="middle" y="-12" fill="#fff" style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 32 }}>{t}</text><text textAnchor="middle" y="46" fill="#fff" style={{ fontFamily: 'Inter', fontWeight: 900, fontSize: 52 }}>{preco}</text></g></g>;
  return (
    <Tela bg={f < 115 ? '#ffb199' : '#ff4f6d'}>{f < 120 && <Tela s={{ transform: `scale(${v(f, 0, 90, 1, 1.05, (x) => x) + v(f, 106, 120, 0, 2.4, (x) => x * x)})`, opacity: v(f, 112, 119, 1, 0), transformOrigin: '50% 62%' }}>
      <Svg><rect x="60" y="560" width="960" height="1200" fill="#7a2038" /><rect x="100" y="600" width="880" height="1000" fill="#fff0e6" /><path d="M100 600H980V1000Q540 1120 100 1000Z" fill="#ffd9c4" />
        {f < 58 ? <><P x={270} a={18} t="tênis" preco="R$ 199"><g transform={`translate(0 -34) rotate(${sin(f / 10) * 3})`}><path d="M-130 0V-96Q-70 -60 -34 -112L70 -50Q130 -40 134 0Z" fill="#5b6cff" /><path d="M-134 0H138V24H-134Z" fill="#fff" stroke="#d8cfe8" strokeWidth="4" /><path d="M-20 -86L16 -110M10 -70L46 -90" stroke="#fff" strokeWidth="9" /></g></P><P x={810} a={24} t="bolsa" preco="R$ 149"><g transform={`translate(0 -34) rotate(${sin(f / 9) * 3})`}><path d="M-60 -130C-60 -230 60 -230 60 -130" fill="none" stroke="#c1552f" strokeWidth="18" /><path d="M-110 -140H110L134 4H-134Z" fill="#ff8a3d" /><rect x="-22" y="-104" width="44" height="50" rx="10" fill="#ffd166" /></g></P></> : <><P x={270} a={58} t="óculos" preco="R$ 89"><g transform={`translate(0 -110) rotate(${sin(f / 10) * 3})`}><circle cx="-68" r="56" fill="#23182e" /><circle cx="68" r="56" fill="#23182e" /><path d="M-16 -8Q0 -26 16 -8" stroke="#23182e" strokeWidth="16" fill="none" /><path d="M-96 -26L-66 20M40 -26L70 20" stroke="#fff" strokeOpacity=".5" strokeWidth="13" /></g></P><P x={810} a={64} t="relógio" preco="R$ 259"><g transform={`translate(0 -140) rotate(${sin(f / 9) * 3})`}><rect x="-42" y="-128" width="84" height="256" rx="22" fill="#23a58a" /><circle r="80" fill="#fff" stroke="#17302a" strokeWidth="18" /><path d={`M0 0V-48M0 0L${cos(f / 9) * 36} ${sin(f / 9) * 36}`} stroke="#17302a" strokeWidth="11" strokeLinecap="round" /></g></P></>}
        <g transform="translate(540 1590)"><rect x="-120" y={-240} width="240" height="250" fill="#ff4f6d" opacity={0} /></g><g transform={`translate(${-abre * 800} 0)`}><rect x="100" y="600" width="440" height="1000" fill="#b9f0ff" opacity=".5" /><path d="M160 1500L460 680M220 1540L500 780" stroke="#fff" strokeWidth="22" opacity=".7" /></g><g transform={`translate(${abre * 800} 0)`}><rect x="540" y="600" width="440" height="1000" fill="#b9f0ff" opacity=".5" /><path d="M600 1500L900 680" stroke="#fff" strokeWidth="22" opacity=".7" /></g><path d="M0 560H60V1760H0ZM1020 560H1080V1760H1020Z" fill="#ff8f7a" /><rect x="0" y="1600" width="1080" height="160" fill="#8f2b45" /><rect x="0" y="1760" width="1080" height="160" fill="#e8cfc4" />
        {n(8).map((i) => { const x = i * 135, h = 170 + sin(f / 7 + i) * 7; return <path key={i} d={`M${x} 480H${x + 135}V${480 + h}a67.500 58 0 0 1 -135 0Z`} fill={i % 2 ? '#fff' : '#ff4f6d'} style={{ filter: 'drop-shadow(0 14px 8px #7a203844)' }} />; })}<rect x="0" y="440" width="1080" height="56" fill="#7a2038" /></Svg>
      {f < 115 && <div style={{ position: 'absolute', left: 60, right: 60, top: 110, height: 290, borderRadius: 40, background: '#7a2038', boxShadow: '0 20px 0 #5a1428', display: 'grid', placeItems: 'center' }}>{n(26).map((i) => <i key={i} style={{ position: 'absolute', width: 22, height: 22, borderRadius: 20, left: i < 13 ? 26 + i * 74 : 26 + (i - 13) * 74, top: i < 13 ? 16 : 252, background: (i + floor(f / 4)) % 2 ? '#fff3c4' : '#ffb14a', boxShadow: (i + floor(f / 4)) % 2 ? '0 0 20px #ffe27a' : undefined }} />)}<div style={{ ...Anton, fontSize: 165, color: '#fff', transform: `scale(${mola(loc(f), 0, 9)})` }}>{par(f).join(' ')}</div></div>}</Tela>}
      {f >= 114 && <Fecho g={f - 115} c="#fff" />}
    </Tela>
  );
};

const EtiquetaDePreco: Cena = ({ f }) => {
  const gira = v(f, 46, 64, 0, 180, vaivem), bal = Math.exp(-f / 34) * sin(f / 5) * 17 + sin(f / 15) * 5, preco = floor(v(f, 58, 86, 399, 199, vaivem)), B = f >= 55;
  const Et: React.FC<{ bg: string; children: React.ReactNode; verso?: boolean }> = ({ bg, children, verso }) => <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: verso ? 'rotateY(180deg)' : undefined }}><svg viewBox="0 0 760 1080" width="760" height="1080" style={{ position: 'absolute', filter: 'drop-shadow(0 50px 50px #0006)' }}><path fillRule="evenodd" d="M200 0H560L760 200V1020Q760 1080 700 1080H60Q0 1080 0 1020V200ZM380 90A52 52 0 1 0 380 194A52 52 0 1 0 380 90Z" fill={bg} /><circle cx="380" cy="142" r="62" fill="none" stroke="#d9b45a" strokeWidth="18" /><path d="M46 230V1000Q46 1034 80 1034H680Q714 1034 714 1000V230" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="6" strokeDasharray="22 16" /></svg><div style={{ position: 'absolute', left: 40, right: 40, top: 260, bottom: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>{children}</div></div>;
  return (
    <Tela bg={f < 55 ? 'radial-gradient(circle at 50% 50%, #20c997, #077a5a)' : f < 115 ? 'radial-gradient(circle at 50% 50%, #ffdd3d, #ffad0d)' : '#077a5a'}>
      <Svg s={{ opacity: f < 115 ? 0.14 : 0 }}>{n(40).map((i) => <text key={i} x={(i % 5) * 250 - 60 + (floor(i / 5) % 2) * 120} y={140 + floor(i / 5) * 250 + ((f * 2) % 250) - 120} fill="#fff" style={{ fontFamily: 'Anton', fontSize: 170 }}>%</text>)}</Svg>
      {f < 120 && <div style={{ position: 'absolute', left: 0, right: 0, top: -100, transformOrigin: '540px 0', transform: `translateY(${(1 - mola(f, -3, 12)) * -1700 - v(f, 107, 118, 0, 2300, (x) => x * x)}px) rotate(${bal}deg)` }}><svg width="1080" height="620" style={{ position: 'absolute' }}><path d="M540 0C500 200 520 380 540 560" stroke="#f3e2b6" strokeWidth="14" fill="none" /></svg><div style={{ position: 'absolute', left: 160, top: 420, width: 760, height: 1080, perspective: 2200 }}><div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${gira}deg)` }}><Et bg="#ff3d5a"><div style={{ ...Anton, lineHeight: 1.1, fontSize: 330, color: '#fff' }}>SEU</div><div style={{ ...Anton, lineHeight: 1.1, fontSize: 300, color: '#ffe27a' }}>VÍDEO</div></Et><Et bg="#17302a" verso><div style={{ ...Anton, fontSize: 118, color: '#fff' }}>FEITO POR IA</div><div style={{ ...Inter, fontWeight: 600, fontSize: 56, color: '#ffffff99', margin: '40px 0 0', position: 'relative' }}>de R$ 399<i style={{ position: 'absolute', left: -10, top: 30, height: 8, background: '#ff3d5a', width: `${v(f, 66, 76, 0, 108)}%` }} /></div><div style={{ ...Anton, fontSize: 330, lineHeight: 1.15, color: '#ffdd3d', transform: `scale(${1 + 0.12 * sin(v(f, 84, 94) * PI)})` }}>{preco}</div></Et></div></div></div>}
      {B && f > 84 && f < 112 && <Svg>{n(34).map((i) => { const g = f - 84, a = r(i) * PI * 2, d = r(i + 5, 14, 40) * g; return <rect key={i} x={540 + cos(a) * d} y={1000 + sin(a) * d + g * g * 0.9} width="26" height="16" fill={['#ff3d5a', '#fff', '#17302a', '#20c997'][i % 4]} transform={`rotate(${g * 20 + i * 30} ${540 + cos(a) * d} ${1000 + sin(a) * d + g * g * 0.9})`} />; })}</Svg>}
      {f >= 113 && <Fecho g={f - 115} c="#ffdd3d" />}
    </Tela>
  );
};

const Cupom: Cena = ({ f }) => {
  const corta = v(f, 58, 82, 0, 1, (x) => x), cai = v(f, 82, 100, 0, 1, (x) => x * x), Metade: React.FC<{ topo?: boolean }> = ({ topo }) => <svg viewBox="0 0 900 1240" width="900" height="1240" style={{ position: 'absolute', filter: 'drop-shadow(0 30px 40px #6b008044)', clipPath: topo ? 'inset(0 0 480px 0)' : 'inset(760px 0 0 0)', transform: topo ? undefined : `translateY(${cai * 260}px) rotate(${cai * 9}deg)`, overflow: 'visible' }}><path d={`M40 0H860Q900 0 900 40V690A60 60 0 0 0 900 830V1200Q900 1240 860 1240H40Q0 1240 0 1200V830A60 60 0 0 0 0 690V40Q0 0 40 0Z`} fill="#fff" /><rect x="0" y="0" width="900" height="250" rx="40" fill="#ff2e93" /><rect x="0" y="120" width="900" height="130" fill="#ff2e93" /></svg>;
  return (
    <Tela bg={f < 115 ? 'linear-gradient(150deg, #c86bff, #7a2bff)' : '#7a2bff'}>
      <Svg s={{ opacity: f < 115 ? 0.18 : 0 }}>{n(12).map((i) => <rect key={i} x={-600 + ((i * 260 + f * 4) % 3100)} y="-200" width="120" height="2500" fill="#fff" transform="rotate(20 540 960)" />)}</Svg>
      {f < 120 && <div style={{ position: 'absolute', left: 90, top: 330, width: 900, height: 1240, transform: `scale(${mola(f, -3, 10)}) rotate(${-4 + sin(f / 13) * 2}deg) translateY(${v(f, 107, 118, 0, 1900, (x) => x * x)}px)` }}><Metade /><Metade topo />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center', ...Anton, fontSize: 130, color: '#fff', letterSpacing: '.04em' }}>CUPOM</div><div style={{ position: 'absolute', left: 0, right: 0, top: 285, textAlign: 'center' }}>{f < 55 ? <div style={{ ...Anton, fontSize: 215, lineHeight: 1.08, color: '#2a0a52', transform: `scale(${mola(f, 6, 9)})` }}>SEU<br />VÍDEO</div> : <><div style={{ ...Anton, fontSize: 290, color: '#ff2e93', lineHeight: 1.12, transform: `scale(${mola(f, 55, 8)})` }}>50%</div><div style={{ ...Anton, fontSize: 120, color: '#2a0a52' }}>FEITO POR IA</div></>}</div>
        <svg viewBox="0 0 900 1240" width="900" height="1240" style={{ position: 'absolute', overflow: 'visible' }}><path d="M70 760H830" stroke="#c9b6e6" strokeWidth="8" strokeDasharray="28 20" />{f >= 55 && f < 90 && <path d={`M0 760H${corta * 900}`} stroke="#7a2bff" strokeWidth="10" />}{f > 48 && f < 92 && <g transform={`translate(${-90 + corta * 1160} 760)`}>{[1, -1].map((s) => <g key={s} transform={`rotate(${s * abs(sin(f / 2)) * 22}) scale(1 ${s})`}><path d="M-10 0L190 -16V8Z" fill="#d6dae3" stroke="#7d8494" strokeWidth="4" /><circle cx="-76" cy="34" r="46" fill="none" stroke="#ff2e93" strokeWidth="24" /></g>)}<circle r="12" fill="#444" /></g>}</svg>
        <div style={{ position: 'absolute', left: 90, right: 90, top: 850, textAlign: 'center', transform: `translateY(${cai * 260}px) rotate(${cai * 9}deg)` }}><div style={{ display: 'flex', height: 190, justifyContent: 'space-between' }}>{n(38).map((i) => <i key={i} style={{ width: r(i, 4, 17), background: '#2a0a52', transform: `scaleY(${v(f, 10 + i / 3, 18 + i / 3)})` }} />)}</div><div style={{ ...Mono, fontWeight: 800, fontSize: 64, letterSpacing: '.18em', color: '#2a0a52', marginTop: 26 }}>FUSE50</div></div></div>}
      {f >= 113 && <Fecho g={f - 115} c="#ffd84d" />}
    </Tela>
  );
};

const CaixaSurpresa: Cena = ({ f }) => {
  const abre = v(f, 20, 34, 0, 1), treme = f > 6 && f < 22 ? sin(f * 2.4) * (f - 6) * 0.35 : 0, sobe = mola(f, 24, 9);
  return (
    <Tela bg={f < 55 ? 'radial-gradient(circle at 50% 60%, #ffe27a, #ff9f43)' : f < 115 ? 'radial-gradient(circle at 50% 60%, #ff9ad5, #d6336c)' : '#5f1fd0'}>
      <Svg>{f > 22 && f < 118 && <g transform={`translate(540 1180) rotate(${f})`} opacity=".35">{n(14).map((i) => <path key={i} d="M0 0L-90 -1500H90Z" fill="#fff" transform={`rotate(${i * 25.7}) scale(${abre})`} />)}</g>}
        {f > 22 && n(60).map((i) => { const g = f - 22 - r(i) * 30, a = -PI / 2 + r(i + 1, -0.9, 0.9), d = r(i + 2, 24, 56), x = 540 + cos(a) * d * g, y = 1180 + sin(a) * d * g + g * g * 0.75; return g > 0 && f < 118 && <g key={i} transform={`translate(${x} ${y}) rotate(${g * r(i, -18, 18)}) scale(${cos(g / 3 + i)} 1)`}>{i % 3 ? <rect x="-14" y="-20" width="28" height="40" fill={[L, '#ff3d77', '#28c8ff', '#fff', '#7a4bff'][i % 5]} /> : <circle r="16" fill={[L, '#ff3d77', '#28c8ff'][i % 3 + (i % 2)]} />}</g>; })}</Svg>
      {f < 115 && f > 22 && <div style={{ position: 'absolute', left: 0, right: 0, top: 330 + (1 - sobe) * 900, textAlign: 'center', transform: `scale(${sobe}) rotate(${sin(f / 12) * 3}deg)` }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.1, fontSize: f < 55 ? 350 : 300, color: '#fff', WebkitTextStroke: '30px #5f1fd0', paintOrder: 'stroke fill', transform: `scale(${f < 55 ? 1 : mola(f, 55 + i * 4, 8)})` }}>{t}</div>)}</div>}
      {f < 120 && <Svg s={{ transform: `translate(${treme}px, ${(1 - mola(f, -3, 10)) * 1000 + v(f, 107, 118, 0, 1000, (x) => x * x)}px) rotate(${treme / 3}deg)`, transformOrigin: '50% 85%' }}><ellipse cx="540" cy="1690" rx="430" ry="46" fill="#0003" /><path d="M200 1220H880V1590Q880 1690 780 1690H300Q200 1690 200 1590Z" fill="#7a4bff" /><path d="M200 1220H880V1300H200Z" fill="#5a2bd6" /><rect x="470" y="1220" width="140" height="470" fill={L} /><path d="M250 1300V1580Q250 1640 300 1640" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="20" strokeLinecap="round" />
        <g transform={`translate(${880 + abre * 80} ${1220 + abre * 40}) rotate(${abre * 118}) translate(-880 -1220)`}><rect x="160" y="1080" width="760" height="160" rx="34" fill="#8f63ff" /><rect x="470" y="1080" width="140" height="160" fill={L} /><path d="M540 1080C420 900 250 980 330 1070 380 1110 480 1090 540 1080C660 900 830 980 750 1070 700 1110 600 1090 540 1080Z" fill={L} stroke="#8fbf00" strokeWidth="12" /><circle cx="540" cy="1076" r="38" fill="#d9ff5a" /></g></Svg>}
      {f >= 113 && <Fecho g={f - 115} />}
    </Tela>
  );
};

const ProdutoNoPalco: Cena = ({ f }) => {
  // Um frasco no pedestal: a cor da linha muda e a câmera dá a volta.
  const cor = f < 55 ? '#ff7a59' : '#7c8cff', marca = React.useMemo(() => marcaGeo(0.7, 0.16), []), fundo = f < 55 ? '#ffd6c7' : f < 115 ? '#d5dbff' : '#ecf7c8', giro = v(f, 0, 55, -1.5, 0.2, vaivem) + v(f, 50, 72, 0, PI * 2, vaivem) + f / 160 + 0.55;
  const perfil = React.useMemo(() => [[0, -2.2], [1.15, -2.2], [1.3, -2.05], [1.3, 0.9], [1.15, 1.25], [0.55, 1.45], [0.5, 1.6], [0, 1.6]].map(([x, y]) => new THREE.Vector2(x, y)), []);
  const rot = React.useMemo(() => { const faz = (a: string, b: string) => { const k = document.createElement('canvas'); k.width = 2048; k.height = 512; const x = k.getContext('2d')!; x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const o of [512, 1536]) { x.font = '190px Anton'; x.fillText(a, o, 150); x.fillText(b, o, 365); } const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; return [faz('SEU', 'VÍDEO'), faz('FEITO', 'POR IA')]; }, []);
  return (
    <Tela bg={`linear-gradient(#fff, ${fundo} 55%, ${fundo})`}>
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center' }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.05, fontSize: f < 55 ? 330 : 285, color: cor, opacity: 0.92, letterSpacing: `${v(loc(f), 0, 26, 0.16, 0)}em` }}>{t}</div>)}</div>}
      <ThreeCanvas flat width={1080} height={1920} shadows camera={{ fov: 32, position: [0, 1.6, 20], near: 0.1, far: 100 }} style={{ position: 'absolute', inset: 0 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}><Luzes placas={[['#fff', 8, 0, 9, 4], ['#fff', 5, -9, 2, 3], ['#fff', 5, 9, 0, 2], [cor, 3, 3, -8, 4]]} fundo="#b9b2ac" força={0.85} /><directionalLight position={[-5, 9, 7]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-bottom={-10} />
        <group position={[0, -1.4, 0]}>{[[2.6, 0.7, -3.9], [3.6, 0.6, -4.55]].map(([R, h, y], i) => <mesh key={i} receiveShadow castShadow position={[0, y - (1 - mola(f, i * 3 - 4, 13)) * 9, 0]}><cylinderGeometry args={[R, R, h, 96]} /><meshPhysicalMaterial color={f >= 115 ? '#a9d62a' : cor} roughness={0.5} /></mesh>)}
          {f < 120 && <group position={[0, -1.35 + (1 - mola(f, 2, 10)) * 12, 0]} rotation={[0, giro, 0]} scale={v(f, 108, 118, 1, 0.001, vaivem)}><mesh castShadow><latheGeometry args={[perfil, 96]} /><meshPhysicalMaterial color={cor} roughness={0.22} clearcoat={1} /></mesh><mesh castShadow position={[0, 2.05, 0]}><cylinderGeometry args={[0.62, 0.62, 0.95, 64]} /><meshPhysicalMaterial color="#1d1d22" roughness={0.3} clearcoat={0.6} /></mesh><mesh position={[0, -0.6, 0]}><cylinderGeometry args={[1.315, 1.315, 2.05, 96, 1, true]} /><meshBasicMaterial map={rot[f < 60 ? 0 : 1]} transparent toneMapped={false} /></mesh></group>}
          {f >= 113 && <group position={[0, 0.2, 0]} scale={mola(f, 114, 11) * 0.95} rotation={[0.08, -0.4 + sin(f / 16) * 0.2, 0]}>{marca.map((g, i) => <mesh key={i} geometry={g} castShadow><meshPhysicalMaterial color={L} roughness={0.25} clearcoat={1} /></mesh>)}</group>}
          {f < 118 && n(9).map((i) => <mesh key={i} castShadow position={[cos(i * 0.7 + f / 40) * (3.2 + (i % 3) * 0.4), -1 + sin(f / 14 + i * 1.6) * 0.5 + (i % 4), sin(i * 0.7 + f / 40) * 2.6]} scale={mola(f, 10 + i * 2, 9) * r(i, 0.2, 0.42)}><sphereGeometry args={[1, 40, 40]} /><meshPhysicalMaterial color={i % 2 ? '#fff' : cor} roughness={0.2} clearcoat={1} /></mesh>)}</group></ThreeCanvas>
      {f >= 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}><Nome t={165} c="#1d1d22" s={{ opacity: v(f, 124, 138) }} /><Site t={50} c="#1d1d22" s={{ opacity: v(f, 132, 146) }} /></div>}
    </Tela>
  );
};

const Velocimetro: Cena = ({ f }) => {
  const k = f < 55 ? v(f, 6, 48, 0, 0.62, vaivem) : v(f, 55, 90, 0.62, 1, vaivem) + sin(f * 1.3) * 0.006, a = -130 + k * 260, km = floor(k * 280), cor = k > 0.8 ? '#ff3b30' : L, R = 400;
  const arco = (r0: number, a0: number, a1: number) => { const q = (d: number) => [540 + r0 * sin((d * PI) / 180), 1080 - r0 * cos((d * PI) / 180)]; const [x0, y0] = q(a0), [x1, y1] = q(a1); return `M${x0} ${y0}A${r0} ${r0} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  return (
    <Tela bg="#08090b"><Svg s={{ transform: f > 80 && f < 112 ? `translate(${r(f, -9, 9)}px, ${r(f + 1, -9, 9)}px)` : undefined, opacity: v(f, 108, 118, 1, 0) }}>
        {n(44).map((i) => { const an = r(i) * PI * 2, t = ((f * (0.3 + k * 2.4) + r(i + 6) * 40) % 40) / 40, d0 = 520 + t * 900; return <path key={i} d={`M${540 + cos(an) * d0} ${1080 + sin(an) * d0}L${540 + cos(an) * (d0 + 60 + k * 330)} ${1080 + sin(an) * (d0 + 60 + k * 330)}`} stroke={i % 4 ? '#fff' : cor} strokeWidth={3 + t * 8} opacity={k * 0.8 * t} strokeLinecap="round" />; })}
        <circle cx="540" cy="1080" r="480" fill="#101216" stroke="#2b2f37" strokeWidth="14" /><path d={arco(430, -130, 130)} stroke="#23262d" strokeWidth="44" fill="none" strokeLinecap="round" /><path d={arco(430, -130, max(-129, a))} stroke={cor} strokeWidth="44" fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 26px ${cor})` }} />
        {n(29).map((i) => { const d = -130 + (i * 260) / 28, forte = i % 4 === 0; return <g key={i} transform={`rotate(${d} 540 1080)`} opacity={v(f, i / 3, i / 3 + 8)}><rect x={forte ? 535 : 537.5} y={1080 - R + 10} width={forte ? 10 : 5} height={forte ? 46 : 26} fill={d <= a ? '#fff' : '#565b66'} />{forte && <text transform={`translate(540 ${1080 - R + 104}) rotate(${-d})`} textAnchor="middle" y="14" fill={d <= a ? '#fff' : '#565b66'} style={{ fontFamily: 'Inter', fontWeight: 700, fontSize: 42 }}>{i * 10}</text>}</g>; })}
        <g transform={`rotate(${a} 540 1080)`}><path d="M526 1110L536 730H544L554 1110Z" fill={cor} style={{ filter: `drop-shadow(0 0 14px ${cor})` }} /></g><circle cx="540" cy="1080" r="46" fill="#23262d" stroke={cor} strokeWidth="9" /><text x="540" y="1330" textAnchor="middle" fill="#fff" style={{ fontFamily: 'Anton', fontSize: 190 }}>{km}</text><text x="540" y="1390" textAnchor="middle" fill="#8b919d" style={{ fontFamily: 'Inter', fontWeight: 600, fontSize: 42 }}>km/h</text></Svg>
      {f < 115 && <><div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', ...Inter, fontWeight: 900, fontStyle: 'italic', textTransform: 'uppercase', letterSpacing: '-.06em', fontSize: f < 55 ? 200 : 160, color: '#fff', transform: `translateX(${v(loc(f), 0, 14, -1300, 0)}px) skewX(${v(loc(f), 6, 18, -30, 0)}deg)` }}>{par(f).join(' ')}</div><div style={{ position: 'absolute', left: 90, right: 90, bottom: 150, display: 'flex', gap: 12 }}>{n(16).map((i) => <i key={i} style={{ flex: 1, height: 64, transform: 'skewX(-16deg)', background: i / 16 < k ? (i > 11 ? '#ff3b30' : L) : '#23262d' }} />)}</div></>}
      {f >= 113 && <Fecho g={f - 115} />}
    </Tela>
  );
};

const Batimento: Cena = ({ f }) => {
  const b = (f % 24) / 24, bat = Math.exp(-b * 6) + 0.5 * Math.exp(-abs(b - 0.28) * 14), ecg = `M-60 1330${n(6).map((i) => { const x = i * 240 - 60; return `L${x + 60} 1330L${x + 80} 1300L${x + 100} 1330H${x + 120}L${x + 134} 1350L${x + 152} 1130L${x + 172} 1430L${x + 188} 1330H${x + 206}Q${x + 222} 1284 ${x + 238} 1330`; }).join('')}`, t = v(f, 4, 108, 0, 1, (x) => x), claro = f < 55;
  return (
    <Tela bg={f < 55 ? 'linear-gradient(#eafaf7, #bfeee4)' : f < 115 ? 'linear-gradient(#0e6b63, #063b3a)' : '#063b3a'}>
      {f < 118 && <Tela s={{ opacity: v(f, 108, 118, 1, 0) }}><Svg><g stroke={claro ? '#0e6b63' : '#fff'} strokeOpacity=".1" strokeWidth="3">{n(18).map((i) => <path key={i} d={`M${i * 65} 0V1920M0 ${i * 113}H1080`} />)}</g>{n(3).map((i) => { const q = ((f + i * 14) % 42) / 42; return <circle key={i} cx="540" cy="560" r={230 + q * 420} fill="none" stroke="#ff5a6e" strokeWidth={14 * (1 - q)} opacity={1 - q} />; })}
          <g transform={`translate(540 580) scale(${(15 + bat * 2.4) * mola(f, -3, 10)}) translate(-12 -12)`}><path d="M12 21C4 15 1.500 11.500 2.300 7.800 3.200 3.500 8.600 2.300 12 6.800 15.400 2.300 20.800 3.500 21.700 7.800 22.500 11.500 20 15 12 21Z" fill="#ff5a6e" /><path d="M12 21C20 15 22.500 11.500 21.700 7.800 21.300 6 20 4.700 18.400 4.200 20 9 17 15 12 21Z" fill="#e03a52" /><path d="M5 8.500Q5.400 5.900 7.800 5.500" stroke="#fff" strokeOpacity=".7" strokeWidth="1.200" fill="none" strokeLinecap="round" /><path d="M12 9V16M8.500 12.500H15.500" stroke="#fff" strokeWidth="2.200" strokeLinecap="round" /></g>
          <path d={ecg} fill="none" stroke={claro ? '#0e6b63' : L} strokeOpacity=".18" strokeWidth="13" /><path d={ecg} fill="none" stroke={claro ? '#0e6b63' : L} strokeWidth="13" strokeLinejoin="round" pathLength={1} strokeDasharray={`${t} 2`} style={{ filter: claro ? undefined : 'drop-shadow(0 0 18px #C6FF00)' }} /></Svg>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 90, textAlign: 'center' }}><div style={{ ...Inter, fontWeight: 800, fontSize: f < 55 ? 210 : 178, color: claro ? '#06403c' : '#fff', opacity: v(loc(f), 0, 12), transform: `translateY(${v(loc(f), 0, 16, 70, 0)}px)` }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div><div style={{ ...Inter, fontWeight: 600, fontSize: 48, letterSpacing: '-.02em', color: claro ? '#0e6b63' : '#a9dcd4', marginTop: 34 }}>{72 + floor(sin(f / 20) * 4)} batimentos por minuto</div></div></Tela>}
      {f >= 113 && <Fecho g={f - 115} c="#ff5a6e" />}
    </Tela>
  );
};

export default {
  'hamburguer-explodido': Hamburguer, 'cafe-fumegante': CafeFumegante, 'imovel-isometrico': ImovelIsometrico, vitrine: Vitrine, 'etiqueta-de-preco': EtiquetaDePreco, 'cupom-recortado': Cupom, 'caixa-surpresa': CaixaSurpresa, 'produto-no-palco': ProdutoNoPalco, velocimetro: Velocimetro, batimento: Batimento,
};
