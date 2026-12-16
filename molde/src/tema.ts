import type { CSSProperties } from 'react';
import { spring } from 'remotion';

import marca from './marca.json';

// Cores da marca escolhidas no Fusemotion (src/marca.json). Os nomes ficaram do primeiro cliente:
// azul = principal, azulClaro = clara, marinho = escura, noite = fundo.
export const C = {
  azul: marca.cores.principal,
  azulClaro: marca.cores.clara,
  marinho: marca.cores.escura,
  noite: marca.cores.fundo,
  tinta: '#0F1729',
  branco: '#FFFFFF',
};
export const MARCA = marca;

export const FPS = 30;

export const PESADA: CSSProperties = {
  fontFamily: marca.fontes?.titulos ?? 'Anton',
  fontWeight: 400,
  lineHeight: 1,
  letterSpacing: '0.005em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
};
// Sem serifa (pedido do dono): Inter média, a mesma fonte do app
export const LEVE: CSSProperties = { fontFamily: marca.fontes?.textos ?? 'Inter', fontWeight: 500, letterSpacing: '-0.035em', whiteSpace: 'nowrap' };
export const MONO: CSSProperties = { fontFamily: 'JetBrains Mono', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', whiteSpace: 'nowrap' };

export const mola = (f: number, atraso = 0, damping = 14, mass = 0.8) =>
  spring({ frame: f - atraso, fps: FPS, config: { damping, mass } });
export const UI: CSSProperties = { fontFamily: marca.fontes?.textos ?? 'Inter', letterSpacing: '-0.01em' };
