import type React from 'react';
import narracao from './narracao.json';
import { FPS } from './tema';

/** Som de uma cena: [quadro dentro da cena, arquivo de public/audio, volume]. */
export type Efeito = [number, string, number];
/** O que cada arquivo src/cenas/cena-N.tsx exporta: a cena (default), o nome curto, o mínimo de quadros e os sons. */
export interface Capitulo {
  default: React.FC;
  nome: string;
  minimo: number;
  efeitos?: Efeito[];
}

export const ENTRA_FALA = 4; // quadros depois do corte
const FOLGA = 12;

/** A cena dura o mínimo do desenho ou a sua fala mais uma folga, o que for maior. */
export const duracao = (i: number, minimo: number) => Math.max(minimo, Math.ceil((narracao.segundos[i] ?? 0) * FPS) + ENTRA_FALA + FOLGA);
