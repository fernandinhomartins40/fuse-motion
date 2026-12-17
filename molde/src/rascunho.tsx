import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, LEVE, MONO } from './tema';

/** Cena que a IA ainda não criou: diz isso com todas as letras, para ninguém achar que é o resultado. */
export const Rascunho: React.FC<{ n: number; fala: string }> = ({ n, fala }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${40 + 6 * Math.sin(f / 30)}%, ${C.marinho}, ${C.noite} 75%)`, justifyContent: 'center', padding: 110, gap: 44, color: C.branco }}>
      <div style={{ ...LEVE, fontSize: 92, lineHeight: 1.1, whiteSpace: 'normal' }}>A cena {n} ainda não foi criada</div>
      <div style={{ ...MONO, fontSize: 34, lineHeight: 1.5, whiteSpace: 'normal', textTransform: 'none', letterSpacing: 0, opacity: 0.6 }}>Fala: {fala}</div>
    </AbsoluteFill>
  );
};
