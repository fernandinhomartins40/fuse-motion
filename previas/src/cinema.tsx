// Pacote Cinema (premium): linguagem de trailer, película e abertura de filme.
import React from 'react';
import { Anton, Cena, Fecho, Grao, Inter, Meio, Mono, Svg, Tela, mola, n, passo, r, v, vaivem } from './lib';

const fala = (f: number) => (f < 55 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']);
const local = (f: number) => (f < 55 ? f : f - 55);
const Barras: React.FC<{ f: number; h?: number }> = ({ f, h = 300 }) => <>{[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, [i ? 'bottom' : 'top']: 0, height: v(f, 0, 18, 0, h, vaivem), background: '#000' }} />)}</>;

const TrailerEpico: Cena = ({ f }) => {
  const g = local(f), flash = [0, 55, 115].some((c) => f >= c && f < c + 3);
  return (
    <Tela bg="radial-gradient(circle at 50% 50%, #1b2230, #02040a 70%)">
      {f < 115 ? (
        <Meio s={{ transform: `scale(${1 + g * 0.004})` }}>
          {fala(f).map((t) => <div key={t} style={{ ...Anton, fontSize: f < 55 ? 300 : 250, letterSpacing: '.04em', background: 'linear-gradient(#ffffff, #9fb3c8 55%, #4d5d70)', WebkitBackgroundClip: 'text', color: 'transparent', opacity: v(g, 2, 12) }}>{t}</div>)}
        </Meio>
      ) : <Fecho g={f - 115} c="#d7e6ff" c2="#ffffff" />}
      <div style={{ position: 'absolute', left: v(f % 55, 0, 55, -600, 1300), top: 940, width: 700, height: 8, borderRadius: 9, background: 'linear-gradient(90deg, transparent, #9fd0ff, #fff, #9fd0ff, transparent)', filter: 'blur(2px) drop-shadow(0 0 24px #7fbaff)' }} />
      {n(40).map((i) => <div key={i} style={{ position: 'absolute', left: r(i) * 1080, top: (r(i + 3) * 1920 + f * (2 + r(i) * 4)) % 1920, width: 3, height: 3, borderRadius: 3, background: '#cfe3ff', opacity: 0.25 + r(i + 7) * 0.5 }} />)}
      <Barras f={f} h={230} />
      {flash && <Tela bg="#fff" />}
      <Grao f={f} o={0.2} />
    </Tela>
  );
};

const CreditosAnos60: Cena = ({ f }) => {
  const g = local(f), cores = ['#e8462b', '#111', '#f1e6d0'];
  return (
    <Tela bg="#f1e6d0">
      {n(7).map((i) => <div key={i} style={{ position: 'absolute', left: -200, top: 160 + i * 240, width: 1500, height: 60 + r(i) * 120, background: cores[i % 2], transform: `rotate(${-8 + r(i + 2) * 16}deg) translateX(${v(f, i * 4, i * 4 + 24, i % 2 ? 1500 : -1500, 0, vaivem)}px)`, clipPath: 'polygon(0 8%, 100% 0, 98% 100%, 2% 90%)' }} />)}
      {f < 115 ? (
        <Meio s={{ gap: 10 }}>
          {fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 900, fontSize: 190, textTransform: 'lowercase', color: '#f1e6d0', background: i ? '#e8462b' : '#111', padding: '0 34px', transform: `rotate(${i ? 4 : -5}deg) scale(${mola(g, 8 + i * 6, 9)})` }}>{t.toLowerCase()}</div>)}
        </Meio>
      ) : <Fecho g={f - 115} c="#e8462b" c2="#111" />}
      <Grao f={f} o={0.25} modo="multiply" />
    </Tela>
  );
};

const LetreiroNeon: Cena = ({ f }) => {
  const g = local(f), liga = (i: number) => g > 6 + i * 7 && !(r(passo(f, 2) + i) > 0.9 && g < 40);
  const tubo = (c: string, on: boolean): React.CSSProperties => ({ color: on ? '#fff' : '#3a2a30', textShadow: on ? `0 0 6px #fff, 0 0 18px ${c}, 0 0 42px ${c}, 0 0 90px ${c}` : 'none' });
  return (
    <Tela bg="#1a0f12">
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, #2a1418 0 70px, #12090b 70px 76px), repeating-linear-gradient(90deg, transparent 0 150px, #12090b 150px 156px)', opacity: 0.85 }} />
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, rgba(255,60,160,.25), transparent 60%)' }} />
      {f < 115 ? (
        <Meio s={{ gap: 20 }}>{fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 300, fontSize: 200, letterSpacing: '.06em', ...tubo(i ? '#29d8ff' : '#ff2ea6', liga(i)) }}>{t}</div>)}</Meio>
      ) : <Fecho g={f - 115} c="#ff2ea6" c2="#fff" s={{ filter: 'drop-shadow(0 0 30px #ff2ea6)' }} />}
      <Grao f={f} o={0.15} />
    </Tela>
  );
};

const Pelicula: Cena = ({ f }) => {
  const g = local(f), y = (f * 14) % 520;
  return (
    <Tela bg="#120d08">
      <div style={{ position: 'absolute', left: 90, right: 90, top: -520 + y, height: 3000, background: '#1d1712' }}>
        {[0, 1].map((l) => n(30).map((i) => <div key={`${l}${i}`} style={{ position: 'absolute', [l ? 'right' : 'left']: 22, top: i * 104 + 30, width: 46, height: 60, borderRadius: 8, background: '#e9dcc2' }} />))}
        {n(6).map((i) => <div key={i} style={{ position: 'absolute', left: 100, right: 100, top: i * 520 + 20, height: 480, background: 'linear-gradient(160deg, #a36a2a, #3a2412)', opacity: 0.6 }} />)}
      </div>
      {f < 115 ? <Meio>{fala(f).map((t) => <div key={t} style={{ ...Anton, fontSize: 250, color: '#f7ead1', opacity: v(g, 0, 8), textShadow: '0 10px 40px #000' }}>{t}</div>)}</Meio> : <Fecho g={f - 115} c="#ffb347" c2="#f7ead1" />}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${20 + Math.sin(f / 12) * 30}% ${30 + Math.cos(f / 15) * 20}%, rgba(255,120,30,.55), transparent 45%)`, mixBlendMode: 'screen' }} />
      {f > 165 && <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 50%, transparent ${v(f, 165, 180, 100, 0)}%, #fff4d6 ${v(f, 165, 180, 110, 10)}%)` }} />}
      <Grao f={f} o={0.3} />
    </Tela>
  );
};

const ContagemRegressiva: Cena = ({ f }) => {
  const num = f < 45 ? 3 - Math.floor(f / 15) : 0, a = ((f % 15) / 15) * 360;
  return (
    <Tela bg="#d9d4c8">
      {f < 45 ? (
        <>
          <div style={{ position: 'absolute', inset: 0, background: `conic-gradient(from 0deg at 50% 50%, rgba(0,0,0,.35) 0 ${a}deg, transparent ${a}deg)` }} />
          <Svg><circle cx={540} cy={960} r={380} fill="none" stroke="#111" strokeWidth={10} /><circle cx={540} cy={960} r={330} fill="none" stroke="#111" strokeWidth={4} /><path d="M540 0V1920M0 960H1080" stroke="#111" strokeWidth={4} /></Svg>
          <Meio><div style={{ ...Inter, fontWeight: 800, fontSize: 420, color: '#111' }}>{num}</div></Meio>
        </>
      ) : f < 115 ? (
        <Tela bg="#111"><Meio>{(f < 80 ? ['SEU', 'VÍDEO'] : ['FEITO', 'POR IA']).map((t) => <div key={t} style={{ ...Anton, fontSize: 260, color: '#f3efe6', transform: `scale(${mola(f, f < 80 ? 45 : 80, 12)})` }}>{t}</div>)}</Meio></Tela>
      ) : <Tela bg="#111"><Fecho g={f - 115} c="#f3efe6" c2="#f3efe6" /></Tela>}
      <Grao f={f} o={0.35} />
    </Tela>
  );
};

const LuzVolumetrica: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="#04060a">
      <div style={{ position: 'absolute', inset: 0, background: `conic-gradient(from ${170 + Math.sin(f / 40) * 8}deg at 50% -10%, transparent 0deg, rgba(190,220,255,.18) 6deg, transparent 12deg, rgba(190,220,255,.12) 20deg, transparent 26deg, rgba(190,220,255,.2) 34deg, transparent 40deg)`, filter: 'blur(6px)' }} />
      {n(60).map((i) => <div key={i} style={{ position: 'absolute', left: 300 + r(i) * 480 + Math.sin(f / 30 + i) * 20, top: (r(i + 2) * 1700 + f * (0.4 + r(i) * 0.8)) % 1700, width: 4, height: 4, borderRadius: 4, background: '#e8f2ff', opacity: 0.2 + r(i + 5) * 0.6, filter: 'blur(1px)' }} />)}
      {f < 115 ? <Meio s={{ paddingTop: 300 }}>{fala(f).map((t, i) => <div key={t} style={{ ...Inter, fontWeight: 800, fontSize: 190, letterSpacing: '.12em', color: '#eef5ff', opacity: v(g, i * 8, i * 8 + 24), textShadow: '0 -30px 80px rgba(170,210,255,.6)' }}>{t}</div>)}</Meio> : <Fecho g={f - 115} c="#cfe2ff" c2="#eef5ff" s={{ paddingTop: 300 }} />}
      <Grao f={f} o={0.18} />
    </Tela>
  );
};

const Cinemascope: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="linear-gradient(180deg, #08323a 0%, #0e5a63 40%, #c76b2b 75%, #3a1c0c 100%)">
      <div style={{ position: 'absolute', left: -200, right: -200, top: 940, height: 26, background: 'linear-gradient(90deg, transparent, rgba(80,170,255,.0) 10%, rgba(120,200,255,.9) 50%, rgba(80,170,255,0) 90%, transparent)', transform: `translateX(${Math.sin(f / 20) * 200}px) scaleY(${1 + Math.sin(f / 6) * 0.2})`, filter: 'blur(3px)', mixBlendMode: 'screen' }} />
      {f < 115 ? <Meio>{fala(f).map((t) => <div key={t} style={{ ...Inter, fontWeight: 700, fontSize: 130, letterSpacing: `${v(g, 0, 50, 0.1, 0.45)}em`, color: '#fff3e6', opacity: v(g, 4, 18) }}>{t}</div>)}</Meio> : <Fecho g={f - 115} c="#ffcf9f" c2="#fff3e6" />}
      <Barras f={f} h={520} />
      <div style={{ position: 'absolute', left: 60, bottom: 540, ...Mono, fontSize: 26, color: '#fff', opacity: 0.6 }}>2.39 : 1</div>
      <Grao f={f} o={0.16} />
    </Tela>
  );
};

const Documentario: Cena = ({ f }) => {
  const g = local(f);
  return (
    <Tela bg="#222">
      <div style={{ position: 'absolute', inset: -120, transform: `scale(${1.05 + f * 0.0012}) translate(${-f * 0.3}px, ${-f * 0.15}px)`, background: 'radial-gradient(circle at 30% 30%, #c9a77c, transparent 40%), radial-gradient(circle at 70% 60%, #5a6b54, transparent 45%), linear-gradient(160deg, #8a7458, #2d3128)', filter: 'blur(2px) saturate(.8)' }} />
      {f < 115 ? (
        <div style={{ position: 'absolute', left: 80, bottom: 260, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ width: v(g, 0, 16, 0, 520), height: 12, background: '#ffcc00' }} />
          <div style={{ ...Inter, fontWeight: 800, fontSize: 120, color: '#fff', clipPath: `inset(0 ${100 - v(g, 6, 22, 0, 100)}% 0 0)` }}>{fala(f).join(' ')}</div>
          <div style={{ ...Mono, fontSize: 34, color: '#ddd', opacity: v(g, 18, 28) }}>{f < 55 ? 'Capítulo 1 · A história' : 'Capítulo 2 · O processo'}</div>
        </div>
      ) : <Fecho g={f - 115} c="#ffcc00" c2="#fff" />}
      <div style={{ position: 'absolute', right: 70, top: 80, ...Mono, fontSize: 30, color: '#fff', opacity: 0.8 }}>● REC 00:0{Math.floor(f / 30)}:{String(f % 30).padStart(2, '0')}</div>
      <Grao f={f} o={0.14} />
    </Tela>
  );
};

export default { 'trailer-epico': TrailerEpico, 'creditos-anos-60': CreditosAnos60, 'letreiro-neon': LetreiroNeon, 'pelicula-35mm': Pelicula, 'contagem-regressiva': ContagemRegressiva, 'luz-volumetrica': LuzVolumetrica, cinemascope: Cinemascope, documentario: Documentario } as Record<string, Cena>;
