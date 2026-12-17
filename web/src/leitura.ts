// O que a tela tira do trabalho da IA para mostrar ao dono sem código. Testes em src/leitura.test.ts.
/** Nome de arquivo em palavras do dono: cena-2.tsx vira "a cena 2". */
export const emPalavras = (arquivo: string) => {
  const n = /cena-(\d+)/.exec(arquivo)?.[1];
  if (n) return `a cena ${n}`;
  if (/marca|tema|fontes/.test(arquivo)) return "as cores e fontes da marca";
  if (/camada/.test(arquivo)) return "os efeitos do vídeo inteiro";
  if (/exemplos|ui\./.test(arquivo)) return "os modelos de animação";
  if (/\.(png|jpe?g|webp|svg)$/i.test(arquivo)) return "as imagens";
  return "o projeto";
};
/** Última cor no trecho de código: hex ou uma cor da marca (C.principal). */
export const corNoCodigo = (codigo: string, cores: Record<string, string>) => {
  const m = [...codigo.matchAll(/#[0-9a-fA-F]{6}\b|\bC\.(principal|clara|escura|fundo)\b/g)].at(-1);
  return m ? (m[1] ? cores[m[1]] : m[0]) : undefined;
};
export const movimentos = (codigo: string) => (codigo.match(/\b(spring|interpolate|mola|Easing)\b/g) ?? []).length;

