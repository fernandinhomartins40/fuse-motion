import React from 'react';
import { AbsoluteFill, interpolate, random, useCurrentFrame } from 'remotion';
import { C, MONO, PESADA, LEVE, UI, mola } from './tema';
import { Digita, Estrela, Grade, Icone, Letras, Mascara, Rastro } from './ui';

const lim = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// 00 · Abertura: ponto azul, linha que se desenha e o nome do app
export const PONTO = { x: 905, y: 700 };
export const Abertura: React.FC = () => {
  const f = useCurrentFrame();
  const chega = mola(f, 2, 13);
  const pontoX = interpolate(chega, [0, 1], [1250, PONTO.x]);
  const vel = Math.abs(interpolate(mola(f + 1, 2, 13), [0, 1], [1250, PONTO.x]) - pontoX);
  const linha = mola(f, 14, 20);
  return (
    <AbsoluteFill style={{ background: C.noite }}>
      <Grade />
      <div style={{ position: 'absolute', left: pontoX - 22 - vel, top: PONTO.y - 22, width: 44 + vel * 2, height: 44, borderRadius: 22, background: C.azul, boxShadow: `0 0 50px ${C.azul}, 0 0 120px ${C.azul}`, filter: `blur(${Math.min(vel / 6, 6)}px)` }} />
      <div style={{ position: 'absolute', left: 120, top: 740, color: C.branco }}>
        <Mascara f={f} de={22}><div style={{ ...LEVE, fontSize: 104 }}>Conheça o app</div></Mascara>
        <Letras texto="M2 AUTO CENTER" f={f} de={30} style={{ ...PESADA, fontSize: 132, marginTop: 6, textShadow: '0 0 30px rgba(22,109,248,0.35)' }} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 1040, width: 840 * linha, height: 4, background: C.branco }} />
      <div style={{ position: 'absolute', left: 120, top: 1074, ...MONO, fontSize: 28, color: 'rgba(255,255,255,0.8)' }}>
        <Digita texto="ORÇAMENTOS · REVISÕES · COMPRAS" f={f} de={40} />
      </div>
    </AbsoluteFill>
  );
};

/** Bolha azul que cresce do ponto e engole a tela. */
export const Bolha: React.FC = () => {
  const f = useCurrentFrame();
  const r = interpolate(mola(f, 0, 20, 1), [0, 1], [22, 2300]);
  return <div style={{ position: 'absolute', left: PONTO.x - r, top: PONTO.y - r, width: r * 2, height: r * 2, borderRadius: r, background: C.azul, boxShadow: `0 0 0 ${r * 0.06}px rgba(22,109,248,0.35)` }} />;
};

// 01 · Palavras: quatro batidas com fundos que trocam de vez
export const Palavras: React.FC = () => {
  const f = useCurrentFrame();
  const b = Math.min(3, Math.floor(f / 30));
  const g = f - b * 30;
  if (b === 0)
    return (
      <AbsoluteFill style={{ background: C.azul, justifyContent: 'center', paddingLeft: 120 }}>
        <Mascara f={g} de={0}><div style={{ ...LEVE, fontSize: 150, color: C.branco }}>Tudo do</div></Mascara>
        <Mascara f={g} de={5}><div style={{ ...LEVE, fontSize: 150, color: C.branco }}>seu carro</div></Mascara>
        <div style={{ width: 760 * mola(g, 9, 20), height: 4, background: C.tinta, margin: '18px 0 0 18px' }} />
        <div style={{ ...MONO, fontSize: 26, color: C.tinta, margin: '26px 0 0 18px' }}>[01] <Digita texto="o que o app faz" f={g} de={10} /></div>
      </AbsoluteFill>
    );
  if (b === 1) {
    const entra = (q: number) => [interpolate(mola(q, 0, 13), [0, 1], [-1100, 0]), 0] as [number, number];
    return (
      <AbsoluteFill style={{ background: C.noite }}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 4 }}>
          {[-3, -2, -1, 1, 2, 3].map((k) => (
            <div key={k} style={{ ...PESADA, fontSize: 168, color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.22)', position: 'absolute', top: 960 + k * 160 - 84, transform: `translateX(${(k % 2 ? 1 : -1) * g * 4}px)` }}>ORÇAMENTOS</div>
          ))}
        </AbsoluteFill>
        {Array.from({ length: 16 }, (_, i) => {
          const r = random(`q${i}`);
          return <div key={i} style={{ position: 'absolute', left: 80 + random(`x${i}`) * 900, top: 220 + random(`y${i}`) * 1480 - g * (2 + r * 6), width: 14 + r * 18, height: 14 + r * 18, background: i % 3 ? C.azul : C.branco, opacity: interpolate(g, [2 + r * 10, 8 + r * 10], [0, 1], lim) }} />;
        })}
        <Rastro f={g} pos={entra}>
          <div style={{ ...PESADA, fontSize: 168, color: C.branco, textShadow: `0 0 40px ${C.azul}` }}>ORÇAMENTOS</div>
        </Rastro>
      </AbsoluteFill>
    );
  }
  if (b === 2) {
    const p = mola(g, 0, 12);
    return (
      <AbsoluteFill style={{ background: C.branco, justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ ...PESADA, fontSize: 230, color: C.tinta, textShadow: `12px 12px 0 ${C.azul}`, transform: `scale(${interpolate(p, [0, 1], [1.5, 1])})`, filter: `blur(${(1 - p) * 14}px)` }}>REVISÕES</div>
        <Mascara f={g} de={7} style={{ marginTop: 24 }}><div style={{ ...LEVE, fontSize: 66, color: C.tinta }}>agendadas pelo celular.</div></Mascara>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ background: C.azul, justifyContent: 'center', alignItems: 'center' }}>
      <Letras texto="COMPRAS." f={g} de={0} passo={1.4} style={{ ...PESADA, fontSize: 250, color: C.noite }} />
      <div style={{ ...MONO, fontSize: 28, color: C.branco, marginTop: 34 }}><Digita texto="peças e serviços · acompanhe o pedido" f={g} de={6} vel={2} /></div>
    </AbsoluteFill>
  );
};

// 04 · Na prática: cartão de orçamento que conta o valor e é aprovado com um toque
const ITENS = [
  ['Troca de óleo 5W30', 'R$ 160,00'],
  ['Filtro de óleo', 'R$ 45,00'],
  ['Mão de obra', 'R$ 70,00'],
];
const reais = (v: number) => `R$ ${v.toFixed(2).replace('.', ',')}`;
export const Cartao: React.FC = () => {
  const f = useCurrentFrame();
  const pop = mola(f, 0, 13);
  const conteudo = (d: number) => ({ opacity: interpolate(f, [d, d + 6], [0, 1], lim), transform: `translateY(${interpolate(f, [d, d + 10], [24, 0], lim)}px)` });
  const valor = interpolate(f, [14, 46], [0, 275], { ...lim, easing: (t) => 1 - Math.pow(1 - t, 3) });
  const pronto = f >= 48;
  const toque = 82;
  const aprovado = f >= toque;
  const cursor = mola(f, 60, 16);
  const cx = interpolate(cursor, [0, 1], [1000, 640]);
  const cy = interpolate(cursor, [0, 1], [1850, 1352]);
  const aperto = f >= toque - 3 && f < toque + 3 ? 0.95 : 1;
  const onda = interpolate(f, [toque, toque + 14], [0, 1], lim);
  const aviso = mola(f, 92, 14);
  return (
    <AbsoluteFill style={{ background: C.azul }}>
      <Grade cor="rgba(255,255,255,0.08)" />
      <div style={{ position: 'absolute', left: '50%', top: 64 + interpolate(aviso, [0, 1], [-200, 110]), transform: 'translateX(-50%)', width: 820, padding: '26px 32px', borderRadius: 36, background: 'rgba(255,255,255,0.92)', boxShadow: '0 30px 60px rgba(2,6,23,0.3)', display: 'flex', alignItems: 'center', gap: 22, filter: `blur(${(1 - Math.min(1, aviso)) * 8}px)` }}>
        <div style={{ width: 64, height: 64, borderRadius: 18, background: C.azul, display: 'flex', alignItems: 'center', justifyContent: 'center', ...PESADA, fontSize: 32, color: C.branco }}>M2</div>
        <div style={{ ...UI, fontSize: 30, color: C.tinta }}>
          <b>Revisão confirmada</b>
          <div style={{ fontSize: 26, color: '#64748B' }}>20/11 às 13:00 · M2 Auto Center</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 470, width: 780, height: 980, borderRadius: 56, background: C.branco, boxShadow: '0 50px 100px rgba(2,6,23,0.35)', transform: `scale(${interpolate(pop, [0, 1], [0.7, 1]) * aperto ** 0.2})`, padding: 54, boxSizing: 'border-box', ...UI, color: C.tinta }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, ...conteudo(6) }}>
          <div style={{ width: 84, height: 84, borderRadius: 24, background: C.azul, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icone nome="documento" tam={46} /></div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 700 }}>Orçamento #1042</div>
            <div style={{ ...MONO, fontSize: 20, color: '#64748B' }}>revisão · onix 2022</div>
          </div>
          <div style={{ width: 92, height: 50, borderRadius: 25, background: C.azul, position: 'relative' }}><div style={{ position: 'absolute', right: 6, top: 6, width: 38, height: 38, borderRadius: 19, background: C.branco }} /></div>
        </div>
        <div style={{ ...MONO, fontSize: 22, color: '#64748B', marginTop: 54, ...conteudo(10) }}>valor do orçamento</div>
        <div style={{ ...PESADA, fontSize: 150, marginTop: 8, ...conteudo(12) }}>
          {reais(valor).replace(/,\d\d$/, '')}<span style={{ color: C.azul }}>{reais(valor).slice(-3)}</span>
        </div>
        <div style={{ marginTop: 30 }}>
          {ITENS.map(([n, v], i) => (
            <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '16px 0', borderBottom: '2px solid #E2E4E9', fontSize: 31, ...conteudo(20 + i * 7) }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: f > 26 + i * 7 ? C.azul : '#E2E4E9', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icone nome="check" tam={24} /></div>
              <div style={{ flex: 1 }}>{n}</div>
              <div style={{ fontWeight: 600 }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 34, fontSize: 30, ...conteudo(40) }}>
          {pronto ? (
            <div style={{ width: 44, height: 44, borderRadius: 22, background: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icone nome="check" tam={26} /></div>
          ) : (
            <div style={{ width: 38, height: 38, borderRadius: 19, border: `5px solid ${C.azul}`, borderTopColor: 'transparent', transform: `rotate(${f * 24}deg)` }} />
          )}
          <b>{pronto ? 'Pronto para aprovar' : 'Calculando…'}</b>
        </div>
        <div style={{ position: 'absolute', left: 54, right: 54, bottom: 54, height: 112, borderRadius: 56, background: aprovado ? C.azul : C.tinta, boxShadow: aprovado ? `0 0 ${50 * onda}px ${C.azul}` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...PESADA, fontSize: 46, color: C.branco, ...conteudo(44), transform: `${conteudo(44).transform} scale(${aperto})` }}>
          {aprovado ? <><Icone nome="check" tam={44} /> APROVADO</> : 'APROVAR ORÇAMENTO →'}
        </div>
      </div>
      {aprovado && <div style={{ position: 'absolute', left: 640 - 160 * onda, top: 1352 - 160 * onda, width: 320 * onda, height: 320 * onda, borderRadius: '50%', border: `4px solid rgba(255,255,255,${1 - onda})` }} />}
      <svg width={70} height={90} viewBox="-2 -2 26 34" style={{ position: 'absolute', left: cx, top: cy, transform: `scale(${aperto})`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.35))', opacity: interpolate(f, [58, 64], [0, 1], lim) }}>
        <path d="M0 0 L0 24 L6.5 18 L11 28 L15 26.2 L10.6 16.6 L19 16.6 Z" fill="#fff" stroke={C.noite} strokeWidth={1.6} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// 06 · Fecho
const PILULAS = ['ORÇAMENTOS', 'REVISÕES', 'COMPRAS', 'VEÍCULOS', 'SUPORTE'];
export const Fecho: React.FC = () => {
  const f = useCurrentFrame();
  const preenche = interpolate(f, [8, 30], [0, 100], { ...lim, easing: (t) => t * t * (3 - 2 * t) });
  const anel = interpolate(f, [0, 90], [200, 1300]);
  const destaque = Math.floor(f / 10) % PILULAS.length;
  const titulo: React.CSSProperties = { ...PESADA, fontSize: 124, gridArea: '1 / 1' };
  return (
    <AbsoluteFill style={{ background: C.noite }}>
      <Grade />
      <div style={{ position: 'absolute', left: 1000 - anel / 2, top: 860 - anel / 2, width: anel, height: anel, borderRadius: '50%', border: '2px solid rgba(91,155,255,0.25)' }} />
      <div style={{ position: 'absolute', left: 110, top: 700, ...MONO, fontSize: 32, color: C.azulClaro, letterSpacing: '0.3em' }}><Digita texto="app do cliente" f={f} de={0} /></div>
      <div style={{ position: 'absolute', left: 110, top: 770, display: 'flex', alignItems: 'flex-end', gap: 22 }}>
        <div style={{ display: 'grid' }}>
          <div style={{ ...titulo, color: 'transparent', WebkitTextStroke: '2.5px #fff' }}>M2 AUTO CENTER</div>
          <div style={{ ...titulo, color: C.branco, clipPath: `inset(0 ${100 - preenche}% 0 0)` }}>M2 AUTO CENTER</div>
        </div>
        <div style={{ width: 34, height: 34, borderRadius: 17, marginBottom: 20, background: C.azul, transform: `scale(${mola(f, 26, 8) * (1 + 0.15 * Math.sin(f / 4))})`, boxShadow: `0 0 40px ${C.azul}` }} />
      </div>
      <div style={{ position: 'absolute', left: 110, top: 990, width: 860, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
        {PILULAS.map((p, i) => {
          const s = mola(f, 22 + i * 4, 12);
          const ativo = f > 46 && i === destaque;
          return (
            <div key={p} style={{ ...MONO, fontSize: 26, letterSpacing: '0.08em', padding: '14px 26px', borderRadius: 40, border: `2px solid ${ativo ? C.azul : '#fff'}`, background: ativo ? C.azul : 'transparent', color: C.branco, transform: `scale(${s})` }}>{p}</div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 110, top: 1230, display: 'flex', alignItems: 'center', gap: 16, ...MONO, fontSize: 28, color: C.branco, opacity: interpolate(f, [44, 54], [0, 1], lim) }}>
        <div style={{ width: 16, height: 16, borderRadius: 8, background: '#22C55E', boxShadow: '0 0 14px #22C55E' }} />
        disponível para iphone e android
      </div>
      {/* site: entra quando a narração diz "Acesse" */}
      <div style={{ position: 'absolute', left: 110, top: 1330, opacity: interpolate(f, [60, 70], [0, 1], lim) }}>
        <div style={{ ...MONO, fontSize: 24, color: C.azulClaro, marginBottom: 18 }}>acesse o site</div>
        <Mascara f={f} de={62} style={{ marginLeft: '-0.12em' }}>
          <div style={{ ...UI, fontWeight: 700, fontSize: 70, color: C.branco, letterSpacing: '-0.03em' }}>
            www.m2centerauto<span style={{ color: C.azul }}>.com.br</span>
          </div>
        </Mascara>
        <div style={{ width: 860 * mola(f, 68, 20), height: 4, marginTop: 4, background: C.azul, boxShadow: `0 0 18px ${C.azul}` }} />
      </div>
      <div style={{ position: 'absolute', right: 120, bottom: 220, opacity: 0.16 }}><Estrela tam={220} cor={C.azulClaro} giro={f * 1.5} /></div>
    </AbsoluteFill>
  );
};
