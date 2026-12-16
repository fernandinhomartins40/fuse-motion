import React from 'react';
import { Anton, Cena, De, FAIXA1, FAIXA2, Fecho, Grao, Inter, K, L, Marca, Meio, Mono, Nome, Site, Svg, Tela, Tremor, W, mola, n, passo, r, v, vaivem } from './lib';

const reto = (x: number) => x;
/** Personagem da série ilustrada: uma câmera com pernas. */
const Mascote: React.FC<{ f: number; corpo?: string; traco?: string; tela?: string; lw?: number }> = ({ f, corpo = L, traco = K, tela = K, lw = 14 }) => {
  const b = Math.abs(Math.sin(f / 5)) * 40, p = Math.sin(f / 5) * 26;
  return <g transform={`translate(0 ${-b})`} stroke={traco} strokeWidth={lw} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M-80 170Q${-90 - p} 230 ${-90 - p * 1.4} ${290 + b}h-40`} fill="none" /><path d={`M80 170Q${90 - p} 230 ${90 - p * 1.4} ${290 + b}h40`} fill="none" />
    <path d={`M-200 20Q-290 ${20 - p * 3} -300 ${-70 - p * 3}M200 20Q290 ${20 + p * 3} 300 ${-70 + p * 3}`} fill="none" />
    <rect x={-200} y={-170} width={400} height={340} rx={80} fill={corpo} /><path d="M-60 -170l-30 -70M60 -170l30 -70" /><circle cx={-92} cy={-246} r={20} fill={corpo} /><circle cx={92} cy={-246} r={20} fill={corpo} />
    <rect x={-150} y={-120} width={300} height={220} rx={50} fill={tela} /><g stroke="none" fill={corpo}><ellipse cx={-60} cy={-30} rx={22} ry={f % 50 > 45 ? 4 : 32} /><ellipse cx={60} cy={-30} rx={22} ry={f % 50 > 45 ? 4 : 32} /></g><path d="M-46 38Q0 76 46 38" fill="none" stroke={corpo} /></g>;
};

const Flat: Cena = ({ f }) => (
  <Tela bg={f < 55 ? '#FFE9D6' : f < 115 ? '#CFF4FF' : L}>
    <Svg>{f < 115 && <><circle cx={820} cy={420} r={150 * mola(f, 2)} fill="#FF8A5B" /><path d={`M0 ${1250 + (1 - mola(f, 0)) * 700}Q300 1100 620 1240T1080 1180V1920H0Z`} fill="#24C08A" /><path d={`M0 ${1440 + (1 - mola(f, 5)) * 600}Q380 1330 1080 1460V1920H0Z`} fill="#0E8F74" />
      {n(3).map((i) => <g key={i} transform={`translate(${((i * 430 + f * 3) % 1500) - 200} ${250 + i * 120})`} fill="#fff"><circle r={46} /><circle cx={62} cy={-22} r={62} /><circle cx={134} r={46} /><rect y={0} width={134} height={46} /></g>)}
      {n(4).map((i) => <g key={i} transform={`translate(${130 + i * 270} 1450) scale(${mola(f, 12 + i * 4)})`}><rect x={-12} y={-90} width={24} height={110} fill="#6A3E2B" /><path d="M0 -330L90 -80H-90Z" fill={i % 2 ? '#1AAB7C' : '#13765f'} /></g>)}
      <g transform={`translate(${v(f, 0, 40, -300, 540)} 1300)`}><Mascote f={f} lw={16} traco="#272343" tela="#272343" /></g></>}</Svg>
    {f < 115 && <div style={{ position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', ...Inter, fontWeight: 900, fontSize: f < 55 ? 210 : 172, color: '#272343', transform: `scale(${mola(f, f < 55 ? 4 : 56)})` }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div>}
    <De f={f} a={115}>{(g) => <><Svg>{n(10).map((i) => <circle key={i} cx={540 + Math.cos(i * 0.63) * v(g, 0, 20, 100, 640)} cy={860 + Math.sin(i * 0.63) * v(g, 0, 20, 100, 800)} r={70 * mola(g, i)} fill={['#FF8A5B', '#24C08A', '#fff', '#272343'][i % 4]} />)}</Svg><Fecho g={g} c="#272343" c2="#272343" /></>}</De>
  </Tela>
);

const LinhaUnica: Cena = ({ f }) => {
  const D = 'M-40 1180C180 1180 200 760 420 760S560 1160 400 1160 280 900 540 880 860 1100 760 1180 560 1080 700 900 900 620 760 520 520 620 620 760 900 820 1120 700';
  const c = (a: number, b: number) => ({ pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: v(f, a, b, 1.01, 0, vaivem) });
  return (
    <Tela bg="#FAF8F2"><Svg s={{ fill: 'none', stroke: K, strokeWidth: 10, strokeLinecap: 'round', strokeLinejoin: 'round' }}>
      <g opacity={v(f, 56, 66, 1, 0)}><path d={D} {...c(-6, 46)} /></g>
      {f >= 55 && f < 122 && <g opacity={v(f, 110, 120, 1, 0)}><path d="M-40 1500H330V570Q330 490 410 490H670Q750 490 750 570V1500Q750 1500 1120 1500" {...c(55, 88)} /><path d="M330 630H750M330 1340H750" {...c(78, 94)} /><path d="M480 830L640 940 480 1050Z" fill={L} fillOpacity={v(f, 92, 102)} {...c(82, 100)} /></g>}
      {f >= 115 && <g transform="translate(190 500) scale(14)" strokeWidth={0.7}><path d={FAIXA1} fill={L} fillOpacity={v(f, 140, 152)} {...c(115, 140)} /><path d={FAIXA2} fill={L} fillOpacity={v(f, 144, 156)} {...c(120, 145)} /></g>}</Svg>
      <div style={{ position: 'absolute', left: 80, top: 200, ...Inter, fontWeight: 300, fontSize: 190, color: K, clipPath: `inset(-20% ${v(f, f < 55 ? 2 : 60, f < 55 ? 28 : 82, 100, 0)}% -20% 0)`, opacity: f < 115 ? 1 : 0 }}>{f < 55 ? 'seu vídeo' : 'feito por IA'}</div>
      <De f={f} a={130}>{(g) => <Meio s={{ paddingTop: 620, gap: 40 }}><Nome t={150} c={K} s={{ opacity: v(g, 6, 18) }} /><Site c={K} s={{ opacity: v(g, 14, 26) }} /></Meio>}</De></Tela>
  );
};

const QuadroAQuadro: Cena = ({ f }) => {
  const q = passo(f, 4), cores = ['#FF4D2E', '#2E5BFF', L, '#FFC400'];
  return (
    <Tela bg="#F7F0E0"><Tremor id="boil" f={f} q={4} força={26} freq={0.012} /><div style={{ position: 'absolute', inset: 0, filter: 'url(#boil)' }}>
      {f < 115 ? <><Svg>{n(7).map((i) => <path key={i} d={`M${540 + Math.cos(i * 0.9 + q / 20) * 400} ${1100 + Math.sin(i * 0.9 + q / 20) * 400}L${540 + Math.cos(i * 0.9 + q / 20) * 530} ${1100 + Math.sin(i * 0.9 + q / 20) * 530}`} stroke={cores[i % 4]} strokeWidth={34} strokeLinecap="round" />)}<g transform={`translate(540 1100) rotate(${Math.sin(q / 7) * 8}) scale(${1.2 * mola(q, -2)})`}><Mascote f={q} corpo={cores[f < 55 ? 2 : 3]} lw={18} /></g></Svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', ...Anton, fontSize: 250, color: K, transform: `rotate(${(q / 4) % 2 ? -2 : 2}deg)` }}>{f < 55 ? 'SEU VÍDEO' : 'POR IA!'}</div></>
        : <><Svg><circle cx={540} cy={800} r={530 * mola(passo(f, 3), 115)} fill={L} /></Svg><Fecho g={passo(f - 115, 3)} c={K} c2={K} w={300} s={{ paddingBottom: 320 }} /></>}</div><Grao f={q} o={0.25} modo="multiply" /></Tela>
  );
};

const rasgo = (s: number, q = 18) => `polygon(${[...n(q).map((i) => `${(i / q) * 100}% ${r(s + i, 0, 5)}%`), ...n(q).map((i) => `${r(s + i + 50, 95, 100)}% ${(i / q) * 100}%`), ...n(q).map((i) => `${100 - (i / q) * 100}% ${r(s + i + 100, 95, 100)}%`), ...n(q).map((i) => `${r(s + i + 150, 0, 4)}% ${100 - (i / q) * 100}%`)].join(',')})`;
type PapelP = { id: number; q: number; a: number; x: number; y: number; w: number; h: number; c: string; rot: number; b?: number; children?: React.ReactNode };
const Papel: React.FC<PapelP> = ({ id, q, a, x, y, w, h, c, rot, b = 999, children }) => {
  if (q < a || q >= b) return null;
  const e = v(q, a, a + 9), jt = (Math.floor(q / 6) % 2 ? 1 : -1) * 0.8;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, filter: 'drop-shadow(0 16px 12px #0005)', transform: `translateY(${(1 - e) * (id % 2 ? -1400 : 1400)}px) rotate(${rot + jt + (1 - e) * 40}deg)` }}><div style={{ position: 'absolute', inset: 0, background: c, clipPath: rasgo(id * 300), display: 'grid', placeItems: 'center', overflow: 'hidden' }}>{children}</div></div>;
};
const Colagem: Cena = ({ f }) => {
  const q = passo(f, 3), jornal = 'repeating-linear-gradient(0deg, #b7b2a5 0 6px, #efeadd 6px 22px)', meio = 'radial-gradient(#222 34%, transparent 36%) 0 0/22px 22px, #cfcabd', A = (t: string, s: number, c = K) => <span style={{ ...Anton, fontSize: s, color: c }}>{t}</span>;
  return (
    <Tela bg="#E9E2D0">
      <Papel id={1} q={q} a={-9} x={-60} y={120} w={760} h={900} c={jornal} rot={-7} b={115} /><Papel id={2} q={q} a={0} x={420} y={700} w={720} h={860} c={meio} rot={6} b={115} />
      <Papel id={3} q={q} a={0} x={90} y={300} w={640} h={420} c={L} rot={-5} b={57}>{A('SEU', 340)}</Papel><Papel id={4} q={q} a={9} x={280} y={760} w={740} h={420} c={K} rot={4} b={57}>{A('VÍDEO', 300, W)}</Papel><Papel id={5} q={q} a={18} x={120} y={1260} w={330} h={330} c="#FF5A1F" rot={-14} b={57}><Marca w={230} c={W} /></Papel>
      <Papel id={6} q={q} a={57} x={60} y={340} w={820} h={400} c="#FF5A1F" rot={5} b={115}>{A('FEITO', 310, W)}</Papel><Papel id={7} q={q} a={66} x={200} y={800} w={800} h={420} c={L} rot={-6} b={115}>{A('POR IA', 310)}</Papel><Papel id={8} q={q} a={78} x={620} y={1290} w={330} h={400} c={K} rot={9} b={115}><svg width={180} viewBox="0 0 24 24"><path d="M6 3l15 9L6 21z" fill={L} /></svg></Papel>
      <Papel id={9} q={q} a={114} x={-80} y={260} w={1240} h={1400} c={L} rot={-3} /><Papel id={10} q={q} a={120} x={240} y={430} w={600} h={560} c={K} rot={5}><Marca w={400} /></Papel><Papel id={11} q={q} a={126} x={40} y={1080} w={1000} h={250} c={W} rot={-3}><Nome t={160} c={K} /></Papel><Papel id={12} q={q} a={132} x={190} y={1390} w={700} h={130} c="#FF5A1F" rot={2}><Site t={54} /></Papel><Grao f={q} o={0.3} modo="multiply" /></Tela>
  );
};

const Quadro: Cena = ({ f }) => {
  const c = (a: number, b: number) => ({ pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: v(f, a, b, 1.01, 0, reto) });
  const o = v(f, 108, 116, 1, 0), T = (t: string, a: number, b: number, y: number, s: number, cor = '#1b2a6b') => <div style={{ position: 'absolute', left: 80, top: y, ...Inter, fontWeight: 500, fontStyle: 'italic', fontSize: s, color: cor, clipPath: `inset(-20% ${v(f, a, b, 104, -5, reto)}% -30% -5%)`, opacity: f < 115 ? o : 1 }}>{t}</div>;
  return (
    <Tela bg="linear-gradient(160deg,#fff,#e6eaee)"><Tremor id="qb" f={0} força={7} freq={0.03} /><div style={{ position: 'absolute', inset: 0, filter: 'url(#qb)' }}>
      {f < 116 && T('1. seu vídeo', -4, 12, 180, 165)}{f < 116 && T('2. feito por IA', 54, 70, 1010, 144, '#c22b2b')}
      <Svg s={{ fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 14, opacity: f < 115 ? o : 1 }}>{f < 116 ? <><g stroke="#1b2a6b"><rect x={120} y={430} width={300} height={420} rx={30} {...c(10, 26)} /><path d="M230 570L330 640 230 710Z" {...c(24, 32)} /><path d="M480 640H730M680 590L735 640 680 690" {...c(30, 40)} /><circle cx={860} cy={640} r={110} {...c(38, 48)} /><path d="M810 640l40 45 70-95" stroke="#2f9e44" {...c(46, 54)} /></g><g stroke="#c22b2b"><path d="M180 1300h220v170H180ZM240 1470v60h100v-60M230 1370h10M340 1370h10M240 1425h100" {...c(70, 86)} /><path d="M470 1400q90-90 180 0t180 0" {...c(82, 94)} /><path d="M120 1640H940" stroke={L} strokeWidth={46} opacity={0.9} {...c(92, 104)} /></g></>
        : <g transform="translate(190 420) scale(14)" strokeWidth={0.9} stroke="#1b2a6b"><clipPath id="mq"><path d={FAIXA1 + FAIXA2} /></clipPath><g clipPath="url(#mq)">{n(12).map((i) => <path key={i} d={`M${-4 + i * 5} 36L${12 + i * 5} 0`} stroke="#9BD000" strokeWidth={3.4} {...c(130 + i * 2, 138 + i * 2)} />)}</g><path d={FAIXA1} {...c(116, 132)} /><path d={FAIXA2} {...c(124, 140)} /></g>}</Svg>
      {f >= 138 && T('Fusemotion', 138, 152, 1090, 178)}{f >= 150 && T('fusemotion.com.br', 150, 164, 1330, 100, '#c22b2b')}</div></Tela>
  );
};

const Hq: Cena = ({ f }) => {
  const q = passo(f, 2), Q = (a: number, clip: string, bg: string, x: React.ReactNode) => f >= a && <div style={{ position: 'absolute', inset: 0, transform: `scale(${1.25 - 0.25 * mola(q, a, 12, 200)})` }}><Tela bg={bg} s={{ clipPath: clip }}>{x}</Tela></div>;
  const pontos = (c: string, b: string) => `radial-gradient(${c} 30%, transparent 32%) 0 0/34px 34px, ${b}`;
  const bum = n(28).map((i) => { const R = i % 2 ? 380 : 530 + r(i) * 110, a = (i / 28) * Math.PI * 2; return `${Math.cos(a) * R},${Math.sin(a) * R * 0.85}`; }).join(' ');
  const T = (t: string, s: number, c = '#FFE200', rot = -6) => <div style={{ ...Anton, fontSize: s, color: c, WebkitTextStroke: `30px ${K}`, paintOrder: 'stroke fill', transform: `rotate(${rot}deg)`, letterSpacing: '.02em' }}>{t}</div>;
  return (
    <Tela bg={K}>{f < 115 ? <>
      {Q(-9, 'polygon(3% 2%,97% 2%,97% 41%,3% 49%)', pontos('#ff8e7a', '#FF4B3A'), <><Svg>{n(16).map((i) => <path key={i} d="M540 450L500 -900H580Z" fill="#fff5" transform={`rotate(${i * 22.5 + q} 540 450)`} />)}</Svg><Meio s={{ paddingBottom: 1020 }}>{T('SEU', 290)}{T('VÍDEO!', 290)}</Meio></>)}
      {Q(14, 'polygon(3% 50.5%,48% 47%,48% 98%,3% 98%)', pontos('#7fc4ff', '#1E88FF'), <Svg><g transform="translate(290 1430) scale(.76)"><Mascote f={q} lw={18} /></g></Svg>)}
      {Q(28, 'polygon(50% 46.6%,97% 43%,97% 98%,50% 98%)', pontos('#e2ff86', L), <Svg><g transform={`translate(780 1400) rotate(${q * 2})`}><polygon points={n(16).map((i) => { const R = i % 2 ? 120 : 240, a = i * 0.3927; return `${Math.cos(a) * R},${Math.sin(a) * R}`; }).join(' ')} fill="#fff" stroke={K} strokeWidth={14} /></g><path d="M730 1310L880 1400 730 1490Z" fill={K} /></Svg>)}
      {f >= 57 && <><Svg><g transform={`translate(540 960) scale(${mola(q, 57, 9, 200)})`}><polygon points={bum} fill="#fff" stroke={K} strokeWidth={26} /><polygon points={bum} fill="#FFE200" stroke={K} strokeWidth={10} transform="scale(.84)" /></g></Svg><Meio s={{ transform: `scale(${mola(q, 60, 8, 200)})` }}>{T('FEITO', 240, '#FF4B3A')}{T('POR IA!', 240, '#fff')}</Meio></>}</>
      : <><Tela bg={pontos('#d9ff6a', L)} /><Svg>{n(20).map((i) => <path key={i} d="M540 820L480 -900H600Z" fill="#fff9" transform={`rotate(${i * 18 + q} 540 820)`} />)}</Svg><Meio s={{ gap: 70 }}><Marca w={460} c={K} s={{ filter: 'drop-shadow(16px 16px 0 #fff)', transform: `scale(${mola(q, 115, 9)})` }} />{f > 121 && T('FUSEMOTION', 200, '#fff', -4)}<div style={{ background: '#fff', border: `10px solid ${K}`, padding: '20px 34px', transform: `scale(${mola(q, 130, 9)}) rotate(2deg)` }}><Site t={56} c={K} /></div></Meio></>}</Tela>
  );
};

const PapelCamadas: Cena = ({ f }) => {
  const c = ['#0B2B26', '#10463A', '#1C6B4C', '#4E9A3A', '#93C92B', L], abre = v(f, 112, 134, 0, 1, vaivem);
  return (
    <Tela bg={c[5]}>{f < 130 && <Meio><div style={{ ...Anton, fontSize: 250, color: c[0], textAlign: 'center', transform: `scale(${mola(f, f < 55 ? -2 : 56) * (1 - abre)})` }}>{f < 55 ? <>SEU<br />VÍDEO</> : <>FEITO<br />POR IA</>}</div></Meio>}
      {f >= 115 && <Fecho g={f - 118} c={c[0]} c2={c[0]} />}
      <Svg>{n(5).map((i) => { const R = 370 + i * 115 - (1 - mola(f, (4 - i) * 2 - 12, 14)) * 260 + abre * 1500 + Math.sin(f / 18 + i) * 14, pts = n(40).map((k) => { const a = (k / 40) * Math.PI * 2, q = Math.max(0, R) * (1 + Math.sin(a * (3 + i) + i * 2 + f / 40) * 0.1); return `${540 + Math.cos(a) * q} ${960 + Math.sin(a) * q * 1.25}`; });
        return <g key={i} style={{ filter: 'drop-shadow(0 0 26px #0009)' }}><path fillRule="evenodd" d={`M-600 -600H1700V2600H-600ZM${pts.join('L')}Z`} fill={c[4 - i]} /></g>; })}</Svg><Grao f={0} o={0.25} modo="multiply" /></Tela>
  );
};

const Dobras: React.FC<{ f: number; a: number; cor: string; sombra: string; children: React.ReactNode }> = ({ f, a, cor, sombra, children }) => (
  <div style={{ position: 'absolute', inset: 0, perspective: 2600 }}>{n(4).map((i) => { const e = v(f, a + i * 5, a + 16 + i * 5, 0, 1, vaivem);
    return e > 0 && <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * 480, height: 481, transformOrigin: '50% 0', transform: `rotateX(${(1 - e) * -100}deg)`, background: cor, overflow: 'hidden', backfaceVisibility: 'hidden' }}><div style={{ position: 'absolute', left: 0, width: 1080, height: 1920, top: -i * 480 }}>{children}</div><div style={{ position: 'absolute', inset: 0, background: `linear-gradient(${i % 2 ? sombra : '#fff6'}, transparent 60%)`, opacity: 0.35 + (1 - e) * 0.6 }} /></div>; })}</div>
);
const Origami: Cena = ({ f }) => {
  const T = (a: string, b: string, s: number) => <Meio><div style={{ ...Anton, fontSize: s, color: K, textAlign: 'center' }}>{a}<br />{b}</div></Meio>;
  return <Tela bg="#E7E3D8"><Dobras f={f} a={-16} cor={W} sombra="#0005">{T('SEU', 'VÍDEO', 500)}</Dobras><Dobras f={f} a={42} cor={L} sombra="#0006">{T('FEITO', 'POR IA', 430)}</Dobras><Dobras f={f} a={98} cor="#17191d" sombra="#000"><Fecho g={f - 116} /></Dobras><Grao f={0} o={0.18} modo="multiply" /></Tela>;
};

const Sombras: Cena = ({ f }) => {
  const o = v(f, 108, 116, 1, 0), S = '#1a0802';
  return (
    <Tela bg={`radial-gradient(circle at 50% ${45 + Math.sin(f / 30) * 3}%, #FFF3C4, #FFB648 40%, #B3480C 75%, #3a1203)`}><Svg s={{ filter: 'blur(1.6px)' }}><g opacity={o} fill={S}>
      <path d="M0 1500Q200 1440 420 1500T1080 1470V1920H0Z" />{n(3).map((i) => <g key={i} transform={`translate(${170 + i * 370} ${1490 + (1 - mola(f, i * 4 - 4)) * 700}) rotate(${Math.sin(f / 18 + i) * 2})`}><rect x={-12} y={-420} width={24} height={460} /><circle cy={-470} r={110} /><circle cx={-80} cy={-400} r={80} /><circle cx={80} cy={-390} r={84} /></g>)}
      <g transform={`translate(${v(f, 0, 110, 200, 800, reto)} 1230) rotate(${Math.sin(f / 5) * 5})`}><Mascote f={f} corpo={S} traco={S} tela="#FFD27a" /><path d="M0 170V900" stroke={S} strokeWidth={8} /></g></g>
      {f >= 115 && <g transform={`translate(540 ${740 - (1 - mola(f, 115, 14)) * 1100}) rotate(${Math.sin(f / 10) * 3})`} fill={S}><path d="M-160 -120V-1200M160 -120V-1200" stroke={S} strokeWidth={6} /><g transform="scale(13) translate(-25 -18)"><path d={FAIXA1} /><path d={FAIXA2} /></g></g>}</Svg>
      {f < 115 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', ...Anton, fontSize: f < 55 ? 260 : 220, color: S, opacity: o, transform: `translateY(${(1 - mola(f, f < 55 ? 0 : 56, 14)) * -700}px) rotate(${Math.sin(f / 12) * 2}deg)` }}>{f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA'}</div>
        : <Meio s={{ paddingTop: 560, gap: 40 }}><Nome t={160} c={S} s={{ opacity: v(f, 128, 142) }} /><Site c={S} s={{ opacity: v(f, 136, 150) }} /></Meio>}
      <Tela s={{ background: 'radial-gradient(circle, transparent 45%, #1a0500cc)', opacity: 0.8 + r(passo(f, 3)) * 0.2 }} /></Tela>
  );
};

/** Filtro de pincel ou giz: falha a tinta em manchas. */
const Seco: React.FC<{ id: string; freq: string; corte: string; escala: number }> = ({ id, freq, corte, escala }) => <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="3" seed="8" result="t" /><feDisplacementMap in="SourceGraphic" in2="t" scale={escala} result="d" /><feColorMatrix in="t" values={`0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${corte}`} result="m" /><feComposite in="d" in2="m" operator="in" /></filter></svg>;
const Nanquim: Cena = ({ f }) => (
  <Tela bg="#F2EEE3"><svg width="0" height="0" style={{ position: 'absolute' }}><filter id="tinta" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="4" seed="3" /><feDisplacementMap in="SourceGraphic" scale="90" /><feGaussianBlur stdDeviation="2" /></filter></svg><Seco id="seco" freq="0.02 0.2" corte="0 0 0 -7 5" escala={22} />
    <Svg><g filter="url(#tinta)" fill="#101113">{n(16).map((i) => <circle key={i} cx={540 + r(i, -420, 420)} cy={(i % 2 ? 420 : 1490) + r(i + 40, -220, 220)} r={r(i + 9, 10, 46) * mola(f, i * 4)} opacity={0.85} />)}<circle cx={540} cy={960} r={f < 115 ? 250 + v(f, 0, 30, 0, 180) + v(f, 55, 100, 0, 60) : v(f, 115, 138, 490, 1700, vaivem)} /></g>
      {f > 57 && f < 125 && <path d="M60 1500Q520 1340 1030 1520" fill="none" stroke={L} strokeWidth={170} filter="url(#seco)" pathLength={1} strokeDasharray="1 2" strokeDashoffset={v(f, 58, 78, 1, 0)} />}</Svg>
    {f < 115 ? <Meio><div style={{ ...Anton, fontSize: 260, color: W, filter: 'url(#seco)', transform: `scale(${v(f, f < 55 ? 2 : 56, f < 55 ? 20 : 72, 0.8, 1)})`, opacity: v(f, f < 55 ? 2 : 55, f < 55 ? 14 : 66), textAlign: 'center' }}>{f < 55 ? <>SEU<br />VÍDEO</> : <>FEITO<br />POR IA</>}</div></Meio> : <Fecho g={f - 124} />}<Grao f={0} o={0.22} modo="multiply" /></Tela>
);

const Giz: Cena = ({ f }) => {
  const c = (a: number, b: number) => ({ pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: v(f, a, b, 1.01, 0, reto) }), o = v(f, 108, 116, 1, 0);
  return (
    <Tela bg="radial-gradient(circle at 40% 30%, #2f5244, #1a3028)"><Tela bg="repeating-linear-gradient(112deg, #ffffff07 0 60px, transparent 60px 190px)" /><Seco id="giz" freq="0.35" corte="0 0 0 -6 4.4" escala={9} />
      <div style={{ position: 'absolute', inset: 0, filter: 'url(#giz)' }}><Svg s={{ fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round', strokeWidth: 15, stroke: W }}>{f < 116 ? <g opacity={o}><path d="M110 560H970" {...c(14, 26)} stroke="#FFE680" /><path d="M540 680L280 1120H800Z" {...c(22, 42)} /><circle cx={540} cy={970} r={132} {...c(36, 50)} stroke="#8fd3ff" /><path d="M500 905L610 970 500 1035Z" {...c(46, 56)} stroke={L} /><path d="M180 1580Q400 1420 540 1580T900 1540" {...c(72, 92)} stroke="#ff9db0" /><path d="M850 1480L910 1540 845 1600" {...c(90, 98)} stroke="#ff9db0" /></g> : <g transform="translate(190 450) scale(14)" strokeWidth={1.1}><clipPath id="mg"><path d={FAIXA1 + FAIXA2} /></clipPath><path clipPath="url(#mg)" d={n(12).map((i) => `M${-4 + i * 5} 36L${12 + i * 5} 0`).join('')} stroke={L} strokeWidth={3} opacity={v(f, 136, 152)} /><path d={FAIXA1} {...c(116, 134)} /><path d={FAIXA2} {...c(124, 142)} /></g>}</Svg>
        {f < 116 ? <><div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', top: 250, ...Anton, fontSize: 270, color: W, opacity: o, clipPath: `inset(0 ${v(f, -4, 16, 100, 0, reto)}% 0 0)` }}>SEU VÍDEO</div><div style={{ position: 'absolute', left: 0, right: 0, textAlign: 'center', top: 1200, ...Anton, fontSize: 200, color: L, opacity: o, clipPath: `inset(0 ${v(f, 55, 74, 100, 0, reto)}% 0 0)` }}>= FEITO POR IA</div></> : <Meio s={{ paddingTop: 560, gap: 40 }}><Nome t={170} s={{ clipPath: `inset(-10% ${v(f, 134, 152, 100, -5, reto)}% -10% 0)` }} /><Site t={58} s={{ opacity: v(f, 150, 160) }} /></Meio>}</div></Tela>
  );
};

const borda = 'drop-shadow(12px 0 0 #fff) drop-shadow(-12px 0 0 #fff) drop-shadow(0 12px 0 #fff) drop-shadow(0 -12px 0 #fff) drop-shadow(0 18px 12px #0004)';
const Adesivo: React.FC<{ f: number; a: number; x: number; y: number; rot: number; b?: number; children: React.ReactNode }> = ({ f, a, x, y, rot, b = 999, children }) => f >= a && f < b + 8 ? <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot + Math.sin(f / 14 + a) * 2}deg) scale(${(0.2 + 0.8 * mola(f, a, 9, 180)) * v(f, b, b + 8, 1, 0)})`, filter: borda }}>{children}</div> : null;
const Adesivos: Cena = ({ f }) => {
  const T = (t: string, s: number, c: string) => <div style={{ ...Inter, fontWeight: 900, fontSize: s, color: c }}>{t}</div>, R = '#1b1440';
  const B = (c: string, x: React.ReactNode, w = 260) => <div style={{ width: w, height: w, borderRadius: w * 0.3, background: c, display: 'grid', placeItems: 'center' }}>{x}</div>;
  return (
    <Tela bg={f < 115 ? '#8B7BFF' : L}><Tela bg="radial-gradient(#ffffff55 5px, transparent 6px) 0 0/70px 70px" />
      <Adesivo f={f} a={-2} x={540} y={640} rot={-7} b={53}>{T('seu', 380, R)}</Adesivo><Adesivo f={f} a={6} x={540} y={980} rot={4} b={54}>{T('vídeo', 350, '#FF4F8B')}</Adesivo><Adesivo f={f} a={16} x={230} y={1400} rot={-12} b={55}>{B('#FFD23F', <svg width={130} viewBox="0 0 24 24"><path d="M6 3l15 9L6 21z" fill={R} /></svg>)}</Adesivo><Adesivo f={f} a={22} x={790} y={1450} rot={10} b={56}><Marca w={330} c={R} /></Adesivo><Adesivo f={f} a={28} x={820} y={300} rot={14} b={56}>{B('#24C08A', T('9:16', 84, '#fff'), 220)}</Adesivo>
      <Adesivo f={f} a={59} x={540} y={640} rot={5} b={110}>{T('feito', 340, R)}</Adesivo><Adesivo f={f} a={66} x={540} y={980} rot={-5} b={111}>{T('por IA', 300, '#FF4F8B')}</Adesivo><Adesivo f={f} a={76} x={280} y={1440} rot={8} b={112}><svg width={400} viewBox="-340 -300 680 640"><Mascote f={f} lw={16} /></svg></Adesivo><Adesivo f={f} a={84} x={790} y={1440} rot={-9} b={112}>{B('#FFD23F', T('uau', 110, R))}</Adesivo>
      {f >= 115 && <><Adesivo f={f} a={118} x={540} y={720} rot={-4}><Marca w={520} c={R} /></Adesivo><Adesivo f={f} a={126} x={540} y={1120} rot={3}><Nome t={170} c={R} /></Adesivo><Adesivo f={f} a={134} x={540} y={1350} rot={-2}><div style={{ background: '#FF4F8B', borderRadius: 30, padding: '20px 36px' }}><Site t={54} /></div></Adesivo></>}</Tela>
  );
};

const Planta: Cena = ({ f }) => {
  const c = (a: number, b: number) => ({ pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: v(f, a, b, 1.01, 0, vaivem) }), o = v(f, 108, 116, 1, 0);
  return (
    <Tela bg="#0B3FA8"><Tela bg="repeating-linear-gradient(0deg,#ffffff1c 0 2px,transparent 2px 60px),repeating-linear-gradient(90deg,#ffffff1c 0 2px,transparent 2px 60px)" /><Svg s={{ fill: 'none', stroke: '#fff', strokeWidth: 7 }}>
      {f < 116 ? <g opacity={o}><rect x={270} y={560} width={540} height={960} rx={60} {...c(-8, 22)} /><rect x={310} y={640} width={460} height={620} {...c(8, 30)} /><circle cx={540} cy={950} r={160} {...c(18, 40)} /><path d="M490 860L640 950 490 1040Z" {...c(30, 48)} strokeWidth={14} stroke={L} /><g strokeWidth={5} stroke="#bcd2ff"><path d="M180 560V1520M160 560h40M160 1520h40M270 1620H810M270 1600v40M810 1600v40" {...c(26, 52)} /><path d="M540 700V1200M290 950H790" strokeDasharray="18 14" opacity={v(f, 36, 50)} /></g></g>
        : <g transform="translate(190 500) scale(14)" strokeWidth={0.5}><path d="M-6 1.3H56M-6 34.5H56M-.5 -5V41M50.5 -5V41" stroke="#bcd2ff" strokeWidth={0.2} {...c(115, 130)} /><path d={FAIXA1} {...c(118, 138)} fill={L} fillOpacity={v(f, 142, 152)} /><path d={FAIXA2} {...c(124, 144)} fill={L} fillOpacity={v(f, 146, 156)} /></g>}</Svg>
      {f < 116 ? <div style={{ opacity: o }}><div style={{ position: 'absolute', left: 80, top: 190, ...Mono, fontSize: 136, fontWeight: 700, color: '#fff' }}>{(f < 55 ? 'SEU VÍDEO' : 'FEITO POR IA').slice(0, Math.floor((f < 55 ? f + 4 : f - 54) / 1.6))}</div><div style={{ position: 'absolute', left: 84, top: 390, ...Mono, fontSize: 44, color: '#bcd2ff' }}>ESC. 1:1 · 1080 × 1920 · 30 FPS</div><div style={{ position: 'absolute', left: 420, top: 1650, ...Mono, fontSize: 50, color: '#bcd2ff', opacity: v(f, 46, 56) }}>1080 px</div></div>
        : <Meio s={{ paddingTop: 640, gap: 36 }}><Nome t={160} s={{ opacity: v(f, 138, 150) }} /><Site t={50} s={{ opacity: v(f, 146, 158) }} /></Meio>}</Tela>
  );
};

export default { 'vetor-flat': Flat, 'linha-unica': LinhaUnica, 'quadro-a-quadro': QuadroAQuadro, colagem: Colagem, 'quadro-branco': Quadro, quadrinhos: Hq, 'papel-em-camadas': PapelCamadas, 'papel-dobrado': Origami, 'teatro-de-sombras': Sombras, nanquim: Nanquim, 'giz-na-lousa': Giz, adesivos: Adesivos, 'planta-tecnica': Planta } as Record<string, Cena>;
