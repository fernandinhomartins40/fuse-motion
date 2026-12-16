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
/** Último texto para pessoas no trecho de código: texto de JSX ou string com espaço, sem caminho, cor nem CSS. */
export function textoNoCodigo(codigo: string): string | undefined {
  const achados = [...codigo.matchAll(/>\s*([^<>{}\n]{2,80}?)\s*<|(["'`])([^"'`\n]{3,80})\2/g)]
    .map((m) => (m[1] ?? m[3] ?? "").trim())
    .filter((t) => /[A-Za-zÀ-ú]{2}/.test(t) && !/[/\\#{}=;]|\.(tsx?|png|jpe?g|webp|svg|wav|mp3)\b|\b\d+(px|%|deg|ms|s)\b|^[a-z]+([A-Z][a-z]*)*$|^(center|absolute|relative|flex|none|bold|uppercase|nowrap|hidden|cover|contain|column|row|auto)\b/.test(t))
    .filter((t) => /\s|^[A-ZÀ-Ú]/.test(t));
  return achados.at(-1);
}
export const corNoCodigo = (codigo: string, cores: Record<string, string>) => {
  const m = [...codigo.matchAll(/#[0-9a-fA-F]{6}\b|\bC\.(principal|clara|escura|fundo)\b/g)].at(-1);
  return m ? (m[1] ? cores[m[1]] : m[0]) : undefined;
};
export const movimentos = (codigo: string) => (codigo.match(/\b(spring|interpolate|mola|Easing)\b/g) ?? []).length;

