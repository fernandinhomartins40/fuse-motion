import type { Capitulo } from '../tempos';
import { Abertura, Cartao, Fecho, Palavras } from '../exemplos/cenas';
import { Celular } from '../exemplos/Celular';
import { Liquido } from '../exemplos/Liquido';
import { Lojas } from '../exemplos/Lojas';

// Vídeo de exemplo, visto antes de gerar. Ao gerar, o Fusemotion troca este arquivo pela lista de cena-1.tsx, cena-2.tsx…
export const CAPITULOS: Capitulo[] = [
  { default: Abertura, nome: 'Abertura', minimo: 90 },
  { default: Palavras, nome: 'O que é', minimo: 120 },
  { default: Liquido, nome: 'Tempo real', minimo: 120 },
  { default: Celular, nome: 'O app', minimo: 210, efeitos: [0, 1, 2, 3, 4, 5].map((i) => [40 + i * 6, 'sfx-pop.wav', 0.35]) },
  { default: Cartao, nome: 'Na prática', minimo: 120, efeitos: [[82, 'sfx-ding.wav', 0.5]] },
  { default: Lojas, nome: 'Baixe', minimo: 100, efeitos: [[12, 'sfx-pop.wav', 0.4], [18, 'sfx-pop.wav', 0.4]] },
  { default: Fecho, nome: 'Fecho', minimo: 90, efeitos: [[26, 'sfx-ding.wav', 0.35]] },
];
