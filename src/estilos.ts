// Estilos da galeria. Origem: github.com/motionvideohq/awesome-opus-5-5-motion-design (vídeos) e
// github.com/Vincentwei1021/mg-styles-15 (estilos com prompt). A "direcao" vai para a IA montar as cenas.
// shortcut: lista fixa com 10 estilos; a Fase 2 sincroniza os 483 direto dos repositórios.

export type Categoria = "produto" | "tipografia" | "3d";

export interface Estilo {
  id: string;
  nome: string;
  categoria: Categoria;
  fonte: string;
  resumo: string;
  direcao: string;
}

export const ESTILOS: Estilo[] = [
  {
    id: "lancamento-app",
    categoria: "produto",
    nome: "Lançamento de app",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Celular 3D com as telas do app, ícones 3D, líquido e selos das lojas. É o molde deste projeto.",
    direcao: "Mantenha a estrutura do molde: celular 3D com as telas, ícones 3D arredondados, líquido com o nome da marca, cartão de aprovação, lojas e fecho com o site.",
  },
  {
    id: "liquid-motion",
    categoria: "3d",
    nome: "Liquid Motion",
    fonte: "mg-styles-15",
    resumo: "Formas líquidas que se juntam e se separam, cores da marca escorrendo entre as cenas.",
    direcao: "Faça o líquido (src/Liquido.tsx) ser o fio condutor: ele aparece em quase todas as cenas, faz as transições e revela os textos.",
  },
  {
    id: "showreel-moldura",
    categoria: "produto",
    nome: "Showreel",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Cortes rápidos dentro de uma moldura fixa, contador e marcações de câmera.",
    direcao: "Use uma moldura fixa com cantos marcados, contador de tempo e cortes secos a cada batida. Ritmo rápido.",
  },
  {
    id: "tipografia-cinetica",
    categoria: "tipografia",
    nome: "Tipografia cinética",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Palavras grandes que entram no ritmo da voz, uma de cada vez.",
    direcao: "Conte a história com palavras grandes em Anton que entram no ritmo da fala, uma ou duas por vez, com máscaras e contornos.",
  },
  {
    id: "aurora-vidro",
    categoria: "produto",
    nome: "Aurora",
    fonte: "mg-styles-15",
    resumo: "Luzes suaves desfocadas ao fundo e cartões de vidro por cima.",
    direcao: "Fundo com luzes desfocadas nas cores da marca que se movem devagar; conteúdo em cartões de vidro com borda clara.",
  },
  {
    id: "isometrico",
    categoria: "3d",
    nome: "Isométrico",
    fonte: "mg-styles-15",
    resumo: "Blocos isométricos que montam a cena peça por peça.",
    direcao: "Monte as cenas com blocos isométricos (perspectiva 2.5D) que sobem e se encaixam; o celular fica numa base isométrica.",
  },
  {
    id: "render-3d",
    categoria: "3d",
    nome: "3D Render",
    fonte: "mg-styles-15",
    resumo: "Objetos 3D com luz de estúdio e reflexos, câmera em movimento.",
    direcao: "Dê mais peso ao 3D: câmera que orbita os objetos, luz de estúdio, reflexos e sombras suaves.",
  },
  {
    id: "hud-cyber",
    categoria: "produto",
    nome: "Cyberpunk",
    fonte: "mg-styles-15",
    resumo: "Grade de luz, brilho neon nas cores da marca, varreduras e números de interface.",
    direcao: "Ambiente cyberpunk: grade de luz em perspectiva, brilho neon nas cores da marca, varreduras, glitch e números de interface em JetBrains Mono.",
  },
  {
    id: "bauhaus",
    categoria: "tipografia",
    nome: "Bauhaus",
    fonte: "mg-styles-15",
    resumo: "Círculos, quadrados e faixas de cor chapada em composição forte.",
    direcao: "Use formas geométricas chapadas (círculo, quadrado, faixa) nas cores da marca, compondo cada cena; movimentos secos.",
  },
  {
    id: "colagem",
    categoria: "tipografia",
    nome: "Colagem",
    fonte: "mg-styles-15",
    resumo: "Recortes de papel rasgado, fotos do produto e cor chapada em camadas.",
    direcao: "Monte as cenas como colagem: recortes de papel com borda rasgada, fotos do produto recortadas e blocos de cor da marca que entram em camadas, com leve tremido de stop motion.",
  },
];

export const estiloPorId = (id: string) => ESTILOS.find((e) => e.id === id) ?? ESTILOS[0];

/** Fontes que o vídeo carrega (molde/public/fontes). Nunca fonte com serifa. */
export const FONTES = { titulos: ["Anton", "Inter", "JetBrains Mono"], textos: ["Inter", "JetBrains Mono"] };
