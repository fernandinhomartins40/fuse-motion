// O que a tela tira do trabalho da IA para mostrar ao dono sem código. Testes em src/leitura.test.ts.
/** Nome de arquivo em palavras do dono: cena-2.tsx vira "a cena 2". */
export const emPalavras = (arquivo: string) => {
  const n = /cena-(\d+)(?!-?\d)/.exec(arquivo)?.[1]; // cena-2.tsx; cena-2-1.jpg é foto
  if (n) return `a cena ${n}`;
  if (/marca|tema|fontes/.test(arquivo)) return "as cores e fontes da marca";
  if (/camada/.test(arquivo)) return "os efeitos do vídeo inteiro";
  if (/referencia|quadro-|motion/.test(arquivo)) return "o estilo escolhido";
  if (/revisao|cena-\d+-\d/.test(arquivo)) return "as fotos das cenas";
  if (/pecas/.test(arquivo)) return "as peças do vídeo";
  if (/exemplos|ui\./.test(arquivo)) return "os modelos de animação";
  if (/\.(png|jpe?g|webp|svg)$/i.test(arquivo)) return "as imagens";
  return "o projeto";
};
