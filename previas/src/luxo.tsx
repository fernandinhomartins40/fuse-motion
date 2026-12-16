// Pacote Luxo (premium): ouro, mármore, vidro e brilho para marcas de alto padrão.
import React from 'react';
import { Anton, Cena, Fecho, Grao, Inter, Meio, Mono, Svg, Tela, mola, n, r, v, vaivem } from './lib';

const OURO = 'linear-gradient(100deg, #7a5a12 0%, #f7e08a 22%, #b8861b 38%, #fff6c9 50%, #c9971f 64%, #6d4c0c 82%, #e9c75a 100%)';
const fala = (f: number) => (f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']);
const local = (f: number) => (f < 55 ? f : f - 55);
/** Texto com folha de ouro que corre pela letra. */
const Dourado: React.FC<{ f: number; t: string; tam: number; s?: React.CSSProperties }> = ({ f, t, tam, s }) => (
  <div style={{ ...Anton, fontSize: tam, background: OURO, backgroundSize: '300% 100%', backgroundPosition: `${(f * 2.2) % 300}% 0`, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 6px 18px rgba(0,0,0,.55))', ...s }}>{t}</div>
);

const OuroLiquido: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="radial-gradient(circle at 50% 40%, #1d1608, #050403 70%)">
      {f < 115 ? (
        <Meio s={{ gap: 0 }}>
          {fala(f).map((t, i) => (
            <div key={t} style={{ position: 'relative', clipPath: `inset(0 0 ${100 - v(g, i * 6, i * 6 + 22, 0, 100)}% 0)` }}>
              <Dourado f={f} t={t} tam={f < 55 ? 330 : 270} />
              <Svg s={{ position: 'absolute', inset: 0 }}>{n(5).map((k) => <rect key={k} x={60 + r(t + k) * 900} y={250} width={14 + r(k + t) * 16} rx={9} height={v(g, 16 + k * 3, 54, 0, 120 + r(k) * 260)} fill="#c9971f" opacity={0.9} />)}</Svg>
            </div>
          ))}
        </Meio>
      ) : <Fecho g={f - 115} c="#e9c75a" c2="#f7e08a" />}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(115deg, transparent ${v(f % 60, 0, 60, -20, 120)}%, rgba(255,240,200,.18) ${v(f % 60, 0, 60, -10, 130)}%, transparent ${v(f % 60, 0, 60, 0, 140)}%)` }} />
      <Grao f={f} o={0.12} />
    </Tela>
  );
};

const Marmore: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="#f4f1ea">
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <filter id="veios"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.012" numOctaves="5" seed={7} /><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.52  0 0 0 0 0.48  0 0 0 -2.6 1.7" /></filter>
        <rect width="100%" height="100%" filter="url(#veios)" transform={`translate(${-f * 0.6} 0) scale(1.2)`} />
      </svg>
      <Svg><rect x={90} y={160} width={900} height={1600} fill="none" stroke="#b8861b" strokeWidth={4} strokeDasharray={5000} strokeDashoffset={5000 - v(f, 0, 40, 0, 5000)} /><rect x={120} y={190} width={840} height={1540} fill="none" stroke="#b8861b" strokeWidth={1.5} opacity={v(f, 20, 40)} /></Svg>
      {f < 115 ? (
        <Meio s={{ gap: 30 }}>
          <div style={{ ...Mono, fontSize: 30, letterSpacing: '.5em', color: '#8a6a1a', opacity: v(g, 0, 14) }}>COLEÇÃO 2027</div>
          {fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 300, fontSize: f < 55 ? 190 : 160, letterSpacing: `${v(g, i * 5, 40, 0.3, 0.08)}em`, color: '#1b1813', opacity: v(g, i * 5, i * 5 + 16) }}>{t}</div>)}
        </Meio>
      ) : <Fecho g={f - 115} c="#b8861b" c2="#1b1813" />}
    </Tela>
  );
};

const Perfume: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="radial-gradient(circle at 50% 55%, #3a1d2c, #0b0609 75%)">
      {n(22).map((i) => <div key={i} style={{ position: 'absolute', left: r(i) * 1080 - 60, top: ((r(i + 9) * 2200 - f * (1 + r(i) * 2)) % 2200) - 100, width: 80 + r(i + 3) * 160, height: 80 + r(i + 3) * 160, borderRadius: '50%', background: i % 3 ? '#e8b48a' : '#ffd9e8', opacity: 0.12 + r(i + 1) * 0.2, filter: `blur(${8 + r(i) * 22}px)` }} />)}
      <div style={{ position: 'absolute', left: 390, top: 1150 - mola(f, 0, 16) * 60, width: 300, height: 420, borderRadius: '46px 46px 70px 70px', background: 'linear-gradient(100deg, rgba(255,255,255,.08), rgba(255,220,235,.35) 30%, rgba(255,255,255,.06) 55%, rgba(255,200,220,.25))', border: '2px solid rgba(255,230,240,.5)', boxShadow: 'inset 0 -80px 120px rgba(232,120,160,.35), 0 40px 90px rgba(0,0,0,.6)', transform: `rotate(${Math.sin(f / 40) * 3}deg)` }}>
        <div style={{ position: 'absolute', left: 105, top: -90, width: 90, height: 90, borderRadius: 14, background: 'linear-gradient(#f7e08a, #9a7418)' }} />
        <div style={{ position: 'absolute', left: 40, top: 30, width: 26, height: 330, borderRadius: 20, background: 'rgba(255,255,255,.45)', filter: 'blur(3px)' }} />
      </div>
      {f < 115 ? (
        <Meio s={{ paddingBottom: 760 }}>
          {fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 200, fontSize: 150, letterSpacing: `${v(g, 0, 50, 0.6, 0.22)}em`, color: '#fbe9ef', opacity: v(g, i * 8, i * 8 + 20), filter: `blur(${v(g, i * 8, i * 8 + 20, 14, 0)}px)` }}>{t}</div>)}
        </Meio>
      ) : <Fecho g={f - 115} c="#f3c7d6" c2="#fbe9ef" s={{ paddingBottom: 700 }} />}
      <Grao f={f} o={0.1} />
    </Tela>
  );
};

const Joalheria: Cena = ({ f }) => {
  const g = local(f), giro = f * 1.4;
  const faces = n(8).map((i) => { const a = ((i / 8) * 360 + giro) * (Math.PI / 180); return [540 + Math.cos(a) * 260, 700 + Math.sin(a) * 70, Math.cos(a)] as const; });
  return (
    <Tela bg="radial-gradient(circle at 50% 35%, #12204a, #03060f 70%)">
      <Svg s={{ transform: `scale(${mola(f, -4, 14)})`, transformOrigin: '540px 760px' }}>
        {faces.map(([x, y, c], i) => { const [x2, y2] = faces[(i + 1) % 8]; return <g key={i}><path d={`M540 520L${x} ${y}L${x2} ${y2}Z`} fill={`hsl(210 80% ${55 + c * 30}%)`} opacity={0.85} /><path d={`M${x} ${y}L540 1060L${x2} ${y2}Z`} fill={`hsl(220 70% ${35 + c * 30}%)`} opacity={0.9} /></g>; })}
        <path d="M540 520L800 700L540 1060L280 700Z" fill="none" stroke="#e8f3ff" strokeWidth={3} opacity={0.6} />
        {n(9).map((i) => { const s = Math.max(0, Math.sin((f + i * 17) / 9)) * (18 + r(i) * 26); return <path key={i} transform={`translate(${200 + r(i + 4) * 680} ${440 + r(i + 8) * 720})`} d={`M0 ${-s}L${s / 5} 0L0 ${s}L${-s / 5} 0ZM${-s} 0L0 ${s / 5}L${s} 0L0 ${-s / 5}Z`} fill="#fff" />; })}
      </Svg>
      {f < 115 ? (
        <Meio s={{ paddingTop: 1000 }}>
          {fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 300, fontSize: 130, letterSpacing: '.2em', color: '#eaf3ff', opacity: v(g, 10 + i * 6, 26 + i * 6), textShadow: '0 0 30px rgba(140,190,255,.6)' }}>{t}</div>)}
        </Meio>
      ) : <Fecho g={f - 115} c="#bfe0ff" c2="#eaf3ff" s={{ paddingTop: 900 }} />}
    </Tela>
  );
};

const EditorialModa: Cena = ({ f }) => {
  const g = local(f), [a, b] = fala(f);
  return (
    <Tela bg="#efebe4">
      {f < 115 ? (
        <>
          {[['#1a1a1a', 120, 980, 420, 640], ['#c84b31', 560, 1180, 400, 520], ['#b9ad9b', 120, 1660, 840, 140]].map(([c, x, y, w, h], i) => (
            <div key={i} style={{ position: 'absolute', left: x as number, top: y as number, width: w as number, height: (h as number) * v(g, 6 + i * 5, 26 + i * 5, 0, 1, vaivem), background: c as string }} />
          ))}
          <div style={{ position: 'absolute', left: -20, top: 120, ...Anton, fontSize: 520, color: '#111', transform: `translateX(${v(g, 0, 30, -900, 0)}px)` }}>{a}</div>
          <div style={{ position: 'absolute', right: -40, top: 640, ...Anton, fontSize: 330, color: '#111', transform: `translateX(${v(g, 6, 34, 900, 0)}px)` }}>{b}</div>
          <div style={{ position: 'absolute', left: 120, top: 70, right: 120, display: 'flex', justifyContent: 'space-between', ...Mono, fontSize: 30, color: '#111' }}><span>Nº 0{f < 55 ? 1 : 2}</span><span>EDIÇÃO DE INVERNO</span></div>
          <div style={{ position: 'absolute', left: 120, right: 120, top: 116, height: 3, background: '#111', transform: `scaleX(${v(g, 0, 24)})`, transformOrigin: 'left' }} />
        </>
      ) : <Fecho g={f - 115} c="#c84b31" c2="#111" />}
    </Tela>
  );
};

const NoirElegante: Cena = ({ f }) => {
  const g = local(f), x = 540 + Math.sin(f / 22) * 260, y = 900 + Math.cos(f / 30) * 160;
  return (
    <Tela bg="#060606">
      {f < 115 ? <Meio>{fala(f).map((t) => <div key={t} style={{ ...Inter, fontWeight: 900, fontSize: f < 55 ? 250 : 200, letterSpacing: '-.04em', color: '#f1f1f1', opacity: v(g, 0, 10) }}>{t}</div>)}</Meio> : <Fecho g={f - 115} c="#f1f1f1" c2="#f1f1f1" />}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${x}px ${y}px, transparent 0, transparent ${f < 115 ? 330 : 900}px, rgba(0,0,0,.94) ${f < 115 ? 520 : 1100}px)` }} />
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 2px, transparent 2px 120px)' }} />
      <Grao f={f} o={0.35} />
    </Tela>
  );
};

const Veludo: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="#2a0716">
      <Svg>{n(9).map((i) => <path key={i} d={`M-100 ${200 + i * 200 + Math.sin(f / 25 + i) * 60} C 300 ${100 + i * 200 + Math.cos(f / 30 + i) * 120}, 700 ${300 + i * 200 + Math.sin(f / 28 + i * 2) * 120}, 1180 ${200 + i * 200}`} stroke={i % 2 ? '#5c0f33' : '#7d1745'} strokeWidth={180} fill="none" opacity={0.7} style={{ filter: 'blur(30px)' }} />)}</Svg>
      {f < 115 ? (
        <Meio>{fala(f).map((t, i) => <div key={t} style={{ ...Anton, fontSize: f < 55 ? 300 : 250, color: '#ffd6e6', opacity: v(g, i * 6, i * 6 + 18), transform: `translateY(${v(g, i * 6, i * 6 + 26, 60, 0)}px)`, textShadow: '0 0 60px rgba(255,120,170,.55)' }}>{t}</div>)}</Meio>
      ) : <Fecho g={f - 115} c="#ff9cc2" c2="#ffd6e6" />}
      <Grao f={f} o={0.18} modo="soft-light" />
    </Tela>
  );
};

const Champanhe: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="linear-gradient(#3b2a0c, #a67c2b 55%, #f3d98b)">
      {n(70).map((i) => { const s = 6 + r(i) * 22, y = (1980 - ((f * (3 + r(i + 1) * 6) + r(i + 2) * 1980) % 2100)); return <div key={i} style={{ position: 'absolute', left: r(i + 5) * 1080 + Math.sin(f / 9 + i) * 8, top: y, width: s, height: s, borderRadius: '50%', border: '2px solid rgba(255,250,225,.8)', background: 'radial-gradient(circle at 35% 30%, rgba(255,255,255,.9), rgba(255,240,190,.15) 45%, transparent 60%)' }} />; })}
      {f < 115 ? (
        <Meio>{fala(f).map((t, i) => <Dourado key={t} f={f} t={t} tam={f < 55 ? 300 : 240} s={{ transform: `scale(${mola(g, i * 5, 10)})`, background: 'linear-gradient(100deg, #fff8e0, #f3d98b 40%, #fffdf2 55%, #e2b85a)', backgroundSize: '300% 100%', backgroundPosition: `${(f * 2) % 300}% 0`, WebkitBackgroundClip: 'text' }} />)}</Meio>
      ) : <Fecho g={f - 115} c="#fff3c9" c2="#fffdf2" />}
    </Tela>
  );
};

export default { 'ouro-liquido': OuroLiquido, marmore: Marmore, perfume: Perfume, joalheria: Joalheria, 'editorial-de-moda': EditorialModa, 'noir-elegante': NoirElegante, veludo: Veludo, champanhe: Champanhe } as Record<string, Cena>;
