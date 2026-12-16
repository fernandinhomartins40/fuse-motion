// Estilos da galeria. Origem: github.com/motionvideohq/awesome-opus-5-5-motion-design (vídeos) e
// github.com/Vincentwei1021/mg-styles-15 (estilos com prompt). A "direcao" vai para a IA montar as cenas.
// shortcut: lista fixa com 10 estilos; a Fase 2 sincroniza os 483 direto dos repositórios.

export interface Estilo {
  id: string;
  nome: string;
  fonte: string;
  resumo: string;
  direcao: string;
}

export const ESTILOS: Estilo[] = [
  {
    id: "lancamento-app",
    nome: "Lançamento de app",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Celular 3D com as telas do app, ícones 3D, líquido e selos das lojas. É o molde deste projeto.",
    direcao: "Mantenha a estrutura do molde: celular 3D com as telas, ícones 3D arredondados, líquido com o nome da marca, cartão de aprovação, lojas e fecho com o site.",
  },
  {
    id: "liquid-motion",
    nome: "Liquid Motion",
    fonte: "mg-styles-15",
    resumo: "Formas líquidas que se juntam e se separam, cores da marca escorrendo entre as cenas.",
    direcao: "Faça o líquido (src/Liquido.tsx) ser o fio condutor: ele aparece em quase todas as cenas, faz as transições e revela os textos.",
  },
  {
    id: "showreel-moldura",
    nome: "Showreel com moldura",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Cortes rápidos dentro de uma moldura fixa, contador e marcações de câmera.",
    direcao: "Use uma moldura fixa com cantos marcados, contador de tempo e cortes secos a cada batida. Ritmo rápido.",
  },
  {
    id: "tipografia-cinetica",
    nome: "Tipografia cinética",
    fonte: "awesome-opus-5-5-motion-design",
    resumo: "Palavras grandes que entram no ritmo da voz, uma de cada vez.",
    direcao: "Conte a história com palavras grandes em Anton que entram no ritmo da fala, uma ou duas por vez, com máscaras e contornos.",
  },
  {
    id: "aurora-vidro",
    nome: "Aurora e vidro",
    fonte: "mg-styles-15",
    resumo: "Luzes suaves desfocadas ao fundo e cartões de vidro por cima.",
    direcao: "Fundo com luzes desfocadas nas cores da marca que se movem devagar; conteúdo em cartões de vidro com borda clara.",
  },
  {
    id: "isometrico",
    nome: "Isométrico 2.5D",
    fonte: "mg-styles-15",
    resumo: "Blocos isométricos que montam a cena peça por peça.",
    direcao: "Monte as cenas com blocos isométricos (perspectiva 2.5D) que sobem e se encaixam; o celular fica numa base isométrica.",
  },
  {
    id: "render-3d",
    nome: "Render 3D",
    fonte: "mg-styles-15",
    resumo: "Objetos 3D com luz de estúdio e reflexos, câmera em movimento.",
    direcao: "Dê mais peso ao 3D: câmera que orbita os objetos, luz de estúdio, reflexos e sombras suaves.",
  },
  {
    id: "hud-cyber",
    nome: "HUD tecnológico",
    fonte: "mg-styles-15",
    resumo: "Linhas de interface, números e varreduras, como uma tela de controle.",
    direcao: "Adicione camadas de interface: linhas de mira, números que contam, varreduras e textos em JetBrains Mono.",
  },
  {
    id: "bauhaus",
    nome: "Geométrico Bauhaus",
    fonte: "mg-styles-15",
    resumo: "Círculos, quadrados e faixas de cor chapada em composição forte.",
    direcao: "Use formas geométricas chapadas (círculo, quadrado, faixa) nas cores da marca, compondo cada cena; movimentos secos.",
  },
  {
    id: "adesivos",
    nome: "Explicativo com adesivos",
    fonte: "mg-styles-15",
    resumo: "Elementos recortados com borda branca, como adesivos, que pulam na tela.",
    direcao: "Os elementos entram como adesivos com borda branca grossa e sombra, com pulo elástico; tom leve e explicativo.",
  },
];

export const estiloPorId = (id: string) => ESTILOS.find((e) => e.id === id) ?? ESTILOS[0];
