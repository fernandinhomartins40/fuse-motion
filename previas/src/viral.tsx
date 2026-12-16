// Pacote Viral (premium): ritmo de Reels e TikTok, feito para reter e vender.
import React from 'react';
import { Anton, Cena, Fecho, Inter, L, Meio, Mono, Svg, Tela, mola, n, passo, r, v } from './lib';

const PALAVRAS = ['SEU', 'VÍDEO', 'FEITO', 'POR', 'IA'];
const tremor = (f: number, forca: number) => `translate(${(r(passo(f, 2)) - 0.5) * forca}px, ${(r(passo(f, 2) + 5) - 0.5) * forca}px)`;

const LegendaKaraoke: Cena = ({ f }) => {
  const atual = Math.min(4, Math.floor(f / 23));
  return (
    <Tela bg="linear-gradient(160deg, #2b1055, #7597de)">
      {n(5).map((i) => <div key={i} style={{ position: 'absolute', left: r(i) * 900 - 200, top: r(i + 4) * 1600, width: 700, height: 700, borderRadius: '50%', background: ['#ff5f6d', '#ffc371', '#47e5bc', '#8e2de2', '#00c9ff'][i], filter: 'blur(140px)', opacity: 0.7, transform: `translate(${Math.sin(f / 30 + i) * 80}px, ${Math.cos(f / 25 + i) * 80}px)` }} />)}
      {f < 115 ? (
        <Meio s={{ flexDirection: 'row', flexWrap: 'wrap', gap: '10px 26px', padding: '0 80px', alignContent: 'center' }}>
          {PALAVRAS.slice(Math.max(0, atual - 2), atual + 1).map((p, i, l) => {
            const ativa = i === l.length - 1;
            return <span key={p} style={{ ...Inter, fontWeight: 900, fontSize: 150, padding: '4px 22px', borderRadius: 22, color: ativa ? '#111' : '#fff', background: ativa ? L : 'transparent', transform: `scale(${ativa ? mola(f, atual * 23, 9) : 1}) rotate(${ativa ? -3 : 0}deg)`, WebkitTextStroke: ativa ? 'none' : '6px #111', paintOrder: 'stroke fill' }}>{p}</span>;
          })}
        </Meio>
      ) : <Fecho g={f - 115} />}
    </Tela>
  );
};

const ZoomImpacto: Cena = ({ f }) => {
  const batidas = [0, 25, 55, 80], b = batidas.filter((x) => f >= x).at(-1) ?? 0, g = f - b;
  const texto = ['SEU', 'VÍDEO', 'FEITO', 'POR IA'][batidas.indexOf(b)];
  return (
    <Tela bg={['#ff3b30', '#111', L, '#0a84ff'][batidas.indexOf(b)] ?? '#111'}>
      <Svg>{n(24).map((i) => <path key={i} d={`M540 960L${540 + Math.cos(i / 24 * Math.PI * 2) * 1600} ${960 + Math.sin(i / 24 * Math.PI * 2) * 1600}L${540 + Math.cos((i + 0.5) / 24 * Math.PI * 2) * 1600} ${960 + Math.sin((i + 0.5) / 24 * Math.PI * 2) * 1600}Z`} fill="#000" opacity={0.12} transform={`rotate(${f} 540 960)`} />)}</Svg>
      {f < 115 ? (
        <Meio s={{ transform: `${tremor(f, g < 6 ? 30 : 0)} scale(${v(g, 0, 5, 2.6, 1) + g * 0.004})` }}>
          <div style={{ ...Anton, fontSize: 340, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textAlign: 'center' }}>{texto}</div>
        </Meio>
      ) : <Fecho g={f - 115} c="#fff" />}
      {g < 3 && <Tela bg="rgba(255,255,255,.7)" />}
    </Tela>
  );
};

const AntesDepois: Cena = ({ f }) => {
  const x = f < 115 ? 540 + Math.sin(f / 16) * 380 * v(f, 0, 20) : v(f, 115, 130, 540, 1080);
  return (
    <Tela bg="#888">
      <Tela bg="linear-gradient(160deg, #9a9a9a, #5c5c5c)" s={{ filter: 'grayscale(1)' }}><Meio><div style={{ ...Anton, fontSize: 200, color: '#d8d8d8', opacity: 0.8 }}>ANTES</div></Meio></Tela>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${x}px)`, background: `linear-gradient(160deg, ${L}, #00d0ff)` }}>
        <Meio><div style={{ ...Anton, fontSize: 200, color: '#111' }}>{f < 55 ? 'SEU VÍDEO' : 'DEPOIS'}</div></Meio>
      </div>
      <div style={{ position: 'absolute', left: x - 4, top: 0, bottom: 0, width: 8, background: '#fff', boxShadow: '0 0 30px rgba(0,0,0,.4)' }}>
        <div style={{ position: 'absolute', left: -56, top: 900, width: 120, height: 120, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', ...Inter, fontSize: 60, color: '#111' }}>⟷</div>
      </div>
      {f >= 115 && <Tela bg="#0b0c0e"><Fecho g={f - 115} /></Tela>}
    </Tela>
  );
};

const TopCinco: Cena = ({ f }) => {
  const itens = ['Roteiro pronto', 'Cenas animadas', 'Voz de locutor', 'Sua marca', 'Vídeo em minutos'];
  return (
    <Tela bg="#0e0f13">
      {f < 115 ? (
        <div style={{ position: 'absolute', left: 80, right: 80, top: 260, display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div style={{ ...Anton, fontSize: 130, color: L, marginBottom: 30 }}>TOP 5</div>
          {itens.map((t, i) => {
            const a = 10 + (4 - i) * 18;
            return (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 34, opacity: v(f, a, a + 8), transform: `translateX(${v(f, a, a + 12, -300, 0)}px)` }}>
                <div style={{ ...Anton, fontSize: 150, width: 120, color: i === 0 ? L : '#fff' }}>{i + 1}</div>
                <div style={{ flex: 1, padding: '28px 34px', borderRadius: 24, background: i === 0 ? L : '#1d1f26', ...Inter, fontSize: 64, color: i === 0 ? '#111' : '#fff' }}>{t}</div>
              </div>
            );
          })}
        </div>
      ) : <Fecho g={f - 115} />}
    </Tela>
  );
};

const PrecoOferta: Cena = ({ f }) => {
  const bate = mola(f, 30, 8, 200);
  return (
    <Tela bg="radial-gradient(circle at 50% 40%, #ff2d55, #8a0022 75%)">
      <Svg>{n(18).map((i) => <rect key={i} x={r(i) * 1080} y={((r(i + 3) * 1920 + f * (8 + r(i) * 10)) % 2100) - 100} width={18} height={34} fill={['#ffd60a', '#fff', L][i % 3]} transform={`rotate(${f * 6 + i * 40} ${r(i) * 1080} 960)`} opacity={f > 30 ? 1 : 0} />)}</Svg>
      {f < 115 ? (
        <Meio s={{ gap: 40 }}>
          <div style={{ ...Inter, fontWeight: 800, fontSize: 110, color: '#ffd1dc', position: 'relative', opacity: v(f, 0, 10) }}>DE R$ 997<div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 12, background: '#fff', transform: `scaleX(${v(f, 12, 24)}) rotate(-6deg)`, transformOrigin: 'left' }} /></div>
          <div style={{ ...Anton, fontSize: 320, color: '#fff', transform: `scale(${bate}) rotate(${(1 - bate) * 20}deg)`, textShadow: '0 20px 0 #8a0022' }}>R$ 197</div>
          <div style={{ padding: '20px 50px', borderRadius: 999, background: '#ffd60a', ...Inter, fontWeight: 900, fontSize: 80, color: '#111', transform: `scale(${mola(f, 55, 9)}) rotate(-4deg)` }}>{f < 80 ? 'SÓ HOJE' : 'FEITO POR IA'}</div>
        </Meio>
      ) : <Fecho g={f - 115} c="#ffd60a" />}
    </Tela>
  );
};

const Depoimento: Cena = ({ f }) => (
  <Tela bg="#f5f5f7">
    {f < 115 ? (
      <Meio s={{ gap: 50 }}>
        <div style={{ display: 'flex', gap: 18 }}>{n(5).map((i) => <svg key={i} width={120} height={120} viewBox="0 0 24 24" style={{ transform: `scale(${mola(f, 4 + i * 5, 8)})` }}><path d="M12 2l3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.6 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z" fill="#ffb800" /></svg>)}</div>
        <div style={{ margin: '0 90px', padding: '60px 64px', borderRadius: 48, background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.12)', transform: `translateY(${v(f, 20, 40, 200, 0)}px)`, opacity: v(f, 20, 34) }}>
          <div style={{ ...Inter, fontWeight: 700, fontSize: 76, lineHeight: 1.15, color: '#111', whiteSpace: 'normal' }}>“{f < 70 ? 'Fiz o vídeo da loja em minutos.' : 'Parece agência. Foi feito por IA.'}”</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 44 }}>
            <div style={{ width: 110, height: 110, borderRadius: '50%', background: 'linear-gradient(135deg, #ff9a8b, #ff6a88)' }} />
            <div><div style={{ ...Inter, fontWeight: 800, fontSize: 48, color: '#111' }}>Marina Souza</div><div style={{ ...Mono, fontSize: 32, color: '#777' }}>Cliente verificada</div></div>
          </div>
        </div>
      </Meio>
    ) : <Tela bg="#0b0c0e"><Fecho g={f - 115} /></Tela>}
  </Tela>
);

const Contador: Cena = ({ f }) => {
  const valor = Math.round(v(f, 5, 70, 0, 12480, (x) => 1 - Math.pow(1 - x, 3)));
  return (
    <Tela bg="#06110b">
      <Svg><circle cx={540} cy={820} r={360} stroke="#12301f" strokeWidth={36} fill="none" /><circle cx={540} cy={820} r={360} stroke={L} strokeWidth={36} fill="none" strokeLinecap="round" strokeDasharray={2262} strokeDashoffset={2262 * (1 - v(f, 5, 70))} transform="rotate(-90 540 820)" /></Svg>
      {f < 115 ? (
        <>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', ...Anton, fontSize: 210, color: '#fff' }}>{valor.toLocaleString('pt-BR')}</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 940, textAlign: 'center', ...Mono, fontSize: 40, color: L }}>VISUALIZAÇÕES</div>
          <div style={{ position: 'absolute', left: 90, right: 90, top: 1360, display: 'flex', gap: 30 }}>
            {[['+38%', 'cliques'], ['3x', 'vendas']].map(([a, b], i) => <div key={a} style={{ flex: 1, padding: 40, borderRadius: 30, background: '#0f2418', opacity: v(f, 50 + i * 10, 62 + i * 10), transform: `translateY(${v(f, 50 + i * 10, 66 + i * 10, 80, 0)}px)` }}><div style={{ ...Anton, fontSize: 120, color: L }}>{a}</div><div style={{ ...Inter, fontSize: 48, color: '#cfe' }}>{b}</div></div>)}
          </div>
        </>
      ) : <Fecho g={f - 115} />}
    </Tela>
  );
};

const Carrossel3d: Cena = ({ f }) => {
  const giro = f < 115 ? f * 2.2 : 253 + v(f, 115, 130, 0, 20);
  const cartas = ['SEU', 'VÍDEO', 'FEITO', 'POR IA', 'EM', 'MINUTOS'];
  return (
    <Tela bg="radial-gradient(circle at 50% 50%, #26264a, #08080f 70%)">
      <div style={{ position: 'absolute', inset: 0, perspective: 1800, opacity: f < 125 ? 1 : v(f, 125, 135, 1, 0) }}>
        <div style={{ position: 'absolute', left: 340, top: 640, width: 400, height: 560, transformStyle: 'preserve-3d', transform: `translateZ(-520px) rotateY(${-giro}deg)` }}>
          {cartas.map((t, i) => <div key={t} style={{ position: 'absolute', inset: 0, borderRadius: 36, background: i % 2 ? `linear-gradient(160deg, ${L}, #7ad000)` : 'linear-gradient(160deg, #ffffff, #c9cbe0)', display: 'grid', placeItems: 'center', ...Anton, fontSize: 110, color: '#111', transform: `rotateY(${i * 60}deg) translateZ(520px)`, backfaceVisibility: 'hidden', boxShadow: '0 30px 60px rgba(0,0,0,.5)' }}>{t}</div>)}
        </div>
      </div>
      {f >= 125 && <Fecho g={f - 125} />}
    </Tela>
  );
};

export default { 'legenda-karaoke': LegendaKaraoke, 'zoom-de-impacto': ZoomImpacto, 'antes-e-depois': AntesDepois, 'top-5': TopCinco, 'preco-de-oferta': PrecoOferta, depoimento: Depoimento, contador: Contador, 'carrossel-3d': Carrossel3d } as Record<string, Cena>;
