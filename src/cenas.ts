// Um arquivo por cena (src/cenas/cena-N.tsx): a tela mostra cada uma enquanto a IA cria.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deExemplo, MOLDE, pastaProjeto } from "./config.js";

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

/** Tenta de novo por até 3 s enquanto o Windows diz que o arquivo está em uso. */
export function esperarArquivos(fazer: () => void, tentativas = 10): void {
  for (let i = 1; ; i++) {
    try {
      return fazer();
    } catch (e) {
      const codigo = (e as NodeJS.ErrnoException).code;
      if (i >= tentativas || (codigo !== "EPERM" && codigo !== "EBUSY")) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
    }
  }
}

/** O vídeo já foi criado alguma vez? Não: falta a base do molde ou nenhuma cena saiu do rascunho. */
export function videoFeito(id: string): boolean {
  const cenas = cenasDoProjeto(id);
  return existsSync(join(pastaProjeto(id), "src", "Video.tsx")) && (cenas.length === 0 || cenas.some(Boolean));
}

/**
 * A prévia de cada vídeo é uma cópia da do molde: vídeo feito numa versão antiga recebe a montagem atual dos cursores.
 * Sem src/sons.ts (antes da biblioteca de sons), recebe também o Video.tsx que lê a trilha e o corte dali.
 */
export function atualizarPrevia(id: string): void {
  const src = join(pastaProjeto(id), "src");
  if (existsSync(join(src, "Video.tsx")) && !existsSync(join(src, "sons.ts"))) for (const n of ["sons.ts", "Video.tsx"]) cpSync(join(MOLDE, "src", n), join(src, n));
  for (const n of ["previa.tsx", "previa.html", "tsconfig.json"]) {
    const de = join(MOLDE, n), para = join(pastaProjeto(id), n);
    if (!existsSync(para) || readFileSync(para, "utf8") !== readFileSync(de, "utf8")) cpSync(de, para);
  }
}

/** Guarda a versão anterior em versoes/ e deixa um rascunho por fala, com o código do molde atual. */
export function prepararCenas(id: string, falas: string[]): void {
  const pasta = pastaProjeto(id);
  const src = join(pasta, "src");
  const versoes = join(pasta, "versoes");
  cpSync(src, join(versoes, String(Date.now()), "src"), { recursive: true });
  for (const velha of readdirSync(versoes).sort().slice(0, -VERSOES)) rmSync(join(versoes, velha), { recursive: true, force: true });

  // No Windows a prévia ainda segura os arquivos por um instante: apagar e copiar de novo falha com EPERM e deixa a pasta pela metade.
  esperarArquivos(() => {
    for (const n of readdirSync(src)) if (!GUARDAR.has(n)) rmSync(join(src, n), { recursive: true, force: true, maxRetries: 3 });
    cpSync(join(MOLDE, "src"), src, { recursive: true, filter: (de) => !GUARDAR.has(de.split(/[\\/]/).at(-1)!) });
  });
  atualizarPrevia(id);
  // Arquivos novos do molde (sons, fontes, exemplo), sem tocar nos do dono; e as telas de exemplo dos vídeos antigos saem.
  cpSync(join(MOLDE, "public"), join(pasta, "public"), { recursive: true, force: false });
  const telas = join(pasta, "public", "telas");
  if (existsSync(telas)) for (const n of readdirSync(telas)) if (deExemplo(join(telas, n))) rmSync(join(telas, n), { force: true });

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
