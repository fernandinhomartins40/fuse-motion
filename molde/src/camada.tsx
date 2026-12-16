import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { Bolha } from './exemplos/cenas';
import { Glitch, Grao, Hud } from './ui';

export interface PropsCamada { f: number; total: number; atual: number; cenas: { nome: string; inicio: number; dur: number }[] }

/** O que fica por cima de todas as cenas (aqui, a do vídeo de exemplo): transições, grão e moldura. */
export const Camada: React.FC<PropsCamada> = ({ f, total, atual, cenas }) => {
  const claro = cenas[1].inicio + 60; // batida de fundo branco: moldura escura
  return (
    <>
      <Sequence from={cenas[1].inicio - 22} durationInFrames={26}><Bolha /></Sequence>
      <Glitch f={f} cortes={cenas.slice(2).map((c) => c.inicio)} />
      <Grao f={f} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.22) 100%)' }} />
      <Hud f={f} total={total} claro={f >= claro && f < claro + 30} capitulo={atual} nome={cenas[atual].nome} capitulos={cenas.length - 1} />
    </>
  );
};
