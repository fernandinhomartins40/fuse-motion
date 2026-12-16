// Um arquivo por cena (src/cenas/cena-N.tsx): a tela mostra cada uma enquanto a IA cria.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MOLDE, pastaProjeto } from "./config.js";

const GUARDAR = new Set(["marca.json", "narracao.json"]); // do projeto, não do molde
const VERSOES = 3;

const CAMADA = `import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Grao } from './ui';

export interface PropsCamada { f: number; total: number; atual: number; cenas: { nome: string; inicio: number; dur: number }[] }

/** O que fica por cima de todas as cenas: grão, moldura, transições. Recebe o quadro atual, a cena atual e a lista de cenas. */
export const Camada: React.FC<PropsCamada> = ({ f }) => (
  <>
    <Grao f={f} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 62%, rgba(0,0,0,0.22) 100%)' }} />
  </>
);
`;

const rascunho = (n: number, fala: string) => `import { Rascunho } from '../rascunho';

// Rascunho do Fusemotion: a IA troca este arquivo inteiro pela cena.
export const nome = 'Cena ${n}';
export const minimo = 90;
export default () => <Rascunho n={${n}} fala={${JSON.stringify(fala)}} />;
`;

/** Guarda a versão anterior em versoes/ e deixa um rascunho por fala, com o código do molde atual. */
export function prepararCenas(id: string, falas: string[]): void {
  const pasta = pastaProjeto(id);
  const src = join(pasta, "src");
  const versoes = join(pasta, "versoes");
  cpSync(src, join(versoes, String(Date.now()), "src"), { recursive: true });
  for (const velha of readdirSync(versoes).sort().slice(0, -VERSOES)) rmSync(join(versoes, velha), { recursive: true, force: true });

  for (const n of readdirSync(src)) if (!GUARDAR.has(n)) rmSync(join(src, n), { recursive: true, force: true, maxRetries: 3 });
  cpSync(join(MOLDE, "src"), src, { recursive: true, filter: (de) => !GUARDAR.has(de.split(/[\\/]/).at(-1)!) });
  for (const n of ["previa.tsx", "previa.html", "tsconfig.json"]) cpSync(join(MOLDE, n), join(pasta, n));

  const cenas = join(src, "cenas");
  mkdirSync(cenas, { recursive: true });
  falas.forEach((f, i) => writeFileSync(join(cenas, `cena-${i + 1}.tsx`), rascunho(i + 1, f)));
  writeFileSync(
    join(cenas, "index.ts"),
    `import type { Capitulo } from '../tempos';\n${falas.map((_, i) => `import * as c${i + 1} from './cena-${i + 1}';`).join("\n")}\n\nexport const CAPITULOS: Capitulo[] = [${falas.map((_, i) => `c${i + 1}`).join(", ")}];\n`,
  );
  writeFileSync(join(src, "camada.tsx"), CAMADA);
}

const arquivoCena = (id: string, n: number) => join(pastaProjeto(id), "src", "cenas", `cena-${n}.tsx`);

/** A cena já foi salva pela IA (deixou de ser rascunho)? */
export const cenaPronta = (id: string, n: number) => existsSync(arquivoCena(id, n)) && !readFileSync(arquivoCena(id, n), "utf8").includes("../rascunho");

/** Uma entrada por cena, true = criada. Vazio = o vídeo ainda não foi gerado (ou é da versão antiga, num arquivo só). */
export function cenasDoProjeto(id: string): boolean[] {
  const r: boolean[] = [];
  while (existsSync(arquivoCena(id, r.length + 1))) r.push(cenaPronta(id, r.length + 1));
  return r;
}

export const numeroDaCena = (arquivo: string): number | undefined => {
  const m = /(?:^|[\\/])cena-(\d+)\.tsx$/.exec(arquivo);
  return m ? Number(m[1]) : undefined;
};
