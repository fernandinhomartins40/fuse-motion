import React from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import './fontes';
import { Abertura, Bolha, Cartao, Fecho, Palavras } from './cenas';
import { Lojas } from './Lojas';
import { Celular } from './Celular';
import { Liquido } from './Liquido';
import narracao from './narracao.json';
import { C, FPS } from './tema';
import { Glitch, Grao, Hud } from './ui';

// Cada capítulo dura o mínimo do desenho ou a sua fala (roteiro.json) mais uma folga, o que for maior.
const CAPITULOS: [React.FC, string, number][] = [
  [Abertura, 'Abertura', 90],
  [Palavras, 'O que é', 120],
  [Liquido, 'Tempo real', 120],
  [Celular, 'O app', 210],
  [Cartao, 'Na prática', 120],
  [Lojas, 'Baixe', 100],
  [Fecho, 'Fecho', 90],
];
const ENTRA_FALA = 4; // quadros depois do corte
const FOLGA = 12;
const DUR = CAPITULOS.map(([, , minimo], i) => Math.max(minimo, Math.ceil((narracao.segundos[i] ?? 0) * FPS) + ENTRA_FALA + FOLGA));
DUR[DUR.length - 1] += 20; // o fecho fica na tela depois do site
const INICIO = DUR.map((_, i) => DUR.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = INICIO[INICIO.length - 1] + DUR[DUR.length - 1];
const CLARO: [number, number] = [INICIO[1] + 60, INICIO[1] + 90]; // batida de fundo branco: moldura escura
// Lidos pela tela do estúdio (previa.tsx): nome, início e duração de cada capítulo, e os quadros dos efeitos.
export const CENAS = CAPITULOS.map(([, nome], i) => ({ nome, inicio: INICIO[i], dur: DUR[i] }));
const FALAS = narracao.segundos.map((s, i) => [INICIO[i] + ENTRA_FALA, INICIO[i] + ENTRA_FALA + Math.ceil(s * FPS)]);

// Efeitos: [quadro, arquivo, volume]
const SFX: [number, string, number][] = [
  ...INICIO.slice(1).map((q) => [q - 3, 'sfx-whoosh.wav', 0.45] as [number, string, number]),
  ...[0, 1, 2, 3, 4, 5].map((i) => [INICIO[3] + 40 + i * 6, 'sfx-pop.wav', 0.35] as [number, string, number]),
  [INICIO[4] + 82, 'sfx-ding.wav', 0.5],
  [INICIO[5] + 12, 'sfx-pop.wav', 0.4],
  [INICIO[5] + 18, 'sfx-pop.wav', 0.4],
  [INICIO[6] + 26, 'sfx-ding.wav', 0.35],
];

export const EFEITOS = SFX.map(([q]) => q);

const volumeTrilha = (f: number) => {
  // abaixa sob a voz, com rampa de 6 quadros
  const perto = Math.min(...FALAS.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
  const duck = interpolate(perto, [0, 6], [0.1, 0.24], { extrapolateRight: 'clamp' });
  return duck * interpolate(f, [0, 15, TOTAL - 35, TOTAL], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const cap = INICIO.filter((q) => f >= q).length - 1;
  return (
    <AbsoluteFill style={{ background: C.noite }}>
      {CAPITULOS.map(([Cena], i) => (
        <Sequence key={i} from={INICIO[i]} durationInFrames={DUR[i]}>
          <Cena />
        </Sequence>
      ))}
      <Sequence from={INICIO[1] - 22} durationInFrames={26}>
        <Bolha />
      </Sequence>
      <Glitch f={f} cortes={INICIO.slice(2)} />
      <Grao f={f} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.22) 100%)' }} />
      <Hud f={f} total={TOTAL} claro={f >= CLARO[0] && f < CLARO[1]} capitulo={cap} nome={CAPITULOS[cap][1]} capitulos={CAPITULOS.length - 1} />
      <Audio src={staticFile('audio/trilha.wav')} volume={volumeTrilha} />
      {narracao.temVoz && FALAS.map(([de], i) => (
        <Sequence key={`fala${i}`} from={de}>
          <Audio src={staticFile(`audio/falas/${i}.mp3`)} />
        </Sequence>
      ))}
      {SFX.map(([q, arq, v], i) => (
        <Sequence key={`sfx${i}`} from={q} durationInFrames={45}>
          <Audio src={staticFile(`audio/${arq}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Raiz: React.FC = () => <Composition id="Video" component={Video} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />;
