import React from 'react';
import { Anton, Cena, De, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, W, mola, n, passo, r, sai, v, vaivem } from './lib';

const Cinetica: Cena = ({ f }) => (
  <Tela bg={f < 28 ? K : f < 55 ? L : f < 85 ? W : f < 115 ? K : L}>
    {([['SEU', 0, 28, L, 620], ['VÍDEO', 28, 55, K, 440], ['FEITO', 55, 85, K, 440], ['POR IA', 85, 115, L, 420]] as const).map(([t, a, b, c, s], i) => (
      <De key={t} f={f} a={a} b={b}>{(g) => (
        <Meio>
          {n(3).map((k) => <div key={k} style={{ ...Anton, fontSize: s, color: k === 1 ? c : 'transparent', WebkitTextStroke: k === 1 ? undefined : `5px ${c}`, transform: `translateX(${(k - 1) * (1 - mola(g, 0, 14)) * 500 + (i % 2 ? -1 : 1) * g * 1.6 * (k - 1)}px) scaleY(${0.3 + 0.7 * mola(g, k * 2, 10)}) skewX(${(1 - mola(g, 0)) * -24}deg)` }}>{t}</div>)}
        </Meio>)}</De>
    ))}
    <De f={f} a={115}>{(g) => <Fecho g={g} c={K} c2={K} />}</De>
  </Tela>
);

const Suico: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t];
  const l = v(g, 0, 22, 0, 1, vaivem);
  return (
    <Tela bg={W}>
      <Svg>{n(7).map((i) => <line key={i} x1={60 + i * 160} x2={60 + i * 160} y1={0} y2={v(f, i * 2, 24 + i * 2, 0, 1920)} stroke="#0002" strokeWidth={2} />)}
        <rect x={t === 1 ? 380 : 60} y={t === 0 ? 1100 : t === 1 ? 180 : 60} width={(t === 2 ? 960 : 640) * l} height={t === 2 ? 900 : 640} fill={L} />
        <circle cx={t === 1 ? 220 : 860} cy={t === 0 ? 420 : 1500} r={t === 2 ? 0 : 160 * mola(g, 6)} fill={K} /></Svg>
      {(t === 0 ? ['Seu', 'vídeo'] : t === 1 ? ['feito', 'por IA'] : ['Fuse', 'motion']).map((p, i) => (
        <div key={p + t} style={{ position: 'absolute', left: 60, top: (t === 2 ? 1060 : 720) + i * 250, overflow: 'hidden', paddingBottom: 60, paddingRight: 30 }}>
          <div style={{ ...Inter, fontWeight: 900, fontSize: 290, letterSpacing: '-0.06em', color: K, transform: `translateY(${v(g, 4 + i * 4, 24 + i * 4, 110, 0)}%)` }}>{p}</div></div>))}
      {t === 2 && <div style={{ position: 'absolute', left: 220, top: 260 }}><Marca w={640} c={K} s={{ clipPath: `inset(-5% ${v(g, 6, 28, 100, -5)}% -5% -5%)` }} /></div>}
      <div style={{ position: 'absolute', left: 60, top: 1780, ...Inter, fontWeight: 600, letterSpacing: 0, fontSize: 36, color: K }}>{t === 2 ? 'fusemotion.com.br' : `0${t + 1} / 03`}</div>
    </Tela>
  );
};

const Brutalista: Cena = ({ f }) => {
  const q = passo(f, 3), t = f < 55 ? 0 : f < 115 ? 1 : 2;
  return (
    <Tela bg={t === 1 ? L : W}>
      <div style={{ position: 'absolute', inset: 30, border: `14px solid ${K}` }} />
      {t < 2 && n(5).map((i) => <div key={i} style={{ position: 'absolute', left: 60 + (q > i * 5 + t * 55 ? 0 : 1200), top: 90 + i * 345, width: 960, height: 310, background: (i + t) % 2 ? K : t ? W : L, border: `10px solid ${K}`, boxShadow: `18px 18px 0 ${K}`, display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ ...Anton, fontSize: 260, color: (i + t) % 2 ? L : K, transform: `translateX(${-((q * (i % 2 ? 9 : -9)) % 700) - (i % 2 ? 0 : 700)}px)` }}>{(t ? 'FEITO POR IA ' : 'SEU VÍDEO ').repeat(5)}</div></div>)}
      <De f={f} a={115}>{(g) => <><div style={{ position: 'absolute', left: 90, top: 260, width: 900, height: 820, background: L, border: `14px solid ${K}`, boxShadow: `${passo(g, 3) < 6 ? 0 : 34}px ${passo(g, 3) < 6 ? 0 : 34}px 0 ${K}`, display: 'grid', placeItems: 'center' }}><Marca w={620} c={K} /></div>
        <div style={{ ...Anton, position: 'absolute', left: 84, top: 1270, fontSize: 200, color: K, opacity: g > 9 ? 1 : 0 }}>Fusemotion</div>
        <div style={{ position: 'absolute', left: 90, top: 1560, width: 900, padding: '34px 0', background: K, textAlign: 'center', opacity: g > 15 ? 1 : 0 }}><Site t={66} c={L} /></div></>}</De>
    </Tela>
  );
};

const Mascara: Cena = ({ f }) => {
  const fundo = `conic-gradient(from ${f * 4}deg at ${50 + Math.sin(f / 20) * 30}% ${50 + Math.cos(f / 24) * 25}%, ${L}, #00E5A0, #2B5BFF, #A23BFF, #FF5A1F, ${L})`;
  const z = (g: number, d: number) => (g > d - 14 ? 1 + Math.pow(v(g, d - 14, d, 0, 1, (x) => x), 3) * 26 : 1.25 - 0.25 * mola(g, 0, 16));
  return (
    <Tela bg={K}>
      {([['SEU', 'VÍDEO', 0, 55], ['FEITO', 'POR IA', 55, 115]] as const).map(([a, b, i, j]) => <De key={a} f={f} a={i} b={j}>{(g) => <Meio s={{ background: fundo, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', transform: `scale(${z(g, j - i)})` }}>
        <div style={{ ...Anton, fontSize: 520 }}>{a}</div><div style={{ ...Anton, fontSize: b === 'VÍDEO' ? 450 : 400 }}>{b}</div></Meio>}</De>)}
      <De f={f} a={115}>{(g) => <><Tela bg={fundo} /><Meio s={{ background: K, clipPath: `circle(${v(g, 0, 26, 0, 120)}% at 50% 50%)` }} /><Meio s={{ background: fundo, WebkitMaskImage: `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 36'><path d='${FAIXA1}${FAIXA2}'/></svg>`)}")`, WebkitMaskRepeat: 'no-repeat', WebkitMaskPosition: '50% 36%', WebkitMaskSize: `${60 * mola(g, 6)}%` }} />
        <Meio s={{ paddingTop: 560, gap: 40 }}><Nome t={170} s={{ opacity: v(g, 14, 26) }} /><Site s={{ opacity: v(g, 22, 34) }} /></Meio></>}</De>
    </Tela>
  );
};

const Eco: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], p = ['SEU VÍDEO', 'FEITO POR IA', 'FUSEMOTION'][t];
  return (
    <Tela bg={t === 1 ? L : K}>
      <Meio>{n(11).map((i) => { const d = i - 5, a = v(g, Math.abs(d) * 2, 20 + Math.abs(d) * 2); const c = t === 1 ? K : L;
        return <div key={i} style={{ ...Anton, fontSize: [250, 208, 222][t], lineHeight: 0.86, height: 168 * a, color: d === 0 ? c : 'transparent', WebkitTextStroke: d === 0 ? undefined : `3px ${c}`, opacity: 1 - Math.abs(d) * 0.13, transform: `translateX(${Math.sin(f / 9 + i * 0.6) * 46}px) scaleY(${0.35 + 0.65 * a})` }}>{p}</div>; })}</Meio>
      {t === 2 && <Meio s={{ justifyContent: 'flex-end', paddingBottom: 110 }}><Site s={{ background: K, padding: '10px 24px', opacity: v(g, 16, 28) }} /></Meio>}
    </Tela>
  );
};

const Variavel: Cena = ({ f }) => {
  const linha = (p: string, g: number, t: number, o: number) => <div style={{ display: 'flex' }}>{[...p].map((c, i) => { const x = (Math.sin(g / 7 - i * 0.75 - o) + 1) / 2;
    return <span key={i} style={{ ...Inter, fontSize: t, fontVariationSettings: `'wght' ${100 + x * 800}`, fontWeight: 100 + x * 800, letterSpacing: '-0.03em', transform: `translateY(${(1 - mola(g, i * 2 + o)) * 300}px) scaleY(${1 + x * 0.55})`, opacity: v(g, i * 2 + o, i * 2 + 8 + o), transformOrigin: 'bottom', whiteSpace: 'pre', color: x > 0.8 ? L : W }}>{c}</span>; })}</div>;
  return (
    <Tela bg="#101114">
      <De f={f} a={0} b={55}>{(g) => <Meio s={{ gap: 150 }}>{linha('seu', g, 400, 0)}{linha('vídeo', g, 340, 3)}</Meio>}</De>
      <De f={f} a={55} b={115}>{(g) => <Meio s={{ gap: 150 }}>{linha('feito', g, 360, 0)}{linha('por IA', g, 310, 3)}</Meio>}</De>
      <De f={f} a={115}>{(g) => <Meio s={{ gap: 90 }}><Marca w={300} s={{ transform: `scale(${mola(g)})` }} />{linha('Fusemotion', g, 178, 4)}<Site s={{ opacity: v(g, 24, 36) }} /></Meio>}</De>
    </Tela>
  );
};

const Faixas: Cena = ({ f }) => (
  <Tela bg={L}>
    <div style={{ position: 'absolute', inset: -500, transform: `rotate(-14deg) scale(${f > 115 ? v(f, 115, 135, 1, 1.5) : 1})` }}>
      {n(14).map((i) => <div key={i} style={{ height: 205, background: [K, L, W, K, L, '#8FBF00'][i % 6], display: 'flex', alignItems: 'center', transform: `translateX(${(i % 2 ? -1 : 1) * (f * (9 + (i % 3) * 5)) - 900 + (i % 2 ? 1500 : -700)}px)` }}>
        <div style={{ ...Anton, fontSize: 170, color: [L, K, K, W, K, K][i % 6] }}>{((f < 70 ? ['SEU VÍDEO', 'MOTION'] : ['FEITO POR IA', 'SEM EDITOR'])[i % 2] + ' ✦ ').repeat(12)}</div></div>)}
    </div>
    <De f={f} a={115}>{(g) => <Tela bg={K} s={{ clipPath: `polygon(0 ${50 - v(g, 0, 18, 0, 34)}%, 100% ${50 - v(g, 0, 18, 0, 46)}%, 100% ${50 + v(g, 0, 18, 0, 34)}%, 0 ${50 + v(g, 0, 18, 0, 46)}%)` }}><Fecho g={g - 5} /></Tela>}</De>
  </Tela>
);

const ALF = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÍ.';
const Aeroporto: Cena = ({ f }) => {
  const quadros = [['', '  SEU', '  VÍDEO', '', '', '', ''], ['', ' FEITO', ' POR IA', '', '', '', ''], ['', 'FUSE', 'MOTION', '', 'FUSEMO', 'TION.C', 'OM.BR']];
  const alvo = f < 55 ? 0 : f < 115 ? 1 : 2, ini = [0, 55, 115][alvo];
  const L2 = alvo === 2 ? ['', ' FUSE', ' MOTION', '', 'ABRA O', 'SITE', ''] : quadros[alvo];
  return (
    <Tela bg="#0C0D0F">
      <Meio s={{ gap: 18 }}>{n(7).map((j) => <div key={j} style={{ display: 'flex', gap: 10 }}>{n(8).map((i) => {
        const letra = (L2[j] ?? '')[i] ?? ' ', fim = ini + 6 + i * 2 + j * 3, gira = f < fim && (letra !== ' ' || r(i * 9 + j) > 0.6);
        const c = gira ? ALF[Math.floor(r(passo(f, 2) * 31 + i * 7 + j * 3) * ALF.length)] : letra;
        return <div key={i} style={{ width: 118, height: 190, borderRadius: 14, background: 'linear-gradient(#26292f 0 49%, #08090a 49% 51%, #1d2025 51%)', boxShadow: '0 6px 14px #000a', display: 'grid', placeItems: 'center', ...Anton, fontSize: 136, color: j > 3 ? W : L }}><span style={{ transform: gira ? `scaleY(${0.5 + (f % 2) * 0.4})` : undefined }}>{c}</span></div>; })}</div>)}</Meio>
      <De f={f} a={130}>{(g) => <Meio s={{ justifyContent: 'flex-end', paddingBottom: 110 }}><Site t={58} c={L} s={{ opacity: v(g, 0, 12) }} /></Meio>}</De>
    </Tela>
  );
};

const Circular: Cena = ({ f }) => {
  const t = f < 55 ? 0 : f < 115 ? 1 : 2, g = f - [0, 55, 115][t], p = ['SEU VÍDEO • ', 'FEITO POR IA • ', 'FUSEMOTION • '][t], c = t === 1 ? K : L;
  return (
    <Tela bg={t === 1 ? L : '#14161A'}>
      <Svg>{n(6).map((i) => { const R = 170 + i * 135, e = mola(g, i * 2, 14), q = Math.round((2 * Math.PI * R) / (p.length * 62)); return (
        <g key={i} transform={`translate(540 960) rotate(${(i % 2 ? -1 : 1) * (f * 1.3 + i * 30 + (1 - e) * 160)}) scale(${e})`}>
          <path id={`c${i}`} d={`M${-R} 0a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0`} fill="none" />
          <text fill={i % 2 ? (t === 1 ? '#3b4a00' : W) : c} fontFamily="Anton" fontSize={108} textLength={2 * Math.PI * R * 0.98}><textPath href={`#c${i}`}>{p.repeat(Math.max(1, q))}</textPath></text></g>); })}
        <circle cx={540} cy={960} r={120 * mola(g)} fill={t === 2 ? L : c} /></Svg>
      {t < 2 && <Meio><Marca w={120} c={t === 1 ? L : K} /></Meio>}
      {t === 2 && <Meio><Marca w={130} c={K} /></Meio>}
      {t === 2 && <Meio s={{ justifyContent: 'flex-end', paddingBottom: 90 }}><Site t={52} c={K} s={{ background: L, padding: '14px 30px', borderRadius: 60, opacity: v(g, 14, 24) }} /></Meio>}
    </Tela>
  );
};

const COD = [['const ', 'video', ' = ', 'criar', '({'], ['  texto: ', '"Seu vídeo"', ','], ['  feitoPor: ', '"IA"', ','], ['  estilo: ', '"motion"', ','], ['});', '', ''], ['', '', ''], ['await ', 'video', '.renderizar();']];
const Codigo: Cena = ({ f }) => {
  let resta = Math.floor(v(f, 4, 92, 0, 140, (x) => x));
  return (
    <Tela bg="#0B0D10"><div style={{ position: 'absolute', inset: 0, transform: `perspective(1800px) rotateY(${v(f, 0, 115, 14, 4)}deg) scale(${v(f, 0, 115, 1.12, 1)})`, opacity: v(f, 112, 120, 1, 0) }}>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 420, borderRadius: 34, background: '#14171C', border: '2px solid #2a2f37', padding: '40px 46px 60px', boxShadow: `0 60px 160px #000, 0 0 160px ${L}18` }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 50 }}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <i key={c} style={{ width: 28, height: 28, borderRadius: 20, background: c }} />)}</div>
        {COD.map((l, i) => <div key={i} style={{ ...Mono, fontSize: 48, height: 84, whiteSpace: 'pre' }}><span style={{ color: '#4b525c', fontSize: 34 }}>{i + 1}  </span>{l.map((p, j) => { const s = p.slice(0, Math.max(0, resta)); resta -= p.length; return <span key={j} style={{ color: p.startsWith('"') ? L : j === 1 ? '#7CC7FF' : j === 3 ? '#FFB86B' : '#E6E8EB' }}>{s}</span>; })}{resta <= 0 && resta > -14 && f % 16 < 9 ? <span style={{ color: L }}>▌</span> : null}</div>)}
        <div style={{ height: 22, borderRadius: 20, background: '#222831', marginTop: 46 }}><div style={{ height: '100%', width: `${v(f, 90, 113, 0, 100, vaivem)}%`, borderRadius: 20, background: L }} /></div>
      </div></div>
      <De f={f} a={115}>{(g) => <Tela bg={L} s={{ clipPath: `inset(${v(g, 0, 16, 49, 0)}% ${v(g, 0, 10, 10, 0)}%)` }}><Fecho g={g - 4} c={K} c2={K} /></Tela>}</De>
    </Tela>
  );
};

const Viral: Cena = ({ f }) => {
  const P: [string, number, string, number][] = [['SEU', 0, '#fff', 0], ['VÍDEO', 14, L, -5], ['PRONTO!', 32, '#FFE14D', 4], ['FEITO', 55, '#fff', -3], ['POR', 70, '#fff', 3], ['IA', 82, L, -6], ['SEM EDITOR', 97, '#FF7AB8', 3]];
  const i = P.filter((p) => f >= p[1]).length - 1, [t, a, c, rot] = P[i], g = f - a;
  const letra = (s: number): React.CSSProperties => ({ ...Inter, fontWeight: 900, fontStyle: 'italic', fontSize: s, color: c, WebkitTextStroke: '34px #111', paintOrder: 'stroke fill', filter: 'drop-shadow(0 16px 0 #111)' });
  return (
    <Tela bg={`radial-gradient(circle at 50% 45%, ${['#5B37FF', '#2A0FA8'].join(',')})`}>
      <Svg>{n(24).map((k) => <path key={k} d="M540 900L440 -900H640Z" fill="#fff" opacity={0.09} transform={`rotate(${k * 15 + f * 0.8} 540 900)`} />)}</Svg>
      {f < 115 ? <Meio><div style={{ ...letra(t.length > 8 ? 168 : t.length > 5 ? 215 : t.length > 3 ? 300 : 430), transform: `scale(${0.4 + 0.6 * mola(g, 0, 8, 220)}) rotate(${rot}deg)` }}>{t}</div>
        {n(8).map((k) => <div key={k} style={{ position: 'absolute', left: 540, top: 960, width: 26, height: 90, borderRadius: 20, background: c, transform: `rotate(${k * 45 + i * 20}deg) translateY(${-v(g, 0, 12, 280, 620)}px)`, opacity: v(g, 4, 13, 1, 0) }} />)}</Meio>
        : <><Tela bg={L} s={{ clipPath: `circle(${v(f, 115, 130, 0, 130)}% at 50% 45%)` }} /><Meio s={{ gap: 60 }}><Marca w={420} c="#111" s={{ transform: `scale(${mola(f, 118, 8)}) rotate(-6deg)` }} /><div style={{ ...letra(176), color: '#fff', transform: `scale(${mola(f, 124, 8, 200)}) rotate(-3deg)` }}>Fusemotion</div><Site t={54} c="#fff" s={{ background: '#111', padding: '20px 34px', borderRadius: 24, transform: `scale(${mola(f, 132, 9)})` }} /></Meio></>}
    </Tela>
  );
};

const Letra: Cena = ({ f }) => {
  const V: [string, number][] = [['Seu vídeo', 4], ['ganha vida', 34], ['no ritmo', 62], ['da sua voz', 88]];
  const at = V.filter((x) => f >= x[1]).length - 1;
  return (
    <Tela bg={`radial-gradient(circle at ${40 + Math.sin(f / 30) * 20}% 20%, #3c5200, transparent 60%), radial-gradient(circle at 70% ${80 + Math.cos(f / 22) * 10}%, #0c4b45, transparent 55%), ${K}`}>
      <div style={{ position: 'absolute', left: 80, top: 640, transform: `translateY(${-V.reduce((s, x, i) => s + (i ? v(f, x[1] - 6, x[1] + 12) : 0), 0) * 230}px)`, opacity: v(f, 110, 118, 1, 0) }}>
        {V.map(([t, a], i) => <div key={t} style={{ height: 230, ...Inter, fontSize: 178, position: 'relative', color: '#ffffff40', filter: `blur(${Math.abs(i - at) * 3}px)`, transform: `scale(${i === at ? 1 : 0.9})`, transformOrigin: 'left' }}>{t}<div style={{ position: 'absolute', inset: '0 0 0 0', color: W, clipPath: `inset(-20% ${v(f, a, a + 24, 100, 0, (x) => x)}% -30% 0)`, textShadow: `0 0 60px ${L}88` }}>{t}</div></div>)}</div>
      <div style={{ position: 'absolute', left: 80, right: 80, bottom: 200, height: 160, display: 'flex', alignItems: 'center', gap: 13, opacity: v(f, 108, 116, 1, 0) }}>{n(38).map((i) => <i key={i} style={{ flex: 1, borderRadius: 9, height: 14 + Math.abs(Math.sin(f / 3 + i * 0.9) * Math.cos(f / 7 + i * 0.3)) * 130, background: i / 38 < f / 115 ? L : '#ffffff30' }} />)}</div>
      <De f={f} a={115}>{(g) => <Fecho g={g} />}</De>
    </Tela>
  );
};

const Cinema: Cena = ({ f }) => (
  <Tela bg="#050505">
    <Tela bg={`radial-gradient(50% 30% at ${v(f, 0, 180, 20, 80, (x) => x)}% 50%, #31400a, transparent 75%)`} />
    {([['SEU VÍDEO', 0, 55], ['FEITO POR IA', 55, 115]] as const).map(([t, a, b]) => <De key={t} f={f} a={a} b={b}>{(g) => <Meio><div style={{ ...Inter, fontWeight: 300, fontSize: 92, color: W, letterSpacing: `${v(g, 0, 60, 0.18, 0.4, (x) => x)}em`, marginRight: '-.3em', opacity: v(g, 0, 18) * v(g, b - a - 12, b - a - 1, 1, 0), filter: `blur(${v(g, 0, 18, 16, 0)}px)` }}>{t}</div></Meio>}</De>)}
    <De f={f} a={115}>{(g) => <Meio s={{ gap: 70 }}><div style={{ position: 'relative' }}><Marca w={360} c="#1b1d20" /><Marca w={360} s={{ position: 'absolute', left: 0, WebkitMaskImage: `linear-gradient(105deg, #000 ${v(g, 0, 40, -20, 120, (x) => x)}%, transparent ${v(g, 0, 40, 0, 140, (x) => x)}%)`, filter: `drop-shadow(0 0 50px ${L}66)` }} /></div>
      <div style={{ ...Inter, fontWeight: 300, fontSize: 88, color: W, letterSpacing: `${v(g, 8, 65, 0.22, 0.34)}em`, marginRight: '-.3em', opacity: v(g, 10, 32) }}>FUSEMOTION</div><Site t={44} c="#a5a9b0" s={{ opacity: v(g, 26, 44) }} /></Meio>}</De>
    <div style={{ position: 'absolute', left: -200, right: -200, top: 957, height: 5, background: `radial-gradient(closest-side, ${W}, transparent)`, opacity: Math.max(v(f, 50, 55) * v(f, 55, 68, 1, 0), v(f, 110, 115) * v(f, 115, 130, 1, 0)), boxShadow: `0 0 90px 24px ${L}` }} />
    {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, height: 190, [i ? 'bottom' : 'top']: 0, background: '#000' }} />)}<Grao f={f} o={0.22} />
  </Tela>
);

const Cartaz: Cena = ({ f }) => {
  const e = v(f, 56, 78, 0, 1, vaivem), z = v(f, 115, 136, 0, 1, vaivem);
  return (
    <Tela bg="#D9DAD2"><Meio s={{ perspective: 2400 }}>
      <div style={{ position: 'relative', width: 820, height: 1230, background: L, boxShadow: '0 70px 120px #0005', transform: `rotateY(${v(f, 0, 40, -38, -8) + e * 14}deg) rotateZ(${-3 + e * 5}deg) scale(${0.95 + z * 1.6})`, transformStyle: 'preserve-3d' }}>
        {n(5).map((i) => <div key={i} style={{ position: 'absolute', left: 50 + i * 12, top: 70 + i * 178, ...Anton, fontSize: 190, color: i === 2 ? W : K, transform: `translateX(${(i % 2 ? 1 : -1) * e * 520}px) translateZ(${e * (80 + i * 70)}px) rotate(${e * (i % 2 ? 9 : -9)}deg)`, textShadow: e > 0.1 ? '0 30px 30px #0003' : undefined }}>{['SEU', 'VÍDEO', 'FEITO', 'POR IA', 'MOTION'][i]}</div>)}
        <div style={{ position: 'absolute', right: 50, bottom: 70, transform: `translateZ(${e * 260}px) scale(${1 + e * 1.4}) rotate(${e * 20}deg)`, transformOrigin: 'bottom right' }}><Marca w={210} c={K} /></div></div></Meio>
      <De f={f} a={118}>{(g) => <Tela bg={L} s={{ opacity: v(g, 0, 10) }}><Fecho g={g - 2} c={K} c2={K} /></Tela>}</De><Grao f={passo(f, 3)} o={0.2} modo="multiply" />
    </Tela>
  );
};

export default { 'tipografia-cinetica': Cinetica, suico: Suico, brutalista: Brutalista, 'texto-mascara': Mascara, 'texto-eco': Eco, 'fonte-variavel': Variavel, 'faixas-correndo': Faixas, 'painel-aeroporto': Aeroporto, 'texto-circular': Circular, codigo: Codigo, 'legenda-viral': Viral, 'letra-de-musica': Letra, 'titulo-de-cinema': Cinema, 'cartaz-vivo': Cartaz } as Record<string, Cena>;
void sai;
