// Pacote Em alta: os visuais mais pedidos do momento.
import React from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { ThreeCanvas } from '@remotion/three';
import { CONTORNOS } from './logo';
import { Anton, Cena, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, mola, n, passo, r, v, vaivem } from './lib';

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

const VidroLiquido: Cena = ({ f }) => {
  const g = loc(f), Fundo: React.FC<{ s?: S }> = ({ s }) => <Tela bg="linear-gradient(160deg, #ff9a5a, #ff4f7b 38%, #6a3df0 72%, #1b6bff)" s={s}><Svg>{n(7).map((i) => <circle key={i} cx={r(i, 100, 980) + sin(f / 20 + i) * 130} cy={i * 290 + cos(f / 23 + i * 2) * 120} r={r(i + 20, 130, 300)} fill={['#ffd166', '#ff2e63', '#C6FF00', '#22d3ee', '#ff5fc8', '#7c3aed', '#ff7a00'][i]} opacity=".85" />)}<g stroke="#fff" strokeOpacity=".5" strokeWidth="5" fill="none">{n(12).map((i) => <path key={i} d={`M-100 ${i * 180 + f * 2}Q540 ${i * 180 - 200 + f * 2} 1180 ${i * 180 + f * 2}`} />)}</g></Svg></Tela>;
  // Cada peça mostra o fundo ampliado e deslocado por dentro: é a lente do vidro.
  const Lente: React.FC<{ x: number; y: number; w: number; h: number; R: number; a: number; fim?: number; children?: React.ReactNode }> = ({ x, y, w, h, R, a, fim = 999, children }) => { const e = mola(f, a, 11), s = v(f, fim, fim + 10, 1, 0, vaivem), W2 = w * (0.4 + 0.6 * e) * s, H2 = h * e * s; return f < a || s <= 0 ? null : <div style={{ position: 'absolute', left: x - W2 / 2, top: y - H2 / 2, width: W2, height: H2, borderRadius: R, overflow: 'hidden', boxShadow: '0 40px 80px #1a064055, 0 4px 14px #0003' }}>
    <div style={{ position: 'absolute', left: -(x - W2 / 2), top: -(y - H2 / 2), width: 1080, height: 1920, transform: 'scale(1.28)', transformOrigin: `${x}px ${y}px`, filter: 'blur(5px) saturate(1.5) brightness(1.08)' }}><Fundo /></div>
    <div style={{ position: 'absolute', inset: 0, borderRadius: R, background: 'linear-gradient(145deg, #ffffff66, #ffffff10 35%, #ffffff08 65%, #ffffff40)', boxShadow: 'inset 5px 6px 8px #ffffffcc, inset -5px -6px 10px #ffffff88, inset 0 0 50px #ffffff50' }} /><div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div></div>; };
  const txt: S = { ...Inter, color: '#fff', textShadow: '0 4px 24px #30085044' };
  return (
    <Tela><Fundo />
      {f < 115 && <><Lente x={540} y={880 - v(f, 50, 66, 0, 150, vaivem)} w={900} h={v(f, 50, 66, 620, 540, vaivem)} R={150} a={0} fim={108}><div style={{ ...txt, fontSize: 250, textAlign: 'center', lineHeight: 0.95, opacity: v(g, 3, 14) }}>{f < 55 ? <>seu<br />vídeo</> : <span style={{ fontSize: 205 }}>feito<br />por IA</span>}</div></Lente>
        <Lente x={540 - v(f, 54, 68, 0, 330, vaivem)} y={1330} w={v(f, 54, 68, 900, 240, vaivem)} h={240} R={120} a={10} fim={108}><svg width="90" viewBox="0 0 10 12"><path d="M1 1L9.5 6L1 11Z" fill="#fff" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg></Lente>
        <Lente x={680} y={1330} w={620} h={240} R={120} a={58} fim={108}><div style={{ width: 460, height: 22, borderRadius: 20, background: '#ffffff55' }}><div style={{ width: `${v(f, 60, 110, 5, 100, (x) => x)}%`, height: '100%', borderRadius: 20, background: '#fff' }} /></div></Lente></>}
      {f >= 112 && <Lente x={540} y={960} w={920} h={1040} R={190} a={113}><div style={{ position: 'relative', width: 920, height: 1040 }}><Fecho g={f - 120} c="#fff" w={310} s={{ transform: 'scale(.9)' }} /></div></Lente>}
    </Tela>
  );
};

const Inflavel: Cena = ({ f }) => {
  // Letras de tubo inflado: cada letra é um traço grosso com brilho de balão.
  const T: Record<string, string> = { S: 'M78 26C62 2 18 6 20 34S82 58 80 88 24 118 14 88', E: 'M78 14H22V106H78M22 60H68', U: 'M18 14V72C18 118 82 118 82 72V14', V: 'M14 14L50 106L86 14', Í: 'M50 38V106M46 6L60 -14', D: 'M20 14V106H40C96 106 96 14 40 14Z', O: 'M50 12C4 12 4 108 50 108S96 12 50 12Z', F: 'M78 14H24V106M24 60H66', I: 'M50 14V106', T: 'M12 14H88M50 14V106', P: 'M22 106V14H50C92 14 92 66 50 66H22', R: 'M22 106V14H50C90 14 90 62 50 62H22M50 62L84 106', A: 'M12 106L50 14L88 106M28 76H72' };
  const Linha: React.FC<{ t: string; y: number; h: number; a: number; c: string; b: string }> = ({ t, y, h, a, c, b }) => { const w = h * 0.75, tot = [...t].reduce((q, x) => q + (x === ' ' ? 0.45 : x === 'I' || x === 'Í' ? 0.5 : 1), 0) * w; let X0 = 540 - tot / 2; return <>{[...t].map((x, i) => { const L0 = x === ' ' ? 0.45 : x === 'I' || x === 'Í' ? 0.5 : 1, cx = X0 + (L0 * w) / 2; X0 += L0 * w; if (x === ' ') return null; const e = mola(f, a + i * 3, 8, 110), s = (h / 120) * max(0.001, e), g = 27 * min(1.15, e); return <g key={i} transform={`translate(${cx} ${y + sin(f / 11 + i * 1.3) * 16}) rotate(${sin(f / 14 + i * 2) * 5}) scale(${s * 0.8} ${s * 1.2}) translate(-50 -60)`} fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={T[x]} stroke={b} strokeWidth={g} /><path d={T[x]} stroke={c} strokeWidth={g * 0.84} transform="translate(-1.2 -1.8)" style={{ filter: 'blur(1.6px)' }} /><path d={T[x]} stroke="#fff" strokeOpacity=".4" strokeWidth={g * 0.36} transform="translate(-3.4 -4.6)" style={{ filter: 'blur(2.6px)' }} /><path d={T[x]} stroke="#fff" strokeWidth={g * 0.1} strokeDasharray="16 34 7 60" transform="translate(-5 -6.5)" style={{ filter: 'blur(.5px)' }} /></g>; })}</>; };
  const fim = v(f, 106, 118, 1, 0.001, vaivem);
  return (
    <Tela bg={f < 55 ? 'radial-gradient(circle at 50% 40%, #ffd3e8, #ff8fc4)' : f < 115 ? 'radial-gradient(circle at 50% 40%, #d9e4ff, #8fb0ff)' : 'radial-gradient(circle at 50% 40%, #f3ffc4, #c9f24a)'}>
      <Svg s={{ filter: 'drop-shadow(0 40px 34px #5a103a55)', transform: f < 60 || f >= 118 ? undefined : `scale(${fim})` }}>{f < 55 ? <><Linha t="SEU" y={700} h={400} a={-2} c="#ff3d9a" b="#a80f5c" /><Linha t="VÍDEO" y={1240} h={262} a={6} c="#ff3d9a" b="#a80f5c" /></> : f < 118 && <><Linha t="FEITO" y={740} h={262} a={54} c="#4a6bff" b="#1b2ea8" /><Linha t="POR IA" y={1160} h={240} a={62} c="#C6FF00" b="#5f8a00" /></>}
        {f >= 115 && [FAIXA1, FAIXA2].map((d, i) => { const e = mola(f, 116 + i * 5, 8, 110); return <g key={i} transform={`translate(540 ${700 + sin(f / 12 + i) * 12}) scale(${14 * max(0.001, e)}) translate(-25 -18)`} strokeLinejoin="round"><path d={d} fill="#5f1fd0" stroke="#5f1fd0" strokeWidth="3.4" /><path d={d} fill="#8d4bff" stroke="#8d4bff" strokeWidth="2.6" transform="translate(-.2 -.3)" style={{ filter: 'blur(.25px)' }} /><path d={d} fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" transform="translate(-.4 -.7)" strokeDasharray="22 60" style={{ filter: 'blur(.35px)' }} /></g>; })}</Svg>
      <Pe3 f={f} c="#2c1060" topo={620} />
    </Tela>
  );
};

const Holografico: Cena = ({ f }) => {
  const a = sin(f / 16) * 24 + v(f, 50, 64, 0, 360, vaivem), foil = (d: number) => `linear-gradient(${115 + d}deg, #ff9ad5, #ffe29a 14%, #a8ffcb 28%, #8ee7ff 42%, #b9a3ff 56%, #ff9ad5 70%, #ffe29a 84%, #a8ffcb)`;
  const pos = 50 + sin(f / 13) * 45;
  return (
    <Tela bg="radial-gradient(circle at 50% 42%, #2b2740, #0c0a14)">
      {n(40).map((i) => <i key={i} style={{ position: 'absolute', left: r(i) * 1080, top: (r(i + 50) * 1920 - f * r(i + 9, 1, 5) + 1920) % 1920, width: 10, height: 10, transform: `rotate(${f * 5 + i * 40}deg) scale(${abs(sin(f / 9 + i))})`, background: foil(i * 20) }} />)}
      <div style={{ position: 'absolute', inset: 0, perspective: 1900 }}><div style={{ position: 'absolute', left: 130, top: 380, width: 820, height: 1160, transformStyle: 'preserve-3d', transform: `translateY(${(1 - mola(f, 0, 13)) * 1700}px) rotateY(${a}deg) rotateX(${cos(f / 19) * 12}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 60, background: foil(a), backgroundSize: '260% 260%', backgroundPosition: `${pos}% ${100 - pos}%`, boxShadow: '0 70px 120px #000a, inset 0 0 0 5px #ffffffcc', overflow: 'hidden' }}>
          <Tela s={{ background: `repeating-conic-gradient(from ${a}deg at ${pos}% 40%, #ffffff00 0 4deg, #ffffff55 6deg, #ffffff00 9deg)`, mixBlendMode: 'overlay' }} /><svg width="100%" height="100%" style={{ position: 'absolute', opacity: 0.35, mixBlendMode: 'soft-light' }}><defs><pattern id="tri" width="70" height="60" patternUnits="userSpaceOnUse"><path d="M0 60L35 0L70 60Z" fill="#fff" /></pattern></defs><rect width="100%" height="100%" fill="url(#tri)" /></svg>
          <Tela s={{ background: `linear-gradient(105deg, #fff0 ${pos - 22}%, #ffffffd0 ${pos}%, #fff0 ${pos + 14}%)`, mixBlendMode: 'soft-light' }} />
          {f < 115 ? <><div style={{ position: 'absolute', left: 60, right: 60, top: 60, display: 'flex', justifyContent: 'space-between', ...Mono, fontWeight: 800, fontSize: 34, color: '#15121f' }}><span>EDIÇÃO Nº {f < 55 ? '01' : '02'}</span><Marca w={90} c="#15121f" /></div><Meio s={{ alignItems: 'flex-start', padding: 60, justifyContent: 'flex-end' }}>{par(f).map((t) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 310 : 268, color: '#15121f' }}>{t}</div>)}</Meio></> : <Fecho g={f - 116} c="#15121f" c2="#15121f" w={320} s={{ transform: 'scale(.88)' }} />}
        </div></div></div>
    </Tela>
  );
};

const Pelucia: Cena = ({ f }) => {
  // Pelos: fios curtos que nascem dos pontos da letra e balançam com o vento.
  const fios = React.useMemo(() => { const faz = (des: (x: CanvasRenderingContext2D) => void) => { const k = document.createElement('canvas'); k.width = 270; k.height = 480; const x = k.getContext('2d')!; x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'middle'; des(x); const d = x.getImageData(0, 0, 270, 480).data, o: [number, number, number][] = []; for (let i = 0; o.length < 13000 && i < 130000; i++) { const px = floor(r(`a${i}`) * 270), py = floor(r(`b${i}`) * 480); if (d[(py * 270 + px) * 4 + 3] > 120) o.push([px * 4 + r(`c${i}`) * 4, py * 4 + r(`d${i}`) * 4, r(`e${i}`)]); } return o.sort((p, q) => p[1] - q[1]); };
    const t = (a: string, b: string, s: number) => faz((x) => { x.font = `${s}px Anton`; x.letterSpacing = '5px'; x.fillText(a, 135, 240 - s * 0.56); x.fillText(b, 135, 240 + s * 0.56); });
    return [t('SEU', 'VÍDEO', 100), t('FEITO', 'POR IA', 86), faz((x) => { x.translate(135 - 100, 165 - 72); x.scale(4, 4); x.fill(new Path2D(FAIXA1)); x.fill(new Path2D(FAIXA2)); })]; }, []);
  const k = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][k], cor = [['#7a1fd1', '#b04bff', '#e7b8ff'], ['#c2410c', '#ff7a2e', '#ffd0a3'], ['#5f8f00', '#a9e000', '#ecff9e']][k], ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1080, 1920); c.lineCap = 'round'; const e = mola(g, 0, 10), vento = sin(f / 7) * 12 + (g < 14 ? (14 - g) * 5 : 0); fios[k].forEach(([x, y, q], i) => { const l = (15 + q * 21) * e, a = PI / 2 + sin(x / 90 + y / 130 + f / 12) * 0.7 + (q - 0.5) * 0.9; c.strokeStyle = cor[i % 3 === 0 ? 0 : q > 0.72 ? 2 : 1]; c.lineWidth = 3 + q * 2.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + cos(a) * l * 0.6, y + sin(a) * l * 0.6, x + cos(a) * l + vento, y + sin(a) * l * 0.85); c.stroke(); }); });
  return <Tela bg={['#ffe14d', '#ffd9ec', '#1d1530'][k]}><canvas ref={ref} width={1080} height={1920} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', filter: 'drop-shadow(0 26px 22px #0005)', transform: `scale(${v(g, 0, 12, 0.8, 1)}) rotate(${sin(f / 18) * 2}deg)` }} />{k < 2 && <Svg>{[[400, 0], [560, 1]].map(([x, i]) => { const p = f % 46 < 4 ? 0.1 : 1; return <g key={i} transform={`translate(${x + 60} ${k ? 400 : 330}) scale(${mola(g, 8 + i * 3, 9)})`}><ellipse rx="66" ry={66 * p} fill="#fff" stroke="#1b1026" strokeWidth="8" /><circle cx={sin(f / 10) * 24} cy={10} r={30 * p} fill="#1b1026" /></g>; })}</Svg>}<Pe3 f={f} c="#fff" topo={560} /></Tela>;
};

const GradienteGranulado: Cena = ({ f }) => {
  const cor = f < 55 ? ['#ff4d00', '#ff9e6b', '#2b0a3d', '#ffd6b0'] : f < 115 ? ['#0047ff', '#7ad7ff', '#0a0630', '#e3ff8a'] : ['#C6FF00', '#4bd37b', '#07130d', '#f4ffd1'], g = f < 115 ? loc(f) : f - 115;
  return (
    <Tela bg={cor[2]}>
      <div style={{ position: 'absolute', inset: -200, filter: 'blur(90px)' }}>{n(5).map((i) => <div key={i} style={{ position: 'absolute', left: 540 + cos(f / 24 + i * 1.4) * 460 - 300, top: 1000 + sin(f / 19 + i * 2.1) * 760 - 380, width: 900 - i * 90, height: 700, borderRadius: '50%', background: cor[[0, 1, 0, 3, 2][i]], transform: `rotate(${f * 1.6 + i * 60}deg)` }} />)}</div>
      <svg width="100%" height="100%" style={{ position: 'absolute', mixBlendMode: 'overlay', opacity: 0.85 }}><filter id="areia"><feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" seed={floor(f / 2) % 20} /><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="linear" slope="2.4" intercept="-.7" /><feFuncG type="linear" slope="2.4" intercept="-.7" /><feFuncB type="linear" slope="2.4" intercept="-.7" /></feComponentTransfer></filter><rect width="100%" height="100%" filter="url(#areia)" /></svg>
      {f < 115 ? <><div style={{ position: 'absolute', left: 80, right: 80, top: 100, display: 'flex', justifyContent: 'space-between', ...Inter, fontWeight: 600, fontSize: 36, letterSpacing: '-.02em', color: '#fff' }}><span>(0{f < 55 ? 1 : 2})</span><span>coleção de movimento</span><Marca w={64} c="#fff" /></div><div style={{ position: 'absolute', left: 64, bottom: 110 }}>{(f < 55 ? ['Seu', 'vídeo'] : ['Feito', 'por IA']).map((t, i) => <div key={t} style={{ overflow: 'hidden', padding: '0 20px 22px 10px', marginBottom: -46 }}><div style={{ ...Inter, fontWeight: 600, fontSize: 340, letterSpacing: '-.07em', color: '#fff', transform: `translateY(${v(g, i * 5, 20 + i * 5, 110, 0) - v(g, 50, 60, 0, 110, vaivem)}%)` }}>{t}</div></div>)}</div></> : <Fecho g={g} c="#07130d" c2="#07130d" />}
    </Tela>
  );
};

const VisaoTermica: Cena = ({ f }) => {
  const g = loc(f), quente = v(g, 0, 26, 0.12, 1);
  return (
    <Tela bg="#000">
      <svg width="0" height="0"><filter id="calor" colorInterpolationFilters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .011" numOctaves="3" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={70 + sin(f / 9) * 30} /><feGaussianBlur stdDeviation="5" /><feComponentTransfer><feFuncR type="table" tableValues=".02 .10 .45 .85 1 1 1" /><feFuncG type="table" tableValues=".01 .02 .02 .15 .5 .85 1" /><feFuncB type="table" tableValues=".14 .5 .65 .3 .02 .15 .9" /></feComponentTransfer></filter></svg>
      <div style={{ position: 'absolute', inset: -60, filter: 'url(#calor)' }}><Tela bg="#1c1c1c" />
        {n(8).map((i) => <div key={i} style={{ position: 'absolute', left: 600 + cos(f / 17 + i * 2.2) * 460 - 260, top: 1020 + sin(f / 21 + i * 1.3) * 780 - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(closest-side, #8a8a8a, #0000)' }} />)}
        {f < 115 ? <Meio>{par(f).map((t, i) => <div key={t} style={{ position: 'relative', ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 460 : 390 }}><div style={{ position: 'absolute', inset: 0, color: '#aaa', filter: 'blur(46px)', opacity: quente }}>{t}</div><div style={{ color: `rgb(${n(3).map(() => floor(90 + v(g, i * 6, 26 + i * 6) * 165)).join()})`, filter: 'blur(7px)', opacity: v(g, i * 5, 12 + i * 5) }}>{t}</div></div>)}</Meio> : <Meio><Marca w={640} c="#fff" s={{ filter: `blur(${v(f, 115, 135, 40, 5)}px) drop-shadow(0 0 60px #999)`, transform: 'translateY(-190px)', opacity: v(f, 115, 128) }} /></Meio>}</div>
      <div style={{ ...Mono, fontWeight: 700, fontSize: 34, color: '#fff' }}><div style={{ position: 'absolute', left: 64, top: 80 }}>CÂMERA TÉRMICA<br />● {(34 + sin(f / 8) * 2.4).toFixed(1)} °C</div><div style={{ position: 'absolute', right: 64, top: 330, width: 34, height: 700, border: '4px solid #fff', background: 'linear-gradient(#fff, #ffd926, #ff7a05, #d9264d, #73059f, #1a0580, #050324)' }} /></div>
      <Svg>{f < 115 && (() => { const x = 540 + sin(f / 12) * 260, y = 960 + cos(f / 15) * 330; return <g fill="none" stroke="#fff" strokeWidth="6"><path d={`M${x - 110} ${y - 60}v-50h50M${x + 60} ${y - 110}h50v50M${x + 110} ${y + 60}v50h-50M${x - 60} ${y + 110}h-50v-50M${x - 24} ${y}h48M${x} ${y - 24}v48`} /></g>; })()}</Svg>
      <Pe3 f={f} c="#fff" topo={640} />
    </Tela>
  );
};

const Prisma: Cena = ({ f }) => {
  const esp = ['#ff2d2d', '#ff8a1f', '#ffe11f', '#3bea4c', '#22c7ff', '#4b5bff', '#b03bff'], g = loc(f), abre = v(f, 6, 30, 0, 1, vaivem) * v(f, 106, 118, 1, 0), giro = sin(f / 18) * 5;
  const tr = () => f < 115 && <Meio>{par(f).map((t, i) => <div key={t} style={{ ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 400 : 345, transform: `translateX(${(1 - v(g, i * 4, 18 + i * 4)) * (i ? 1 : -1) * 900}px)` }}>{t}</div>)}</Meio> || null;
  return (
    <Tela bg="#050507">
      <Svg s={{ mixBlendMode: 'screen' }}><g style={{ filter: 'blur(3px)' }}><path d="M-60 1180L455 940" stroke="#fff" strokeWidth={16} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(f, 0, 9, 0, 1, (x) => x)} opacity={abre > 0 || f < 20 ? 0.95 : 0} />
        {esp.map((c, i) => <path key={c} d={`M600 ${905 + i * 9}L${600 + 700 * abre} ${905 + i * 9 + (i * 92 - 260 + giro * 14) * abre}V${905 + i * 9 + ((i + 1) * 92 - 256 + giro * 14) * abre}L600 ${914 + i * 9}Z`} fill={c} opacity={f < 14 ? 0 : 0.85 * abre} />)}</g></Svg>
      {f < 115 && <Tela s={{ mixBlendMode: 'screen' }}>{(['#ff0000', '#00ff00', '#0000ff'] as const).map((c, i) => <Tela key={c} s={{ color: c, mixBlendMode: 'screen', transform: `translateX(${(i - 1) * (14 + abs(sin(f / 13)) * 20 + v(g, 0, 20, 160, 0))}px)` }}>{tr()}</Tela>)}</Tela>}
      <Svg s={{ transform: `rotate(${giro}deg) scale(${v(f, 0, 14, 0.7, 1) + v(f, 108, 124, 0, 0.2, vaivem)})`, opacity: v(f, 0, 8) * v(f, 108, 122, 1, 0) }}><defs><linearGradient id="vd" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".4" /><stop offset=".45" stopColor="#9fc6ff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".28" /></linearGradient></defs><path d="M540 520L880 1190H200Z" fill="url(#vd)" stroke="#ffffffcc" strokeWidth="6" strokeLinejoin="round" /><path d="M540 520L620 1190M540 520L200 1190" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" /></Svg>
      {f >= 115 && <><Svg>{esp.map((c, i) => <rect key={c} x={i * 155} y={1920 - v(f, 116 + i * 2, 136 + i * 2, 0, 200 + abs(3 - i) * 60, vaivem)} width="156" height="500" fill={c} />)}</Svg><Fecho g={f - 118} c="#fff" /></>}
    </Tela>
  );
};

const DiarioRecortado: Cena = ({ f }) => {
  const q = passo(f, 3), Fita: React.FC<{ x: number; y: number; a: number; c?: string }> = ({ x, y, a, c = '#ffe98acc' }) => <div style={{ position: 'absolute', left: x, top: y, width: 210, height: 62, background: `repeating-linear-gradient(90deg, #ffffff30 0 12px, #0000 12px 24px), ${c}`, transform: `rotate(${a}deg)`, clipPath: 'polygon(0 0,3% 25%,0 50%,3% 75%,0 100%,100% 100%,97% 75%,100% 50%,97% 25%,100% 0)' }} />;
  const Peca: React.FC<{ x: number; y: number; w: number; h: number; a: number; rot: number; bg: string; p?: string; children?: React.ReactNode }> = ({ x, y, w, h, a, rot, bg, p, children }) => { const e = v(q, a, a + 6); return q < a ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, filter: `drop-shadow(0 ${8 + (1 - e) * 40}px 12px #0004)`, transform: `rotate(${rot + (1 - e) * 14 + sin(q * 3 + a) * 0.8}deg) scale(${1 + (1 - e) * 0.5})` }}><div style={{ width: '100%', height: '100%', background: bg, clipPath: p, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>{children}</div></div>; };
  const rasgo = 'polygon(0 4%,8% 0,20% 3%,34% 0,50% 3%,66% 0,82% 3%,100% 1%,98% 30%,100% 60%,97% 98%,80% 96%,62% 100%,44% 97%,24% 100%,8% 97%,0 99%,2% 60%)';
  const flor = (c: string, m: string) => <svg viewBox="-60 -60 120 120" width="100%" height="100%">{n(8).map((i) => <ellipse key={i} rx="15" ry="30" cy="-28" fill={c} transform={`rotate(${i * 45 + q})`} />)}<circle r="15" fill={m} /></svg>, B = f >= 58;
  return (
    <Tela bg="repeating-linear-gradient(0deg, #0000 0 57px, #8fb7d755 57px 60px), #fbf7ea"><div style={{ position: 'absolute', left: 120, top: 0, bottom: 0, width: 4, background: '#e88' }} />
      {f < 115 ? <><Peca x={90} y={210} w={560} h={640} a={0} rot={-6} bg={B ? '#ff8fb5' : '#8ec5a4'} p={rasgo}><svg viewBox="0 0 100 114" width="100%"><circle cx="68" cy="34" r="17" fill="#ffdf6b" /><path d="M0 84Q26 52 52 78T100 70V114H0Z" fill={B ? '#7a2b52' : '#2f6b4f'} /><path d="M0 98Q40 80 100 96V114H0Z" fill={B ? '#4d1735' : '#1f4a37'} /></svg></Peca><Fita x={250} y={180} a={-8} />
        <Peca x={560} y={360} w={430} h={300} a={6} rot={5} bg="repeating-linear-gradient(#0000 0 22px, #0002 22px 25px), #e9dfc8" p={rasgo}><div style={{ ...Mono, fontWeight: 700, fontSize: 38, color: '#4a4335', lineHeight: 1.5 }}>dia {B ? '2' : '1'} de 365<br />ideia boa hoje</div></Peca>
        <Peca key={B ? 'c' : 'a'} x={70} y={860} w={B ? 620 : 480} h={310} a={B ? 59 : 11} rot={-3} bg="#111" p={rasgo}><div style={{ ...Anton, fontSize: 250, color: '#fbf7ea' }}>{B ? 'FEITO' : 'SEU'}</div></Peca><Peca key={B ? 'd' : 'b'} x={250} y={1150} w={770} h={360} a={B ? 66 : 18} rot={3} bg={B ? L : '#ff5a4d'} p={rasgo}><div style={{ ...Anton, fontSize: B ? 270 : 300, color: B ? K : '#fff' }}>{B ? 'POR IA' : 'VÍDEO'}</div></Peca>
        <Peca x={770} y={700} w={260} h={260} a={24} rot={0} bg="#0000">{flor(B ? '#ffb000' : '#6c7bff', '#fff')}</Peca><Peca x={40} y={1480} w={300} h={300} a={30} rot={0} bg="#0000">{flor('#ff8fb5', '#ffdf6b')}</Peca>
        <Svg><path d="M330 1640q110 -70 200 0t200 0 200 -10" fill="none" stroke="#2f4bd8" strokeWidth="11" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(q, 32, 46)} /><path d="M700 830C650 780 590 850 700 930C810 850 750 780 700 830Z" fill="none" stroke="#e23" strokeWidth="10" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - v(q, 36, 48)} /></Svg><Fita x={760} y={1120} a={14} c="#9ad8ffcc" /></>
        : <><Peca x={90} y={420} w={900} h={1080} a={115} rot={-2} bg="#fffdf6" p={rasgo}><div style={{ position: 'relative', width: 900, height: 1080 }}><Fecho g={f - 120} c="#ff5a4d" c2="#111" s={{ transform: 'scale(.88)' }} /></div></Peca><Fita x={430} y={390} a={4} /><Peca x={760} y={1330} w={300} h={300} a={124} rot={0} bg="#0000">{flor('#6c7bff', '#ffdf6b')}</Peca><Peca x={20} y={260} w={260} h={260} a={129} rot={0} bg="#0000">{flor('#ffb000', '#fff')}</Peca></>}
      <Grao f={0} o={0.28} modo="multiply" />
    </Tela>
  );
};

const BolhaIridescente: Cena = ({ f }) => {
  const geo = React.useMemo(() => marcaGeo(0.7, 0.2), []), m = { color: '#ffffff', metalness: 0.15, roughness: 0.04, iridescence: 1, iridescenceIOR: 1.9, iridescenceThicknessRange: [180, 620] as [number, number], clearcoat: 1 }, ref = React.useRef<THREE.Mesh>(null);
  const base = React.useMemo(() => { const g = new THREE.IcosahedronGeometry(2.7, 40); return { g, p: Float32Array.from(g.attributes.position.array) }; }, []);
  // A bolha respira: cada ponto anda na direção de fora conforme três ondas.
  React.useMemo(() => { const { g, p } = base, q = g.attributes.position; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2], o = 1 + 0.13 * sin(x * 1.5 + f / 9) + 0.11 * sin(y * 1.8 - f / 11) + 0.1 * cos(z * 1.7 + f / 8); q.setXYZ(i / 3, x * o, y * o * 1.12, z * o); } q.needsUpdate = true; g.computeVertexNormals(); }, [f]);
  return (
    <Tela bg="linear-gradient(160deg, #f4e9ff, #dcecff 50%, #ffe9e0)">
      <Palco3><Luzes placas={[['#ffffff', 5, 0, 9, 4], ['#ff7ad9', 5, -9, 2, 3], ['#5ad1ff', 5, 9, 0, 2], ['#fff2a8', 4, 3, -8, 4], ['#9d7bff', 4, -4, -3, 9]]} fundo="#cdbfe6" />
        {f < 120 && <mesh ref={ref} geometry={base.g} scale={mola(f, -2, 9) * v(f, 108, 119, 1, 0.001, vaivem)} rotation={[0, f / 40, 0]}><meshPhysicalMaterial {...m} /></mesh>}
        {f < 118 && n(7).map((i) => <mesh key={i} position={[cos(f / 26 + i * 0.9) * (3.4 + (i % 2)), sin(f / 26 + i * 0.9) * 4.6, sin(i * 2 + f / 20) * 2]} scale={mola(f, 6 + i * 3, 9) * r(i, 0.25, 0.6)}><sphereGeometry args={[1, 48, 48]} /><meshPhysicalMaterial {...m} /></mesh>)}
        {f >= 112 && <group position={[0, 1.3, 0]} scale={mola(f, 114, 10)} rotation={[0.15, -0.3 + (1 - mola(f, 114, 14)) * -4 + sin(f / 18) * 0.15, 0]}>{geo.map((g, i) => <mesh key={i} geometry={g}><meshPhysicalMaterial {...m} /></mesh>)}</group>}</Palco3>
      {f < 115 && <Meio>{(f < 55 ? ['seu', 'vídeo'] : ['feito', 'por IA']).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 800, fontSize: f < 55 ? 270 : 240, lineHeight: 1.02, color: '#1d1238', opacity: v(loc(f), i * 5, 14 + i * 5), transform: `translateY(${v(loc(f), i * 5, 18 + i * 5, 90, 0)}px)` }}>{t}</div>)}</Meio>}<Pe3 f={f} c="#1d1238" />
    </Tela>
  );
};

const ZoomInfinito: Cena = ({ f }) => {
  // Mundos um dentro do outro: cada camada é 5 vezes maior que a de dentro.
  const z = v(f, 0, 118, 0, 4, (x) => x * x * (3 - 2 * x)), Mundo: React.FC<{ i: number }> = ({ i }) => { const jan: S = { position: 'absolute', left: 432, top: 768, width: 216, height: 384 }; return [
    <Tela bg="#ff6b4a"><Svg><circle cx="820" cy="380" r="170" fill="#ffd166" /><path d="M0 1500Q300 1330 600 1460T1080 1400V1920H0Z" fill="#7a1f3d" /><rect x="392" y="700" width="296" height="900" rx="40" fill="#2a0f24" /></Svg><div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', ...Anton, fontSize: 330, color: '#fff' }}>SEU</div><i style={{ ...jan, borderRadius: 20 }} /></Tela>,
    <Tela bg="#16245c"><Svg>{n(60).map((k) => <circle key={k} cx={r(k) * 1080} cy={r(k + 70) * 1920} r={r(k + 3, 2, 7)} fill="#fff" />)}<circle cx="540" cy="960" r="430" fill="#4968ff" /><ellipse cx="540" cy="960" rx="700" ry="150" fill="none" stroke="#ffd166" strokeWidth="40" transform="rotate(-18 540 960)" /></Svg><div style={{ position: 'absolute', left: 0, right: 0, top: 160, textAlign: 'center', ...Anton, fontSize: 340, color: '#ffd166' }}>VÍDEO</div></Tela>,
    <Tela bg="#0b8f72"><Svg>{n(26).map((k) => <path key={k} d="M0 0C-60 -140 -40 -300 0 -420C40 -300 60 -140 0 0Z" fill={['#066b55', '#0fb58f', '#C6FF00'][k % 3]} transform={`translate(540 960) rotate(${k * 13.8}) translate(0 -330) scale(${1 + r(k)})`} />)}</Svg><div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', ...Anton, fontSize: 340, color: '#fff' }}>FEITO</div></Tela>,
    <Tela bg="#f4ecdc"><Svg>{n(9).map((k) => <circle key={k} cx="540" cy="960" r={260 + k * 110} fill="none" stroke={['#ff3d6e', '#111', '#ffb000'][k % 3]} strokeWidth="46" strokeDasharray={k % 2 ? '120 60' : '0'} />)}</Svg><div style={{ position: 'absolute', left: 150, right: 150, top: 220, textAlign: 'center', ...Anton, fontSize: 250, color: '#fff', background: '#111', padding: 20 }}>POR IA</div></Tela>,
    <Tela bg={K}><Fecho g={f - 100} /></Tela>][i]; };
  const base = min(3, floor(z)), t = z - base;
  return <Tela bg={K}>{n(2).map((j) => { const i = base + j; if (i > 4) return null; const s = 5 ** (t - j); return <div key={i} style={{ position: 'absolute', inset: 0, transform: `scale(${s})`, overflow: 'hidden', borderRadius: j ? 80 * (1 - t) : 0, boxShadow: j ? '0 0 0 14px #fff' : undefined }}><Mundo i={i} /></div>; })}{f >= 118 && <Tela bg={K}><Fecho g={f - 100} /></Tela>}<Tela s={{ background: `radial-gradient(circle, #0000 55%, #0008)`, opacity: f < 118 ? 1 : 0 }} /></Tela>;
};

export default {
  'vidro-liquido': VidroLiquido, inflavel: Inflavel, holografico: Holografico, pelucia: Pelucia, 'gradiente-granulado': GradienteGranulado, 'visao-termica': VisaoTermica, prisma: Prisma, 'diario-recortado': DiarioRecortado, 'bolha-iridescente': BolhaIridescente, 'zoom-infinito': ZoomInfinito,
};
