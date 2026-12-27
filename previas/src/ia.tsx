// Pacote Tecnologia e IA: conversa, voz, redes, painéis e hologramas.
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

const Conversa: Cena = ({ f }) => {
  const q = 'cria um vídeo da minha marca', resp = f < 74 ? '' : 'Pronto. Seu vídeo foi feito por IA.', letras = q.slice(0, floor(v(f, 6, 34, 0, q.length, (x) => x))), enviado = f >= 40, sobe = v(f, 40, 52, 0, 1, vaivem), dig = resp.slice(0, floor(v(f, 74, 92, 0, resp.length, (x) => x)));
  const bolha: S = { ...Inter, fontWeight: 600, letterSpacing: '-.03em', whiteSpace: 'normal', lineHeight: 1.25, fontSize: 62 };
  return (
    <Tela bg="linear-gradient(170deg, #17181d, #0c0d10)">
      <div style={{ position: 'absolute', left: 540, top: 900, width: 1300, height: 1300, margin: -650, borderRadius: '50%', background: 'conic-gradient(#7a5cff, #28c8ff, #C6FF00, #ff6bd0, #7a5cff)', filter: 'blur(170px)', opacity: 0.2 + 0.18 * v(f, 40, 60), transform: `rotate(${f * 3}deg)` }} />
      {f < 118 && <div style={{ position: 'absolute', inset: 0, opacity: v(f, 110, 118, 1, 0) }}>
        {!enviado && <div style={{ position: 'absolute', left: 80, top: 470, ...Inter, fontWeight: 600, fontSize: 130, color: '#fff', lineHeight: 1.05, opacity: v(f, 0, 10) }}>O que vamos<br />criar hoje?</div>}
        {enviado && <div style={{ position: 'absolute', right: 70, top: 1160 - sobe * 820, maxWidth: 760, padding: '44px 56px', borderRadius: '64px 64px 16px 64px', background: '#2f323b', color: '#fff', ...bolha }}>{q}</div>}
        {f >= 52 && <div style={{ position: 'absolute', left: 70, top: 660, right: 70 }}><div style={{ display: 'flex', gap: 28, alignItems: 'center', marginBottom: 34 }}><div style={{ width: 92, height: 92, borderRadius: 50, background: L, display: 'grid', placeItems: 'center', transform: `scale(${mola(f, 52)}) rotate(${f < 74 ? f * 8 : 0}deg)` }}><Marca w={56} c={K} /></div>{f < 74 && <div style={{ ...bolha, fontWeight: 500, backgroundImage: `linear-gradient(90deg, #6d717c ${(f * 5) % 140 - 40}%, #fff ${(f * 5) % 140 - 20}%, #6d717c ${(f * 5) % 140}%)`, WebkitBackgroundClip: 'text', color: 'transparent' }}>Criando as cenas</div>}{f >= 74 && <div style={{ ...bolha, color: '#fff' }}>Fusemotion</div>}</div>
          <div style={{ ...bolha, color: '#e8eaee', minHeight: 180 }}>{dig}</div>
          {f >= 80 && <div style={{ height: 520, borderRadius: 60, overflow: 'hidden', position: 'relative', background: 'linear-gradient(135deg, #6a3df0, #ff4f7b 60%, #ffb14a)', transform: `translateY(${v(f, 80, 96, 200, 0)}px)`, opacity: v(f, 80, 90) }}><Meio s={{ paddingBottom: 30 }}>{['FEITO', 'POR IA'].map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.1, fontSize: 185, color: i ? L : '#fff', transform: `scale(${mola(f, 84 + i * 4, 9)})` }}>{t}</div>)}</Meio><div style={{ position: 'absolute', left: 50, right: 50, bottom: 50, height: 14, borderRadius: 9, background: '#ffffff55' }}><div style={{ width: `${v(f, 88, 118, 0, 100, (x) => x)}%`, height: 14, borderRadius: 9, background: '#fff' }} /></div></div>}</div>}
        <div style={{ position: 'absolute', left: 60, right: 60, top: v(f, 40, 52, 860, 1600, vaivem), minHeight: 230, padding: '52px 56px', boxSizing: 'border-box', borderRadius: 74, background: '#23252c', boxShadow: '0 30px 80px #0008, inset 0 0 0 3px #ffffff18', ...bolha, color: '#fff', transform: `scale(${mola(f, -3, 13)})` }}>{enviado ? <span style={{ color: '#7d818c' }}>Peça uma mudança</span> : <>{letras}<span style={{ opacity: f % 16 < 10 ? 1 : 0, color: L }}>|</span></>}<div style={{ position: 'absolute', right: 34, bottom: 34, width: 104, height: 104, borderRadius: 60, background: f > 30 && !enviado ? L : '#4a4d57', display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.2 * sin(v(f, 35, 41) * PI)})` }}><svg width="52" viewBox="0 0 24 24" fill="none" stroke={K} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V4M5 11L12 4L19 11" /></svg></div></div></div>}
      {f >= 116 && <Fecho g={f - 117} />}
    </Tela>
  );
};

const OrbeDeVoz: Cena = ({ f }) => {
  const fala = abs(sin(f / 4)) * 0.6 + abs(sin(f / 7 + 1)) * 0.5, e = mola(f, -2, 10) * (1 + fala * 0.12) * v(f, 108, 122, 1, 0.62, vaivem), cor = ['#7a5cff', '#28c8ff', '#C6FF00', '#ff6bd0', '#ff9d42'];
  return (
    <Tela bg="radial-gradient(circle at 50% 38%, #16182a, #050609 70%)">
      <div style={{ position: 'absolute', left: 540, top: v(f, 108, 124, 760, 620, vaivem), transform: `scale(${e})` }}>
        {n(3).map((i) => { const t = ((f + i * 13) % 40) / 40; return <div key={i} style={{ position: 'absolute', width: 640, height: 640, margin: -320, borderRadius: '50%', border: '4px solid #9fb4ff', transform: `scale(${1 + t * 0.8})`, opacity: (1 - t) * 0.5 * v(f, 105, 115, 1, 0) }} />; })}
        <div style={{ position: 'absolute', width: 760, height: 760, margin: -380, borderRadius: '50%', background: 'conic-gradient(#7a5cff, #28c8ff, #C6FF00, #ff6bd0, #7a5cff)', filter: 'blur(90px)', opacity: 0.65, transform: `rotate(${f * 4}deg)` }} />
        <div style={{ position: 'absolute', width: 620, height: 620, margin: -310, borderRadius: '50%', overflow: 'hidden', background: '#0d1030' }}>{cor.map((c, i) => <div key={c} style={{ position: 'absolute', left: 310 + cos(f / (9 + i) + i * 1.3) * 170 - 230, top: 310 + sin(f / (8 + i) + i * 2.1) * 170 - 160, width: 460, height: 320, borderRadius: '50%', background: c, filter: 'blur(46px)', mixBlendMode: 'screen', opacity: 0.85, transform: `rotate(${f * (3 + i)}deg)` }} />)}<div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 32% 22%, #ffffffe0, #fff0 26%), radial-gradient(circle at 50% 50%, #0000 60%, #ffffff66 73%)', boxShadow: 'inset 0 -40px 80px #0c0a3a99' }} /></div></div>
      {f < 115 && <><div style={{ position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center' }}>{(f < 55 ? ['Seu vídeo'] : ['Feito por IA']).map((t) => <div key={t} style={{ ...Inter, fontWeight: 700, fontSize: 168, color: '#fff' }}>{[...t].map((c, i) => <span key={i} style={{ opacity: v(loc(f), 3 + i * 2, 9 + i * 2, 0.12, 1), filter: `blur(${v(loc(f), 3 + i * 2, 9 + i * 2, 12, 0)}px)` }}>{c}</span>)}</div>)}<div style={{ ...Inter, fontWeight: 500, letterSpacing: '-.02em', fontSize: 46, color: '#9aa1b8', marginTop: 34 }}>{f < 55 ? 'ouvindo você' : 'respondendo'}</div></div>
        <Svg>{n(27).map((i) => { const h = 18 + (abs(sin(f / 4 + i * 0.9)) * 120 + abs(sin(f / 6 + i * 1.7)) * 60) * Math.exp(-(((i - 13) / 7) ** 2)); return <rect key={i} x={540 + (i - 13) * 26 - 7} y={1660 - h / 2} width="14" height={h} rx="7" fill={i % 5 ? '#fff' : L} />; })}</Svg></>}
      {f >= 115 && <Pe3 f={f - 4} c="#fff" topo={640} />}{f >= 112 && <Marca w={210} c="#fff" s={{ position: 'absolute', left: 435, top: 545, opacity: v(f, 114, 126), transform: `scale(${mola(f, 114)})` }} />}
    </Tela>
  );
};

const RedeNeural: Cena = ({ f }) => {
  const cam = [4, 7, 7, 5, 2], nos = cam.flatMap((q, c) => n(q).map((i) => ({ c, x: 120 + c * 210, y: 960 + (i - (q - 1) / 2) * 200 }))), fim = v(f, 106, 124, 0, 1, vaivem);
  const lig = nos.flatMap((a, i) => nos.flatMap((b, j) => (b.c === a.c + 1 && r(i * 40 + j) > 0.22 ? [{ a, b, k: i * 40 + j }] : [])));
  return (
    <Tela bg="radial-gradient(circle at 50% 50%, #0b2036, #04070d 75%)">
      <Svg s={{ transform: `perspective(2200px) rotateY(${sin(f / 26) * 22}deg) rotateX(${cos(f / 30) * 8}deg) scale(${1 + fim * 0.5})`, opacity: 1 - fim * 0.86 }}>
        {lig.map(({ a, b, k }) => { const e = v(f, a.c * 6, a.c * 6 + 14), t = (f / 26 + r(k)) % 1, d = `M${a.x} ${a.y}C${a.x + 105} ${a.y} ${b.x - 105} ${b.y} ${b.x} ${b.y}`; return <g key={k}><path d={d} fill="none" stroke="#4fa8ff" strokeOpacity={0.12 + r(k + 1) * 0.3} strokeWidth="3" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - e} />{e >= 1 && r(k + 2) > 0.45 && <path d={d} fill="none" stroke={f < 55 ? '#7fe7ff' : L} strokeWidth="7" strokeLinecap="round" pathLength={1} strokeDasharray=".07 2" strokeDashoffset={-t} />}</g>; })}
        {nos.map((q, i) => { const e = mola(f, q.c * 6 + (i % 5), 9), p = abs(sin(f / 7 + i * 1.7 - q.c)); return <g key={i} transform={`translate(${q.x} ${q.y}) scale(${e})`}><circle r={52 + p * 22} fill={f < 55 ? '#33b8ff' : L} opacity={0.13 + p * 0.16} /><circle r="27" fill="#06111d" stroke={f < 55 ? '#7fe7ff' : L} strokeWidth="7" /><circle r={7 + p * 9} fill="#fff" /></g>; })}</Svg>
      <Tela s={{ background: 'radial-gradient(ellipse 560px 380px at 50% 50%, #04070dee 40%, #0000)' }} />
      <Fala f={f} t={350} />{f >= 115 && <Fecho g={f - 116} />}
    </Tela>
  );
};

const Chip: Cena = ({ f }) => {
  const trilhas = React.useMemo(() => n(44).map((i) => { const lado = i % 4, p = (floor(i / 4) - 5) * 50, d1 = r(i, 60, 190), d2 = r(i + 90, 260, 900), dv = (p > 0 ? 1 : -1) * r(i + 50, 20, 150); const P = (a: number, b: number) => [[a, b], [b, a], [-a, b], [b, -a]][lado].map((z, k) => z + (k ? 960 : 540)).join(' '); return `M${P(300, p)}L${P(300 + d1, p)}L${P(300 + d1 + abs(dv), p + dv)}L${P(300 + d1 + abs(dv) + d2, p + dv)}`; }), []);
  const z = v(f, 0, 50, 1.7, 1, vaivem) + v(f, 106, 122, 0, 0.35, vaivem), a = v(f, 0, 60, -24, 0, vaivem) + v(f, 60, 115, 0, 14, vaivem) + v(f, 106, 122, 0, -14, vaivem);
  return (
    <Tela bg="#03140f"><Tela bg="radial-gradient(#0c3a2c 3px, #0000 4px) 0 0 / 50px 50px" />
      <div style={{ position: 'absolute', inset: 0, transform: `perspective(2000px) rotateX(${v(f, 0, 50, 40, 12, vaivem)}deg) rotateZ(${a}deg) scale(${z})` }}><Svg>{trilhas.map((d, i) => { const t = ((f + r(i) * 40) % 40) / 40; return <g key={i} fill="none" strokeLinejoin="round"><path d={d} stroke="#137a58" strokeWidth="11" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(f, i / 5, i / 5 + 18)} />{f > 16 && <path d={d} stroke={i % 3 ? L : '#fff'} strokeWidth="11" strokeLinecap="round" pathLength={1} strokeDasharray=".06 2" strokeDashoffset={-(1 - t)} style={{ filter: 'drop-shadow(0 0 12px #C6FF00)' }} />}</g>; })}{n(4).map((l) => n(11).map((i) => <rect key={`${l}${i}`} x={-13} y={-330} width="26" height="56" fill="#e2c36b" transform={`translate(540 960) rotate(${l * 90}) translate(${(i - 5) * 50} 0)`} />))}</Svg>
        <div style={{ position: 'absolute', left: 250, top: 670, width: 580, height: 580, borderRadius: 34, background: 'linear-gradient(145deg, #2c3036, #0e1013 60%)', boxShadow: `0 40px 90px #000c, inset 0 0 0 5px #4b5159, 0 0 ${60 + abs(sin(f / 8)) * 90}px #C6FF0066`, display: 'grid', placeItems: 'center' }}><div style={{ width: 480, height: 480, borderRadius: 20, border: '4px solid #C6FF00aa', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `rotate(${-a}deg)`, position: 'relative' }}>{f < 115 ? par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 188 : 164, color: i ? L : '#fff', textShadow: i ? '0 0 40px #C6FF0088' : undefined, clipPath: `inset(-20% ${v(loc(f), i * 6, 14 + i * 6, 100, 0)}% -20% -5%)` }}>{t}</div>) : <Marca w={350} s={{ filter: 'drop-shadow(0 0 34px #C6FF00aa)', transform: `scale(${mola(f, 115)})` }} />}<span style={{ position: 'absolute', left: 18, bottom: 12, ...Mono, fontSize: 20, color: '#8b929b' }}>FM-01 · 2 nm</span></div></div></div>
      {f >= 115 && <><Tela bg="linear-gradient(#0000 60%, #03140f 78%)" /><Pe3 f={f} c="#fff" topo={1160} /></>}
    </Tela>
  );
};

const Interface: Cena = ({ f }) => {
  // Painéis em camadas de profundidade: a câmera anda e cada um desloca num ritmo.
  const cx = sin(f / 24) * 90, P: React.FC<{ x: number; y: number; w: number; h: number; z: number; a: number; forte?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, z, a, forte, children }) => { const e = mola(f, a, 14), s = v(f, 106, 118, 0, 1, vaivem); return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 64, background: forte ? '#ffffff2e' : '#ffffff1c', backdropFilter: 'blur(26px)', boxShadow: `inset 0 0 0 2px #ffffff55, inset 0 3px 8px #ffffff66, 0 ${40 + z / 4}px 90px #0a102066`, opacity: min(1, e) * (1 - s), transform: `translateZ(${z - (1 - e) * 500 + s * 700}px)`, color: '#fff', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>{children}</div>; };
  const ic = [['#ff6b4a', 'M4 6H20V18H4Z'], ['#7a5cff', 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3'], [L, 'M7 4L20 12L7 20Z'], ['#28c8ff', 'M4 18L10 8L14 14L17 10L21 18Z']];
  return (
    <Tela bg="linear-gradient(170deg, #f1b98a, #c47b72 35%, #4b4a78 70%, #1b2344)"><Svg><path d="M-50 1300Q250 1000 520 1230T1140 1120V1960H-50Z" fill="#2c2f5c" /><path d="M-50 1540Q300 1330 640 1500T1140 1420V1960H-50Z" fill="#171c3c" /><circle cx={760 - cx / 4} cy="520" r="170" fill="#fff0d6" opacity=".9" /></Svg>
      <div style={{ position: 'absolute', inset: 0, perspective: 1700 }}><div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateX(${-cx}px) rotateY(${cx / 6}deg) rotateX(${cos(f / 21) * 4}deg)` }}>
        <P x={120} y={520} w={840} h={760} z={0} a={0} forte>{f < 115 && <div style={{ textAlign: 'center' }}>{(f < 55 ? ['Seu', 'vídeo'] : ['Feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 700, fontSize: 230, lineHeight: 1.02, opacity: v(loc(f), i * 5, 14 + i * 5), transform: `translateY(${v(loc(f), i * 5, 16 + i * 5, 60, 0)}px)` }}>{t}</div>)}</div>}</P>
        <P x={60} y={300} w={400} h={170} z={150} a={10}><div style={{ ...Inter, fontWeight: 600, fontSize: 58 }}>09:41 <span style={{ opacity: 0.6 }}>dom</span></div></P>
        <P x={610} y={1180} w={430} h={330} z={230} a={16}><svg width="350" viewBox="0 0 350 210">{n(9).map((i) => { const h = 50 + abs(sin(i * 1.4 + f / 14)) * 150; return <rect key={i} x={i * 40} y={210 - h} width="24" height={h} rx="12" fill={i === 6 ? L : '#fff'} />; })}</svg></P>
        <P x={150} y={1340} w={410} h={190} z={120} a={20}><div style={{ width: 290 }}><div style={{ ...Inter, fontWeight: 600, fontSize: 44, marginBottom: 22 }}>{f < 55 ? 'Montando' : 'Pronto'}</div><div style={{ height: 18, borderRadius: 10, background: '#ffffff44' }}><div style={{ height: 18, borderRadius: 10, background: '#fff', width: `${v(f, 14, 70, 4, 100, (x) => x)}%` }} /></div></div></P>
        <P x={240} y={1590} w={600} h={160} z={300} a={26}><div style={{ display: 'flex', gap: 28 }}>{ic.map(([c, d], i) => <div key={c} style={{ width: 104, height: 104, borderRadius: 60, background: c, display: 'grid', placeItems: 'center', transform: `translateY(${floor(f / 14) % 4 === i ? -14 : 0}px)` }}><svg width="54" viewBox="0 0 24 24"><path d={d} fill="#fff" /></svg></div>)}</div></P>
      </div></div>{f >= 115 && <Fecho g={f - 116} c="#fff" />}
    </Tela>
  );
};

const Holograma: Cena = ({ f }) => {
  const geo = React.useMemo(() => marcaGeo(0.7, 0.05, 2), []), globo = React.useMemo(() => new THREE.IcosahedronGeometry(3, 5), []), falha = r(`h${floor(f / 3)}`) > 0.86, c = '#38e8ff';
  return (
    <Tela bg="radial-gradient(ellipse at 50% 86%, #0c3a55, #02060c 62%)">
      <Svg><defs><linearGradient id="feixe" x1="0" y1="1" x2="0" y2="0"><stop stopColor={c} stopOpacity=".6" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs><path d="M380 1640L-60 380H1140L700 1640Z" fill="url(#feixe)" opacity={v(f, 0, 14) * (0.55 + 0.12 * sin(f / 2))} />{n(4).map((i) => <ellipse key={i} cx="540" cy={1650 + i * 6} rx={(180 + i * 85) * mola(f, i * 2)} ry={(40 + i * 19) * mola(f, i * 2)} fill="none" stroke={c} strokeWidth={9 - i * 2} opacity={0.9 - i * 0.18} strokeDasharray={i % 2 ? '60 26' : '0'} strokeDashoffset={f * 5} />)}</Svg>
      <Tela s={{ transform: falha ? `translateX(${r(f, -34, 34)}px) skewX(${r(f, -5, 5)}deg)` : undefined, opacity: 0.84 + 0.14 * sin(f * 1.4), filter: `drop-shadow(0 0 22px ${c})` }}>
        <Palco3>{f < 118 && <group position={[0, 0.9, 0]} scale={mola(f, 2, 14) * v(f, 108, 117, 1, 0.001)} rotation={[0.25, f / 26, 0]}><mesh geometry={globo}><meshBasicMaterial color={c} wireframe transparent opacity={0.22} /></mesh><points geometry={globo}><pointsMaterial color="#fff" size={0.06} transparent opacity={0.8} /></points>{n(3).map((i) => <mesh key={i} rotation={[PI / 2 + i * 0.5, i * 0.6 + f / 30, 0]}><torusGeometry args={[3.6 + i * 0.3, 0.02, 8, 120]} /><meshBasicMaterial color={c} /></mesh>)}</group>}
          {f >= 114 && <group position={[0, 1.6, 0]} scale={mola(f, 115)} rotation={[0.1, sin(f / 14) * 0.6, 0]}>{geo.map((g, i) => <group key={i}><mesh geometry={g}><meshBasicMaterial color={c} transparent opacity={0.3} depthWrite={false} /></mesh><lineSegments><edgesGeometry args={[g, 25]} /><lineBasicMaterial color="#d9fbff" /></lineSegments></group>)}</group>}</Palco3>
        <Fala f={f} t={330} c="#e6fdff" caixa={{ paddingBottom: 170 }} s={{ textShadow: `0 0 34px ${c}, 0 0 90px ${c}` }} /></Tela>
      <Tela s={{ background: `repeating-linear-gradient(#02060c00 0 5px, #02060c88 5px 10px)`, backgroundPositionY: f * 2 }} /><Tela s={{ background: `linear-gradient(#38e8ff00, #38e8ff44, #38e8ff00)`, height: 260, top: ((f * 26) % 2300) - 260 }} />
      {f < 115 && <div style={{ position: 'absolute', left: 64, right: 64, top: 90, ...Mono, fontSize: 32, color: c, display: 'flex', justifyContent: 'space-between' }}><span>PROJEÇÃO {f < 55 ? 'A' : 'B'}</span><span>{(f * 1.37).toFixed(2)}°</span></div>}<Pe3 f={f} c="#e6fdff" topo={620} />
    </Tela>
  );
};

const Nodos: Cena = ({ f }) => {
  const N: [number, number, string, string, number][] = [[90, 300, 'Ideia', '#ffb14a', 0], [560, 520, 'Roteiro', '#7a9bff', 12], [90, 800, 'Imagens', '#ff6bd0', 24], [560, 1040, 'Voz', '#28c8ff', 36], [90, 1320, f < 55 ? 'Seu vídeo' : 'Feito por IA', L, 48]], p = v(f, 0, 54, 0, 4, (x) => x * x * (3 - 2 * x)), cx = 540 - v(f, 60, 84, 0, 235, vaivem), cy = 420 + p * 249, z = 1.1 + v(f, 62, 84, 0, 0.85, vaivem);
  const ic = ['M12 3a6 6 0 0 0-3 11v3h6v-3a6 6 0 0 0-3-11M9.5 20h5', 'M5 5h14M5 10h14M5 15h9', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4', 'M12 4v16M8 8v8M16 8v8M4 11v2M20 11v2', 'M7 4L20 12L7 20Z'];
  return (
    <Tela bg="#15161b"><div style={{ position: 'absolute', inset: 0, opacity: v(f, 108, 118, 1, 0), transform: `scale(${z}) translate(${540 - cx}px, ${960 - cy}px)` }}><Tela bg="radial-gradient(#3b3e49 4px, #0000 5px) 0 0 / 60px 60px" s={{ inset: '-600px -300px', height: 3200, width: 1700 }} />
      <Svg>{N.slice(1).map(([x, y, , c, a], i) => { const [x0, y0] = N[i], d = i % 2 ? `M${x0} ${y0 + 95}C${x0 - 170} ${y0 + 95} ${x - 190} ${y + 95} ${x} ${y + 95}` : `M${x0 + 430} ${y0 + 95}C${x0 + 640} ${y0 + 95} ${x + 610} ${y + 95} ${x + 430} ${y + 95}`; const e = v(f, a - 8, a + 4, 0, 1, vaivem); return <g key={i} fill="none"><path d={d} stroke="#5a5e6c" strokeWidth="9" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - e} />{e >= 1 && <path d={d} stroke={c} strokeWidth="9" strokeLinecap="round" pathLength={1} strokeDasharray=".16 1.2" strokeDashoffset={-((f - a) / 22) % 1.36 + 0.16} style={{ filter: `drop-shadow(0 0 12px ${c})` }} />}</g>; })}</Svg>
      {N.map(([x, y, t, c, a], i) => { const e = mola(f, a, 11), at = f > a + 8; return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 430, height: 190, borderRadius: 40, background: i === 4 ? c : '#262831', boxShadow: `inset 0 0 0 4px ${at ? c : '#444856'}, 0 30px 60px #0008${i === 4 ? `, 0 0 ${80 * abs(sin(f / 9))}px ${c}` : ''}`, transform: `scale(${e})`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxSizing: 'border-box' }}><div style={{ width: 96, height: 96, flexShrink: 0, borderRadius: 26, background: i === 4 ? K : `${c}30`, display: 'grid', placeItems: 'center' }}><svg width="56" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={ic[i]} /></svg></div><div style={{ ...Inter, fontWeight: 700, fontSize: t.length > 10 ? 44 : 54, color: i === 4 ? K : '#fff' }}>{t}</div>{at && i < 4 && <div style={{ position: 'absolute', right: -18, top: -18, width: 56, height: 56, borderRadius: 30, background: '#37d67a', display: 'grid', placeItems: 'center', transform: `scale(${mola(f, a + 8, 8)})` }}><svg width="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4"><path d="M5 12L10 17L19 7" /></svg></div>}</div>; })}</div>
      {f >= 114 && <Fecho g={f - 115} />}
    </Tela>
  );
};

const ChuvaDigital: Cena = ({ f }) => {
  const mapa = React.useMemo(() => { const faz = (t: string[] | null, s = 0) => { const k = document.createElement('canvas'); k.width = 36; k.height = 48; const x = k.getContext('2d')!; x.fillStyle = '#000'; if (t) { x.font = `${s}px Anton`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.setTransform(1, 0, 0, 0.75, 0, 0); t.forEach((l, i) => x.fillText(l, 18, 32 + (i - 0.5) * s * 1.14)); } else pontosDaMarca(30, 16).forEach(([a, b]) => x.fillRect(18 + a * 0.6, 17 + b * 0.45, 1.2, 1)); const d = x.getImageData(0, 0, 36, 48).data; return n(36 * 48).map((i) => d[i * 4 + 3] > 110); }; return [faz(['SEU', 'VÍDEO'], 16), faz(['FEITO', 'POR IA'], 13.4), faz(null)]; }, []);
  const ref = React.useRef<HTMLCanvasElement>(null), k = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][k];
  React.useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.fillStyle = '#020604'; c.fillRect(0, 0, 1080, 1920); c.textAlign = 'center'; c.font = '700 34px "JetBrains Mono"'; const al = '01ABCDEFXZ7349<>*+=#$%&'; n(36).forEach((x) => { const vel = r(x, 0.7, 1.5), topo = (f * vel + r(x + 40) * 70) % 70; n(48).forEach((y) => { const d = (topo - y + 70) % 70, on = mapa[k][y * 36 + x] && g > 3 + r(x * 48 + y) * 14, ch = al[floor(r(`${x}-${y}-${floor((f + x * 3 + y) / (on ? 9 : 4))}`) * al.length)], b = d < 1 ? 1 : max(0, 1 - d / 24); if (on) { c.fillStyle = '#f2ffd0'; c.shadowColor = L; c.shadowBlur = 16; c.fillStyle = r(x * y + floor(f / 4)) > 0.85 ? '#fff' : L; } else { c.shadowBlur = 0; if (b < 0.05) return; c.fillStyle = d < 1 ? '#eaffd0' : `rgba(60,200,80,${b * 0.42})`; } c.fillText(ch, x * 30 + 15, y * 40 + 32); }); }); }, [f]);
  return <Tela bg="#020604"><canvas ref={ref} width={1080} height={1920} style={{ width: '100%', height: '100%' }} />{f >= 118 && <Tela bg="linear-gradient(#0000 44%, #020604e8 58%)" />}<Pe3 f={f} c="#fff" topo={620} /></Tela>;
};

const FioLuminoso: Cena = ({ f }) => {
  const fio = 'M-40 1540C260 1540 300 1240 160 1000S120 460 420 420 760 700 560 960 420 1420 760 1480 1160 1200 940 900 780 260 1130 260', t = v(f, 0, 100, 0, 1, (x) => x), p = React.useMemo(() => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', fio); const l = e.getTotalLength(); return n(201).map((i) => e.getPointAtLength((l * i) / 200)); }, []), P = p[floor(t * 200)], c = f < 55 ? '#8b7bff' : L;
  const cart: [number, number, number, string, string][] = [[70, 1160, 14, 'Escreva', '1'], [470, 330, 38, 'Escolha', '2'], [420, 1410, 66, 'Aprove', '3']];
  return (
    <Tela bg="#08080d"><div style={{ position: 'absolute', left: P.x - 500, top: P.y - 500, width: 1000, height: 1000, background: `radial-gradient(closest-side, ${c}44, #0000)`, opacity: v(f, 104, 114, 1, 0) }} />
      <Svg s={{ opacity: v(f, 106, 116, 1, 0) }}><path d={fio} fill="none" stroke="#ffffff18" strokeWidth="7" />{[[44, 0.16], [22, 0.35], [9, 1]].map(([w, o]) => <path key={w} d={fio} fill="none" stroke={w === 9 ? '#fff' : c} strokeOpacity={o} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={`${t} 2`} style={{ filter: w > 9 ? `blur(${w / 3}px)` : undefined }} />)}<circle cx={P.x} cy={P.y} r={22 + sin(f) * 5} fill="#fff" style={{ filter: `drop-shadow(0 0 34px ${c})` }} /></Svg>
      {f < 116 && cart.map(([x, y, a, s, k]) => { const e = mola(f, a, 12), on = v(f, a, a + 10); return <div key={k} style={{ position: 'absolute', left: x, top: y, width: 460, height: 190, borderRadius: 44, background: '#14141ce6', boxShadow: `inset 0 0 0 3px rgba(255,255,255,${0.12 + on * 0.5}), 0 0 ${on * 70}px ${c}66`, opacity: min(1, e) * v(f, 106, 114, 1, 0), transform: `scale(${0.8 + e * 0.2})`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px', boxSizing: 'border-box' }}><div style={{ ...Mono, fontWeight: 800, fontSize: 46, color: K, background: c, width: 92, height: 92, borderRadius: 50, display: 'grid', placeItems: 'center' }}>{k}</div><div style={{ ...Inter, fontWeight: 600, fontSize: 64, color: '#fff' }}>{s}</div></div>; })}
      {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 600 }}>{par(f).map((x, i) => <div key={x} style={{ textAlign: 'center', ...Inter, fontWeight: 800, fontSize: f < 55 ? 240 : 215, lineHeight: 1.02, textTransform: 'lowercase', backgroundImage: `linear-gradient(100deg, #fff 30%, ${c} 50%, #fff 70%)`, backgroundSize: '200% 100%', backgroundPosition: `${200 - ((f * 5) % 200)}% 0`, WebkitBackgroundClip: 'text', color: 'transparent', padding: '0 0 34px', marginBottom: -34, opacity: v(loc(f), i * 5, 14 + i * 5) }}>{x === 'POR IA' ? <span style={{ textTransform: 'none' }}>por IA</span> : x}</div>)}</div>}
      {f >= 114 && <Fecho g={f - 115} />}
    </Tela>
  );
};

const WireParaSolido: Cena = ({ f }) => {
  // Um plano de varredura troca a malha de linhas pelo material pronto.
  const corte = f < 115 ? v(f, 30, 84, -4.6, 4.8, vaivem) : v(f, 122, 148, -2.4, 4, vaivem), geo = React.useMemo(() => marcaGeo(0.9, 0.16), []), play = React.useMemo(() => { const s = new THREE.Shape(); s.moveTo(-1.5, 2); s.lineTo(2.1, 0); s.lineTo(-1.5, -2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 5 }); g.translate(0, 0, -0.6); return g; }, []);
  const baixo = [new THREE.Plane(new THREE.Vector3(0, -1, 0), corte)], cima = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -corte)], gs = f < 115 ? [play] : geo, Liga = () => { const { gl } = useThree(); gl.localClippingEnabled = true; return null; };
  return (
    <Tela bg="linear-gradient(#e9ebee, #cfd3d9)"><Tela bg="linear-gradient(#8f97a533 2px, #0000 2px) 0 0 / 100% 60px, linear-gradient(90deg, #8f97a533 2px, #0000 2px) 0 0 / 60px 100%" />
      <Palco3><Liga /><Luzes placas={[['#fff', 9, 0, 9, 4], ['#fff', 5, -9, 2, 3], ['#fff', 5, 9, 0, 2], ['#dfff8a', 4, 4, -8, 4]]} fundo="#888" força={0.8} /><directionalLight position={[4, 9, 7]} intensity={1.6} />
        <group position={[0, f < 115 ? 1.6 : 1.4, 0]} scale={f < 115 ? mola(f, -2, 13) * v(f, 106, 114, 1, 0.001) : mola(f, 114, 13)} rotation={[0.3, f < 115 ? sin(f / 20 - 1) * 0.75 : -0.35 + sin(f / 16) * 0.2, 0.05]}>{gs.map((g, i) => <group key={i}><mesh geometry={g}><meshPhysicalMaterial color={f < 115 ? '#ff5a36' : L} roughness={0.25} clearcoat={1} clippingPlanes={baixo} /></mesh><mesh geometry={g}><meshBasicMaterial color="#1d2430" wireframe transparent opacity={0.16} clippingPlanes={cima} /></mesh><lineSegments><edgesGeometry args={[g, 12]} /><lineBasicMaterial color="#1d2430" clippingPlanes={cima} /></lineSegments></group>)}</group></Palco3>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 960 - corte * 160, height: 6, background: '#ff2d55', boxShadow: '0 0 40px #ff2d55', opacity: abs(corte) < 4 ? 0.9 : 0 }} />
      {f < 115 && <><div style={{ position: 'absolute', left: 64, right: 64, top: 90, display: 'flex', justifyContent: 'space-between', ...Mono, fontWeight: 700, fontSize: 34, color: '#1d2430' }}><span>{f < 55 ? 'MALHA' : 'MATERIAL'}</span><span>{Math.round(v(f, 30, 84, 0, 100, vaivem))}%</span></div><div style={{ position: 'absolute', left: 56, right: 0, bottom: 120 }}>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 330 : 290, color: f < 55 ? 'transparent' : '#1d2430', WebkitTextStroke: f < 55 ? '6px #1d2430' : undefined, clipPath: `inset(-10% ${v(loc(f), i * 4, 16 + i * 4, 100, 0, vaivem)}% -10% -5%)` }}>{t}</div>)}</div></>}
      <Pe3 f={f} c="#1d2430" />
    </Tela>
  );
};

export default {
  'conversa-com-ia': Conversa, 'orbe-de-voz': OrbeDeVoz, 'rede-neural': RedeNeural, chip: Chip, 'interface-espacial': Interface, holograma: Holograma, 'nodos-de-automacao': Nodos, 'chuva-digital': ChuvaDigital, 'fio-luminoso': FioLuminoso, 'malha-para-solido': WireParaSolido,
};
