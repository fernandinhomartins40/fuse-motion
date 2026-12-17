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
/** Arquivos do dono, para staticFile(): a logo ("" = não enviou) e as imagens (telas, fotos, produtos). */
export const LOGO: string = marca.logo;
export const IMAGENS: string[] = marca.telas;
/** Nome em maiúsculas para os títulos e uma sigla curta (até 3 letras) para selos e o fundo. */
export const NOME = (marca.nome || 'Seu app').toUpperCase();
export const SIGLA = (() => {
  const p = (marca.nome || 'App').split(/\s+/).filter(Boolean);
  return (p[0].length <= 3 ? p[0] : p.map((x) => x[0]).join('').slice(0, 3)).toUpperCase();
})();
/** Site dividido no primeiro ponto, para pintar o fim com a cor da marca: "sonic" + ".com.br". */
export const SITE = (() => {
  const s = (marca.site || 'seusite.com.br').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  const i = s.indexOf('.');
  return i > 0 ? [s.slice(0, i), s.slice(i)] : [s, ''];
})();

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
