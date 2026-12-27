// Estilos grátis, segunda leva: tipografia e produto.
import React from 'react';
import { Anton, Cena, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Svg, Tela, Tremor, W, mola, n, passo, r, v, vaivem } from './lib';

type S = React.CSSProperties;
const { sin, cos, abs, floor, min, max, PI } = Math;
/** Fala atual em duas linhas e o quadro local dela. */
const par = (f: number) => (f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']);
const loc = (f: number) => (f < 55 ? f : f - 55);

const MarcaTexto: Cena = ({ f }) => {
  const linhas = ['O futuro da sua marca', 'não está numa foto parada.', 'Está em|seu vídeo|, contado', 'em poucos segundos, com', 'ritmo, cor e movimento.', 'E o melhor: ele já nasce', 'pronto,|feito por IA|, no seu', 'computador.'];
  const z = f < 55 ? v(f, 0, 50, 1, 1.22, vaivem) : v(f, 55, 82, 1.22, 1.16, vaivem), y = f < 55 ? v(f, 0, 50, 0, 90, vaivem) : v(f, 55, 82, 90, -330, vaivem);
  return (
    <Tela bg="#efece3">
      {f < 115 ? (
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${z}) translateY(${y}px) rotate(-1.5deg)`, transformOrigin: f < 55 ? "10% 40%" : "10% 50%" }}>
          <div style={{ position: 'absolute', left: 110, top: 330, ...Mono, fontSize: 26, color: '#8a8577' }}>CADERNO DE IDEIAS · PÁG. 27</div>
          <div style={{ position: 'absolute', left: 110, top: 470, ...Inter, fontWeight: 500, fontSize: 66, lineHeight: 1.75, letterSpacing: '-.03em', color: '#1c1b18' }}>
            {linhas.map((l, i) => { const [a, b, c] = l.split('|'), ini = i === 2 ? 14 : 66; return <div key={i}>{a} {b && <span style={{ position: 'relative', fontWeight: 800, display: 'inline-block' }}><i style={{ position: 'absolute', left: -14, right: -14, top: 22, bottom: 18, background: L, borderRadius: '14px 30px 10px 26px', transform: `scaleX(${v(f, ini, ini + 16, 0, 1, vaivem)}) rotate(-1deg)`, transformOrigin: 'left' }} /><span style={{ position: 'relative' }}>{b}</span></span>}{c}</div>; })}
          </div>
        </div>
      ) : <><Tela bg={L} s={{ clipPath: `inset(0 ${v(f, 115, 129, 100, 0, vaivem)}% 0 0)` }} /><Fecho g={f - 122} c={K} c2={K} /></>}
      <Grao f={0} o={0.22} modo="multiply" />
    </Tela>
  );
};

const LetrasRecortadas: Cena = ({ f }) => {
  const q = passo(f, 4), pal = [[K, W], [L, K], ['#fff', K], ['#e23d28', '#fff'], ['#f3c623', K], ['#2952e3', '#fff']];
  const linha = (t: string, y: number, ini: number, tam: number) => <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', gap: 12 }}>{[...t].map((c, i) => { const k = floor(r(t + i) * 6), e = f >= ini + i * 3; return c === ' ' ? <i key={i} style={{ width: 40 }} /> : <span key={i} style={{ ...[Anton, Inter, Mono][floor(r(i + t) * 3)], textTransform: r(t + i + 'x') > 0.35 ? 'uppercase' : 'lowercase', fontWeight: 800, fontSize: tam * r(t + i + 'z', 0.85, 1.12), lineHeight: 1.12, padding: '10px 26px', background: pal[k][0], color: pal[k][1], opacity: e ? 1 : 0, transform: `rotate(${r(t + i, -9, 9) + r(q + i, -1.2, 1.2)}deg) scale(${v(f, ini + i * 3, ini + i * 3 + 5, 1.7, 1)})`, clipPath: `polygon(${r(i) * 5}% ${r(i + 1) * 5}%, ${95 + r(i + 2) * 5}% 0, 100% ${93 + r(i + 3) * 7}%, ${r(i + 4) * 6}% 100%)` }}>{c}</span>; })}</div>;
  return (
    <Tela bg="#cfc7b6">
      {n(5).map((i) => <div key={i} style={{ position: 'absolute', left: r(i + 20) * 800 - 100, top: i * 400 - 60, width: 520, height: 460, background: ['#e8e1d2', '#b9ae98', '#ddd3bf'][i % 3], transform: `rotate(${r(i, -16, 16)}deg)`, boxShadow: '0 10px 22px #0003' }}>{n(14).map((j) => <i key={j} style={{ position: 'absolute', left: 30, top: 30 + j * 30, height: 7, width: r(i * 20 + j, 280, 450), background: '#0002' }} />)}</div>)}
      <div style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 12px 10px #0005)' }}>
        {f < 55 && <>{linha('SEU', 560, 0, 290)}{linha('VÍDEO', 930, 9, 230)}</>}
        {f >= 55 && f < 115 && <>{linha('FEITO', 520, 55, 220)}{linha('POR', 860, 68, 220)}{linha('IA', 1180, 77, 330)}</>}
        {f >= 115 && <div style={{ position: 'absolute', left: 90, right: 90, top: 430, height: 1060, background: W, transform: `rotate(${-2 + r(q, -0.5, 0.5)}deg) scale(${v(f, 115, 122, 1.4, 1)})`, clipPath: 'polygon(1% 2%, 98% 0, 100% 97%, 2% 100%)' }}><Fecho g={f - 118} c={K} c2={K} w={300} s={{ transform: 'scale(.86)' }} /></div>}
      </div>
      <Grao f={0} o={0.3} modo="multiply" />
    </Tela>
  );
};

const MaquinaDeEscrever: Cena = ({ f }) => {
  const txt = 'SEU VÍDEO\nFEITO POR IA', q = min(txt.length, floor(f / 4.6)), linha = q > 9 ? 1 : 0, col = linha ? q - 10 : q, bate = f % 4.6 < 2 && q < txt.length;
  const x = f < 115 ? 270 - col * 62 : 0;
  return (
    <Tela bg="linear-gradient(#3a4a45, #1d2624)">
      {f < 115 ? <>
        <div style={{ position: 'absolute', left: 90 + v(f % 200, 44, 52, x, x), top: 240 - linha * 170 + (bate ? 4 : 0), width: 900, height: 1500, background: '#f4efdf', boxShadow: '0 30px 70px #0008' }}>
          <div style={{ position: 'absolute', left: 90, top: 620, ...Mono, fontWeight: 700, fontSize: 104, lineHeight: '170px', whiteSpace: 'pre', color: '#23211c' }}>{[...txt.slice(0, q)].map((c, i) => <span key={i} style={{ opacity: 0.78 + r(i) * 0.22, position: 'relative', top: r(i + 7, -4, 4), textShadow: '1px 1px 0 #23211c55' }}>{c}</span>)}</div>
        </div>
        <div style={{ position: 'absolute', left: -40, right: -40, top: 1040, height: 74, borderRadius: 40, background: 'linear-gradient(#5b5f5e, #17191a 60%, #3b3f3e)', boxShadow: '0 20px 40px #000a' }} />
        <div style={{ position: 'absolute', left: 508, top: bate ? 850 : 985, width: 64, height: 200, background: 'linear-gradient(90deg, #777, #ddd, #666)', borderRadius: 10 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1110, bottom: 0, background: 'linear-gradient(#16756a, #0d4a43)', borderRadius: '90px 90px 0 0', boxShadow: 'inset 0 10px 0 #ffffff2a' }}>
          {n(3).map((l) => <div key={l} style={{ position: 'absolute', left: 60 + l * 24, top: 200 + l * 170, display: 'flex', gap: 22 }}>{n(9).map((i) => { const ap = bate && (q * 7) % 27 === l * 9 + i; return <i key={i} style={{ width: 82, height: 82, borderRadius: 50, background: ap ? L : '#f4efdf', border: '9px solid #1b1d1c', boxSizing: 'border-box', transform: `translateY(${ap ? 16 : 0}px)`, boxShadow: ap ? 'none' : '0 14px 0 #0006' }} />; })}</div>)}
        </div></> : <><Tela bg="#f4efdf" s={{ transform: `translateY(${v(f, 115, 130, 100, 0)}%)` }} /><Fecho g={f - 122} c="#16756a" c2="#23211c" /></>}
      <Grao f={f} o={0.14} />
    </Tela>
  );
};

const LetrasElasticas: Cena = ({ f }) => {
  const g = loc(f), [a, b] = par(f), cor = f < 55 ? ['#5B2BFF', L] : ['#FF5A36', '#FFF1D6'];
  const linha = (t: string, topo: boolean) => { const m = 0.5 + 0.38 * sin(g / 8.5 + (topo ? 0 : PI)); return <div style={{ height: 1920 * m - 40, display: 'flex', justifyContent: 'center', gap: 8, padding: '0 40px' }}>{[...t].map((c, i) => { const e = mola(g, i * 2, 9); return c === ' ' ? <i key={i} style={{ width: 60 }} /> : <div key={i} style={{ flex: c === 'I' || c === 'Í' ? 0.5 : 1, position: 'relative' }}><svg viewBox="0 0 100 200" preserveAspectRatio="none" width="100%" height="100%" style={{ overflow: 'visible', transform: `scaleY(${min(1, e)})`, transformOrigin: topo ? 'top' : 'bottom' }}><text x="50" y="196" textAnchor="middle" textLength="96" lengthAdjust="spacingAndGlyphs" style={{ fontFamily: 'Anton', fontSize: c === 'Í' ? 185 : 226, fill: cor[1] }}>{c}</text></svg></div>; })}</div>; };
  return f < 115 ? <Tela bg={cor[0]}><div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '34px 0', boxSizing: 'border-box' }}>{linha(a, true)}{linha(b, false)}</div></Tela>
    : <Tela bg={L}>{[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, [i ? 'bottom' : 'top']: 0, height: `${v(f, 115, 132, 50, 0, vaivem)}%`, background: '#FF5A36' }} />)}<Fecho g={f - 124} c={K} c2={K} /></Tela>;
};

const LetraExtrudada: Cena = ({ f }) => {
  const g = loc(f), t = par(f), p = 46, cores = f < 55 ? ['#FFD23F', '#EE4266', '#540D6E'] : ['#3BCEAC', '#0EAD69', '#073B4C'], ang = sin(f / 16) * 0.9 + 0.8;
  return (
    <Tela bg={f < 115 ? cores[2] : '#540D6E'}>
      <Svg s={{ opacity: 0.35 }}>{n(16).map((i) => <circle key={i} cx={540} cy={960} r={((i * 150 + f * 7) % 2400)} fill="none" stroke={cores[1]} strokeWidth={26} />)}</Svg>
      {f < 115 ? <Meio s={{ gap: 40, transform: `rotate(-7deg) scale(${v(f, 108, 115, 1, 3.4, (x) => x * x)})` }}>{t.map((x, i) => { const e = mola(g, i * 6, 10); return <div key={x} style={{ position: 'relative', ...Anton, fontSize: f < 55 ? 430 : 370, lineHeight: 1.08, transform: `translateY(${(1 - e) * 900}px)` }}>{n(p).map((k) => <span key={k} style={{ position: 'absolute', left: cos(ang) * (p - k) * 2.1, top: sin(ang) * (p - k) * 2.1, color: k < 3 ? '#0005' : cores[1] }}>{x}</span>)}<span style={{ position: 'relative', color: cores[0] }}>{x}</span></div>; })}</Meio>
        : <Fecho g={f - 115} c="#FFD23F" c2="#fff" />}
    </Tela>
  );
};

const ChuvaDeLetras: Cena = ({ f }) => {
  const g = loc(f), t = par(f), chao = 1500, cores = ['#FF5A36', L, '#7B61FF', '#fff', '#FFC93C'];
  const queda = (x: number) => { const T = 15; if (x < 0) return -1700; if (x < T) return -1700 * (1 - (x / T) ** 2); let y = x - T, h = 210, d = 13; while (y > d && h > 6) { y -= d; h *= 0.32; d *= 0.6; } return h > 6 ? -h * (1 - (2 * y / d - 1) ** 2) : 0; };
  return (
    <Tela bg={f < 115 ? '#17181d' : L}>
      {f < 115 ? <>
        {n(26).map((i) => { const y = queda(g - r(i) * 26); return <div key={i} style={{ position: 'absolute', left: r(i + 50) * 1060 - 40, top: chao + 60 + r(i + 9) * 260 + y, ...Anton, fontSize: r(i + 3, 90, 170), color: '#2c2e36', transform: `rotate(${r(i, -80, 80)}deg)` }}>{'AVMIOSEFD'[i % 9]}</div>; })}
        {t.map((l, j) => <div key={l} style={{ position: 'absolute', left: 0, right: 0, top: 480 + j * 480, display: 'flex', justifyContent: 'center', gap: 10 }}>{[...l].map((c, i) => { const x = g - (j ? 0 : 7) - i * 2.4, y = queda(x), bate = x > 14 && x < 21 ? 1 - (x - 14) / 7 : 0; return <span key={i} style={{ ...Anton, fontSize: f < 55 ? 420 : 350, color: cores[(i + j * 2) % 5], transform: `translateY(${y + v(g, 48, 58, 0, 1500, (q) => q * q)}px) scale(${1 + bate * 0.2}, ${1 - bate * 0.3}) rotate(${r(i + l, -5, 5)}deg)`, transformOrigin: 'bottom', minWidth: c === ' ' ? 70 : 0 }}>{c}</span>; })}</div>)}</> : <Fecho g={f - 115} c={K} c2={K} s={{ transform: `translateY(${queda(f - 112) * 0.8}px)` }} />}
    </Tela>
  );
};

const Carimbo: Cena = ({ f }) => {
  const g = loc(f), t = f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA', bate = (a: number) => v(g, a - 6, a, 2.6, 1, (x) => x * x), cor = f < 55 ? '#c4271b' : '#1d3f9b';
  const tr = g > 7 && g < 12 ? r(f, -14, 14) : 0;
  return (
    <Tela bg="#e3d3b4">
      {n(22).map((i) => <i key={i} style={{ position: 'absolute', left: 0, right: 0, top: 160 + i * 80, height: 2, background: '#8d774b33' }} />)}
      <Tremor id="gasto" f={0} força={9} freq={0.05} />
      {f < 115 ? <div style={{ position: 'absolute', inset: 0, transform: `translate(${tr}px, ${-tr}px)` }}>
        {n(3).map((k) => <div key={k} style={{ position: 'absolute', left: [80, 560, 200][k], top: [250, 1450, 1620][k], ...Mono, fontWeight: 800, fontSize: 40, padding: '14px 26px', border: `6px solid #54452a`, color: '#54452a', opacity: g > 20 + k * 5 ? 0.55 : 0, transform: `rotate(${[-12, 9, -4][k]}deg) scale(${v(g, 18 + k * 5, 21 + k * 5, 1.5, 1)})`, filter: 'url(#gasto)' }}>{['ORIGINAL', 'APROVADO', 'ENTREGA HOJE'][k]}</div>)}
        <Meio s={{ opacity: g > 2 ? 1 : 0, transform: `rotate(-11deg) scale(${bate(8)})`, filter: 'url(#gasto)' }}><div style={{ border: `22px solid ${cor}`, borderRadius: 36, padding: 18 }}><div style={{ border: `7px solid ${cor}`, borderRadius: 20, padding: '40px 50px', ...Anton, lineHeight: 1.12, fontSize: f < 55 ? 330 : 290, color: cor, textAlign: 'center' }}>{f < 55 ? <>SEU<br />VÍDEO</> : <>FEITO<br />POR IA</>}</div></div></Meio>
        <Meio s={{ WebkitMaskImage: 'none', mixBlendMode: 'screen', opacity: g > 7 ? 0.8 : 0 }}><svg width="100%" height="100%"><filter id="falha"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed={t.length} /><feColorMatrix values="0 0 0 0 .89 0 0 0 0 .83 0 0 0 0 .7 0 0 0 9 -5.4" /></filter><rect width="100%" height="100%" filter="url(#falha)" /></svg></Meio>
      </div> : <Fecho g={f - 115} c="#c4271b" c2="#2b2417" />}
      <Grao f={0} o={0.3} modo="multiply" />
    </Tela>
  );
};

const Buscador: Cena = ({ f }) => {
  const txt = f < 55 ? 'seu vídeo' : 'seu vídeo feito por IA', q = f < 55 ? floor(v(f, 6, 30, 0, 9, (x) => x)) : floor(v(f, 55, 74, 9, 22, (x) => x)), sobe = v(f, 74, 88, 0, 1, vaivem);
  const sug = ['seu vídeo em minutos', 'seu vídeo com a sua marca', 'seu vídeo sem editor'];
  return (
    <Tela bg="#fff">
      {f < 116 ? <div style={{ position: 'absolute', left: 70, right: 70, top: 640 - sobe * 420 }}>
        <div style={{ height: 230 * (1 - sobe), opacity: 1 - sobe, display: 'grid', placeItems: 'center' }}><Marca w={190} c={K} s={{ transform: `scale(${mola(f, 0)})` }} /></div>
        <div style={{ height: 150, borderRadius: 80, border: '3px solid #dfe1e5', boxShadow: '0 16px 50px #0000001c', display: 'flex', alignItems: 'center', gap: 30, padding: '0 46px', ...Inter, fontWeight: 500, fontSize: 60, color: '#202124', background: '#fff', position: 'relative', zIndex: 2, transform: `scaleX(${mola(f, 2, 15)})` }}><svg width="58" viewBox="0 0 24 24" fill="none" stroke="#7a7f87" strokeWidth="2.6"><circle cx="10" cy="10" r="7" /><path d="M15.5 15.5L22 22" strokeLinecap="round" /></svg><span>{txt.slice(0, q)}<i style={{ display: 'inline-block', width: 5, height: 66, background: '#1a73e8', verticalAlign: 'middle', marginLeft: 6, opacity: f % 16 < 9 ? 1 : 0 }} /></span></div>
        {f < 80 ? <div style={{ marginTop: 26, borderRadius: 50, overflow: 'hidden', boxShadow: '0 20px 60px #0000001a' }}>{sug.map((s, i) => <div key={s} style={{ height: v(f, 24 + i * 4, 34 + i * 4, 0, 128) * (1 - sobe), overflow: 'hidden', display: 'flex', alignItems: 'center', padding: '0 60px', ...Inter, fontWeight: 400, fontSize: 48, color: '#3c4043', background: i === 0 ? '#f3f5f7' : '#fff' }}>{s}</div>)}</div>
          : <div style={{ marginTop: 60 }}>{n(3).map((i) => { const e = mola(f, 82 + i * 5, 15); return <div key={i} style={{ display: 'flex', gap: 40, marginBottom: 46, opacity: e, transform: `translateY(${(1 - e) * 220}px)` }}><div style={{ width: 360, height: 400, flexShrink: 0, borderRadius: 36, background: [L, '#7B61FF', '#FF7A45'][i], display: 'grid', placeItems: 'center' }}><svg width="120" viewBox="0 0 24 24"><path d="M6 3l15 9-15 9z" fill={i === 1 ? '#fff' : K} /></svg></div><div><div style={{ ...Inter, fontSize: 60, lineHeight: 1.1, color: '#1a0dab', whiteSpace: 'normal' }}>{['Vídeo pronto em minutos', 'Com a sua marca', 'Direto no seu PC'][i]}</div>{n(3).map((k) => <i key={k} style={{ display: 'block', width: [480, 420, 300][k], height: 20, borderRadius: 10, background: '#e6e8eb', marginTop: 28 }} />)}</div></div>; })}</div>}
      </div> : null}
      {f >= 110 && <><div style={{ position: 'absolute', left: 540, top: 960, width: 2300, height: 2300, margin: -1150, borderRadius: '50%', background: L, transform: `scale(${v(f, 110, 126, 0, 1, vaivem)})` }} /><Fecho g={f - 120} c={K} c2={K} /></>}
    </Tela>
  );
};

const Widgets: Cena = ({ f }) => {
  const vira = v(f, 52, 66, 0, 1, vaivem);
  const caixas: [number, number, number, number, string][] = [[0, 0, 2, 2, L], [2, 0, 2, 2, '#fff'], [0, 2, 4, 2, '#15171c'], [0, 4, 2, 2, '#ff6a4d'], [2, 4, 1, 1, '#fff'], [3, 4, 1, 1, '#7b61ff'], [2, 5, 2, 1, '#15171c']];
  const u = 210, e = 30;
  return (
    <Tela bg="linear-gradient(165deg, #8ec5ff, #c9b6ff 45%, #ffc9a8)">
      {n(3).map((i) => <div key={i} style={{ position: 'absolute', left: [-200, 500, 100][i], top: [100, 700, 1400][i] + sin(f / 20 + i) * 60, width: 800, height: 800, borderRadius: '50%', background: ['#fff', '#8f7bff', '#ff9d7a'][i], opacity: 0.35, filter: 'blur(120px)' }} />)}
      {f < 118 ? <div style={{ position: 'absolute', left: 75, top: 250 }}>{caixas.map(([x, y, w, h, c], i) => { const s = mola(f, i * 3, 11) * v(f, 106 + i, 116 + i, 1, 0), claro = c === L || c === '#fff', t = claro ? K : '#fff';
        return <div key={i} style={{ position: 'absolute', left: x * (u + e), top: y * (u + e), width: w * u + (w - 1) * e, height: h * u + (h - 1) * e, borderRadius: 64, background: c, boxShadow: '0 30px 60px #3a205033', transform: `scale(${s}) rotate(${sin(f / 9 + i) * 0.7}deg)`, overflow: 'hidden', color: t, boxSizing: 'border-box', display: 'grid', placeItems: 'center' }}>
          {i === 0 && <svg viewBox="0 0 100 100" width="78%"><circle cx="50" cy="50" r="40" fill="none" stroke="#0002" strokeWidth="13" /><circle cx="50" cy="50" r="40" fill="none" stroke={K} strokeWidth="13" strokeLinecap="round" strokeDasharray="252" strokeDashoffset={252 * (1 - v(f, 8, 100, 0.05, 0.92))} transform="rotate(-90 50 50)" /><text x="50" y="59" textAnchor="middle" style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 25 }}>{floor(v(f, 8, 100, 5, 92))}%</text></svg>}
          {i === 1 && <div style={{ width: '100%', height: '100%', padding: 46, boxSizing: 'border-box', ...Inter }}><div style={{ fontSize: 44, color: '#ff4b3a' }}>DOMINGO</div><div style={{ fontSize: 230, fontWeight: 500, letterSpacing: '-.08em' }}>27</div></div>}
          {i === 2 && <div style={{ width: '100%', height: 450, position: 'relative' }}>{[0, 1].map((k) => <div key={k} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', ...Inter, fontSize: k ? 156 : 190, color: k ? L : '#fff', transform: `translateY(${(k - vira) * 460}px)` }}>{k ? 'feito por IA' : 'seu vídeo'}</div>)}</div>}
          {i === 3 && <div style={{ display: 'flex', gap: 18, alignItems: 'center', height: 260 }}>{n(7).map((k) => <i key={k} style={{ width: 26, borderRadius: 20, background: '#fff', height: 60 + abs(sin(f / 5 + k * 1.1)) * 190 }} />)}</div>}
          {i === 4 && <svg width="110" viewBox="0 0 24 24"><path d="M5 2l17 10L5 22z" fill={K} /></svg>}
          {i === 5 && <Marca w={120} c="#fff" />}
          {i === 6 && <div style={{ ...Inter, fontSize: 62, color: '#fff' }}>{f < 58 ? 'criando…' : 'pronto'}</div>}
        </div>; })}</div> : <Fecho g={f - 118} c={K} c2={K} />}
    </Tela>
  );
};

const PilhaDeCartoes: Cena = ({ f }) => {
  const c: [string, string, string][] = [['#FF5A36', '#fff', 'ideia'], [L, K, 'seu vídeo'], ['#7B61FF', '#fff', 'roteiro'], ['#101114', L, 'feito por IA'], ['#fff', K, 'pronto']], pos = v(f, 10, 20, 0, 1, vaivem) + v(f, 50, 60, 0, 1, vaivem) + v(f, 66, 76, 0, 1, vaivem) + v(f, 110, 122, 0, 1, vaivem);
  return (
    <Tela bg="#E9E6DC">
      <Svg s={{ opacity: 0.5 }}>{n(14).map((i) => <circle key={i} cx={540} cy={960} r={i * 100 + (f * 2) % 100} fill="none" stroke="#cfcabc" strokeWidth={3} />)}</Svg>
      {[...c].map((x, i) => [x, i] as const).reverse().map(([[bg, t, txt], i]) => { const d = i - pos, sai2 = max(0, -d); if (sai2 >= 1) return null; const e = mola(f, (4 - i) * 2 - 6, 12);
        return <div key={i} style={{ position: 'absolute', left: 130, top: 380, width: 820, height: 1160, borderRadius: 80, background: bg, color: t, boxShadow: '0 40px 80px #0003', transform: `translate(${sai2 * (i % 2 ? 1300 : -1300)}px, ${max(0, d) * -58 + (1 - e) * 1600 - sai2 * 120}px) rotate(${sai2 * (i % 2 ? 32 : -32) + max(0, d) * (i % 2 ? 3 : -3)}deg) scale(${1 - max(0, d) * 0.055})`, overflow: 'hidden' }}>
          {i < 4 ? <><div style={{ position: 'absolute', left: 60, top: 60, ...Mono, fontSize: 38, opacity: 0.7 }}>0{i + 1} / 04</div><Meio><div style={{ ...Inter, fontSize: txt.length > 10 ? 140 : 176 }}>{txt}</div></Meio><svg viewBox="0 0 100 20" style={{ position: 'absolute', left: 60, right: 60, bottom: 90, width: 700 }}><path d={`M0 10${n(20).map((k) => `Q${k * 5 + 2.5} ${10 + sin(k * 2 + f / 5) * 9} ${k * 5 + 5} 10`).join('')}`} fill="none" stroke={t} strokeWidth="1.6" /></svg></> : <Fecho g={f - 114} c={K} c2={K} w={270} s={{ transform: 'scale(.84)' }} />}
        </div>; })}
    </Tela>
  );
};

const MapaDeRota: Cena = ({ f }) => {
  const rota = 'M200 1640C200 1300 560 1420 560 1130S250 900 330 660 760 620 860 330', t = v(f, 6, 100, 0, 1, vaivem), cam = f < 115 ? v(f, 0, 100, 0, 1, vaivem) : 1;
  const Pino: React.FC<{ x: number; y: number; a: number; txt: string; dir?: boolean; w: number }> = ({ x, y, a, txt, dir, w }) => { const e = mola(f, a, 9); return <g transform={`translate(${x} ${y}) scale(${e})`}><ellipse cx="0" cy="4" rx="34" ry="11" fill="#0003" /><path d="M0 0C-70 -80 -70 -170 0 -170S70 -80 0 0Z" fill={K} /><circle cx="0" cy="-108" r="26" fill={L} /><g transform={`translate(${dir ? 80 : -w - 80} -170)`}><rect width={w} height="126" rx="63" fill="#fff" stroke="#0001" strokeWidth="3" /><text x={w / 2} y="87" textAnchor="middle" style={{ fontFamily: 'Inter', fontWeight: 800, fontSize: 66, letterSpacing: '-.04em' }}>{txt}</text></g></g>; };
  return (
    <Tela bg="#dfe8d6">
      <Svg s={{ transform: `perspective(1800px) rotateX(${v(f, 0, 40, 0, 26)}deg) scale(1.3) translate(${v(f, 20, 60, 60, -110, vaivem) + v(f, 60, 90, 0, 90, vaivem)}px, ${-160 + cam * 330}px)`, transformOrigin: '50% 60%' }}>
        {n(9).map((i) => n(6).map((j) => <rect key={`${i}-${j}`} x={-180 + j * 240 + (i % 2) * 40} y={-100 + i * 240} width={r(i * 9 + j, 130, 200)} height={r(i * 7 + j, 130, 200)} rx="22" fill={['#eef2e8', '#e6ecdd', '#cfe3bd'][floor(r(i + j * 13) * 3)]} />))}
        <path d="M-200 1230C200 1060 700 1330 1300 1010" fill="none" stroke="#a9d3ef" strokeWidth="120" />
        <path d="M-200 820H1300M700 -300V2300M-100 1500H1300" stroke="#fff" strokeWidth="34" />
        <path d={rota} fill="none" stroke="#fff" strokeWidth="50" strokeLinecap="round" />
        <path d={rota} pathLength={1} fill="none" stroke="#2f6bff" strokeWidth="28" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={1 - t} />
        <Pino x={200} y={1640} a={0} txt="sua ideia" dir w={370} /><Pino x={560} y={1130} a={26} txt="seu vídeo" dir w={390} /><Pino x={330} y={660} a={60} txt="feito por IA" dir w={450} /><Pino x={860} y={330} a={88} txt="pronto" w={320} />
      </Svg>
      {f >= 110 && <><div style={{ position: 'absolute', left: 540, top: 700, width: 2800, height: 2800, margin: -1400, borderRadius: '50%', background: K, transform: `scale(${v(f, 110, 126, 0, 1, vaivem)})` }} /><Fecho g={f - 118} /></>}
    </Tela>
  );
};

const CorridaDeBarras: Cena = ({ f }) => {
  const nomes = ['Foto', 'Folheto', 'Seu vídeo', 'Banner', 'Texto'], cores = ['#6d7280', '#8b93a1', L, '#575d69', '#a4abb8'], ini = [82, 70, 14, 60, 50], fim = [96, 78, 320, 71, 58];
  const t = v(f, 8, 96, 0, 1, (x) => x), val = nomes.map((_, i) => ini[i] + (fim[i] - ini[i]) * (i === 2 ? t ** 1.7 : t)), topo = max(...val);
  // Posição suave: conta quantas barras são maiores, com transição.
  const lugar = val.map((a, i) => val.reduce((s, b, j) => (j === i ? s : s + min(1, max(0, (b - a) / 7 + 0.5))), 0));
  return (
    <Tela bg="#0d0f13">
      {n(5).map((i) => <i key={i} style={{ position: 'absolute', left: 70 + i * 235, top: 560, bottom: 330, width: 2, background: '#ffffff14' }} />)}
      {f < 116 ? <>
        <div style={{ position: 'absolute', left: 70, top: 210, ...Inter, fontSize: 104, lineHeight: 1.05, color: '#fff', transform: `translateY(${v(f, 0, 14, 60, 0)}px)`, opacity: v(f, 0, 10) }}>{f < 58 ? 'O que mais vende?' : 'Seu vídeo.'}<br /><span style={{ color: f < 58 ? '#7d8492' : L }}>{f < 58 ? 'Atenção por formato' : 'Feito por IA.'}</span></div>
        {nomes.map((t2, i) => <div key={t2} style={{ position: 'absolute', left: 70, top: 580 + lugar[i] * 200, height: 164, width: 940, transform: `scaleX(${mola(f, i * 2, 16)})`, transformOrigin: 'left' }}>
          <div style={{ width: `${(val[i] / topo) * 76}%`, height: '100%', borderRadius: 26, background: cores[i], boxShadow: i === 2 ? `0 0 70px ${L}66` : 'none', display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box', ...Inter, fontSize: 56, color: K }}>{val[i] / topo > 0.3 ? t2 : ''}</div>
          <div style={{ position: 'absolute', left: `calc(${(val[i] / topo) * 76}% + 24px)`, top: 50, ...Inter, fontSize: 56, color: '#fff', fontVariantNumeric: 'tabular-nums' }}>{val[i] / topo > 0.3 ? '' : `${t2} `}{floor(val[i])}</div></div>)}
      </> : null}
      {f >= 112 && <><div style={{ position: 'absolute', left: 0, right: 0, top: v(f, 112, 124, 580, 0, vaivem), height: v(f, 112, 124, 164, 1920, vaivem), background: L }} /><Fecho g={f - 120} c={K} c2={K} /></>}
    </Tela>
  );
};

const NotasAdesivas: Cena = ({ f }) => {
  const cor = ['#FFE45E', '#FF9BC2', '#9BE7FF', '#C6FF7A', '#FFC078'], Nota: React.FC<{ x: number; y: number; w: number; a: number; c: string; rot: number; children?: React.ReactNode }> = ({ x, y, w, a, c, rot, children }) => { const e = v(f, a, a + 7), solta = v(f, 104 + r(x + y) * 8, 118 + r(x + y) * 8, 0, 1, (q) => q * q); return <div style={{ position: 'absolute', left: x, top: y + solta * 2000, width: w, height: w, background: `linear-gradient(170deg, ${c} 78%, #0000001f)`, backgroundColor: c, opacity: f < a ? 0 : 1, boxShadow: `0 ${14 + (1 - e) * 60}px ${22 + (1 - e) * 60}px #0004`, transform: `rotate(${rot + solta * 60 + sin(f / 14 + x) * 0.8}deg) scale(${v(f, a, a + 7, 1.6, 1)}) skewX(${(1 - e) * 8}deg)`, transformOrigin: '50% 0', borderBottomRightRadius: '60px 14px', display: 'grid', placeItems: 'center', textAlign: 'center', color: '#1d1d1f' }}>{children}</div>; };
  const T: S = { ...Inter, fontWeight: 900, letterSpacing: '-.06em' };
  return (
    <Tela bg="#c99e6c"><svg width="100%" height="100%" style={{ position: 'absolute', opacity: 0.55, mixBlendMode: 'multiply' }}><filter id="cortica"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" /><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .32 0 0 0 0 .16 0 0 0 3 -1.5" /></filter><rect width="100%" height="100%" filter="url(#cortica)" /></svg>
      {n(9).map((i) => <Nota key={i} x={(i % 3) * 350 - 10 + r(i) * 50} y={90 + floor(i / 3) * 640 + r(i + 3) * 60} w={330} a={i * 1.5} c={cor[(i * 2) % 5]} rot={r(i, -8, 8)}><svg width="70%" viewBox="0 0 100 60">{n(4).map((k) => <path key={k} d={`M0 ${8 + k * 15}q12 -6 25 0t25 0 25 0 ${r(i + k, 5, 25)} 0`} fill="none" stroke="#0005" strokeWidth="3" />)}</svg></Nota>)}
      <Nota x={90} y={420} w={520} a={14} c={L} rot={-6}><div style={{ ...T, fontSize: 250 }}>seu</div></Nota><Nota x={380} y={850} w={620} a={24} c="#FFE45E" rot={4}><div style={{ ...T, fontSize: 218 }}>vídeo</div></Nota>
      <Nota x={70} y={330} w={600} a={57} c="#FF9BC2" rot={5}><div style={{ ...T, fontSize: 222 }}>feito</div></Nota><Nota x={420} y={760} w={560} a={66} c="#9BE7FF" rot={-5}><div style={{ ...T, fontSize: 250 }}>por</div></Nota><Nota x={150} y={1120} w={600} a={75} c={L} rot={3}><div style={{ ...T, fontSize: 400 }}>IA</div></Nota>
      {f >= 116 && <div style={{ position: 'absolute', left: 80, top: 480, width: 920, height: 960, background: '#fffdf3', boxShadow: '0 40px 70px #0005', transform: `scale(${mola(f, 116, 13)}) rotate(-1.5deg)` }}><Fecho g={f - 119} c={K} c2={K} w={290} s={{ transform: 'scale(.88)' }} /></div>}
    </Tela>
  );
};

export default {
  'marca-texto': MarcaTexto, 'letras-recortadas': LetrasRecortadas, 'maquina-de-escrever': MaquinaDeEscrever, 'letras-elasticas': LetrasElasticas, 'letra-extrudada': LetraExtrudada, 'chuva-de-letras': ChuvaDeLetras, carimbo: Carimbo,
  buscador: Buscador, widgets: Widgets, 'pilha-de-cartoes': PilhaDeCartoes, 'mapa-de-rota': MapaDeRota, 'corrida-de-barras': CorridaDeBarras, 'notas-adesivas': NotasAdesivas,
};
