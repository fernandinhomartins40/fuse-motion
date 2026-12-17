import React from 'react';
import { AbsoluteFill, Audio, Composition, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import './fontes';
import { Camada } from './camada';
import { CAPITULOS } from './cenas';
import narracao from './narracao.json';
import { CORTE, TRILHA, VOLUME_CORTE, VOLUME_TRILHA } from './sons';
import { C, FPS } from './tema';
import { duracao, ENTRA_FALA, type Efeito } from './tempos';

// Junta as cenas de src/cenas, a camada por cima, a trilha, as falas e os sons. Não precisa mudar a cada vídeo.
const DUR = CAPITULOS.map((c, i) => duracao(i, c.minimo));
DUR[DUR.length - 1] += 20; // o fecho fica na tela depois do site
const INICIO = DUR.map((_, i) => DUR.slice(0, i).reduce((a, b) => a + b, 0));
export const TOTAL = INICIO[INICIO.length - 1] + DUR[DUR.length - 1];
// Lidos pela tela do estúdio (previa.tsx): nome, início e duração de cada cena, e os quadros dos efeitos.
export const CENAS = CAPITULOS.map((c, i) => ({ nome: c.nome, inicio: INICIO[i], dur: DUR[i] }));
const FALAS = narracao.segundos.slice(0, CAPITULOS.length).map((s, i) => [INICIO[i] + ENTRA_FALA, INICIO[i] + ENTRA_FALA + Math.ceil(s * FPS)]);

const SFX: Efeito[] = [
  ...(CORTE ? INICIO.slice(1).map((q): Efeito => [q - 3, CORTE, VOLUME_CORTE]) : []),
  ...CAPITULOS.flatMap((c, i) => (c.efeitos ?? []).map(([q, arq, v]): Efeito => [INICIO[i] + q, arq, v])),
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
  return (
    <AbsoluteFill style={{ background: C.noite }}>
      {CAPITULOS.map(({ default: Cena }, i) => (
        <Sequence key={i} from={INICIO[i]} durationInFrames={DUR[i]}>
          <Cena />
        </Sequence>
      ))}
      <Camada f={f} total={TOTAL} atual={Math.max(0, INICIO.filter((q) => f >= q).length - 1)} cenas={CENAS} />
      <Audio src={staticFile(`audio/${TRILHA}`)} volume={(f) => volumeTrilha(f) * VOLUME_TRILHA} loop />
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

const FORMATO = { fps: FPS, width: 1080, height: 1920 };
export const Raiz: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={TOTAL} {...FORMATO} />
    {/* Cada cena sozinha, para as fotos da revisão (fotos.mjs). */}
    {CAPITULOS.map((c, i) => <Composition key={i} id={`cena-${i + 1}`} component={c.default} durationInFrames={DUR[i]} {...FORMATO} />)}
  </>
);
