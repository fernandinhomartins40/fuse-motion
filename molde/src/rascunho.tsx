import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, LEVE, MONO } from './tema';

/** Cena que a IA ainda não criou: número e fala, nas cores da marca. */
export const Rascunho: React.FC<{ n: number; fala: string }> = ({ n, fala }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${40 + 6 * Math.sin(f / 30)}%, ${C.marinho}, ${C.noite} 75%)`, justifyContent: 'center', padding: 110, gap: 44, color: C.branco }}>
      <div style={{ ...MONO, fontSize: 34, color: C.azulClaro }}>Cena {n} · rascunho</div>
      <div style={{ ...LEVE, fontSize: 78, lineHeight: 1.2, whiteSpace: 'normal' }}>{fala}</div>
    </AbsoluteFill>
  );
};
