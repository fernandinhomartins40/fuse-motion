// Estúdio: voz -> autor (monta as cenas, arquivo por arquivo) -> revisor. Cada passo vira um evento para a tela,
// que mostra a prévia recarregando a cada arquivo salvo. A conta é sempre a escolhida pelo dono.
import { randomUUID } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { atualizarPrevia, cenaPronta, cenasDoProjeto, numeroDaCena, prepararCenas, videoFeito } from "./cenas.js";
import { arquivosDoDono, atualizarProjeto, gravarJson, imagensDoDono, lerJson, lerProjeto, OFICINA, pastaProjeto, segundosDasFalas, type Projeto } from "./config.js";
import { equipeDe, listarContas, motorDe, type Conta } from "./contas.js";
import { lerChave } from "./chaves.js";
import { clipesQueFaltam, gerarClipe } from "./clipes.js";
import { estiloPorId } from "./estilos.js";
import type { RespostaPermissao } from "./motores/contrato.js";
import { comandoLivre, leituraLivre } from "./permissao.js";
import { fotografar, prepararEstilo, type Fotografada } from "./referencia.js";
import { renderizar } from "./render.js";
import { resumirEntrada } from "./util.js";
import { REGRA_SONS, resumoDosSons, sonsNoProjeto } from "./sons.js";
import { gerarNarracao, VOZ_PADRAO, vozEmDia } from "./voz.js";

export type Agente = "roteiro" | "voz" | "autor" | "imagens" | "clipes" | "revisor" | "render";
export type Evento =
  | { tipo: "etapa"; agente: Agente; status: "trabalhando" | "feito" | "erro"; frase: string }
  | { tipo: "log"; agente: Agente; texto: string; arquivo?: string }
  | { tipo: "mensagem"; agente: Agente | "dono"; texto: string; naFila?: boolean }
  | { tipo: "cena"; n: number; ativa: boolean; pronta: boolean } // a IA está nesta cena; pronta = já tem versão salva
  | { tipo: "plano"; cenas: string[] } // o que o dono vai ver em cada cena, antes de existir
  | { tipo: "legenda"; texto: string } // o texto do post nas redes sociais
  | { tipo: "codigo"; arquivo: string; texto: string } // o fim do arquivo que a IA está escrevendo
  | { tipo: "parcial"; agente: Agente; texto: string }
  | { tipo: "permissao"; id: string; agente: Agente; ferramenta: string; resumo: string }
  | { tipo: "permissaoRespondida"; id: string }
  | { tipo: "render"; quadro: number; total: number }
  | { tipo: "fim"; ok: boolean; erro?: string; video?: string }
  | { tipo: "aoVivo"; trabalhando: boolean }; // fim da repetição do histórico

interface Trabalho {
  abort: AbortController;
  permissoes: Map<string, (r: RespostaPermissao) => void>;
  fila?: string[]; // pedidos do dono feitos no meio do trabalho; só a geração aceita
  liberado?: boolean; // o dono permitiu tudo até o fim deste trabalho
}
const trabalhos = new Map<string, Trabalho>();
const historico = new Map<string, Evento[]>(); // para a tela que abre no meio do trabalho
const ouvintes = new Map<string, Set<(e: Evento) => void>>();
const PASSAGEIROS = new Set(["parcial", "codigo"]);
const arquivoConversa = (id: string) => join(pastaProjeto(id), "conversa.json");

function conversa(id: string): Evento[] {
  let h = historico.get(id);
  if (!h) {
    h = existsSync(arquivoConversa(id)) ? lerJson<Evento[]>(arquivoConversa(id)) : [];
    historico.set(id, h);
  }
  return h;
}

/** Avisos das IAs que chegam em inglês (limite de uso, erro do programa) viram frases do dono. */
export function traduzir(t: string): string {
  const limite = /hit your ([\w-]+) limit.*?resets\s+(\d{1,2})(?::(\d{2}))?\s*([ap]m)/i.exec(t);
  if (limite) {
    const h = (Number(limite[2]) % 12) + (limite[4].toLowerCase() === "pm" ? 12 : 0);
    return `O limite de uso desta conta acabou. Ela volta às ${h}h${limite[3] ?? "00"}. Troque a conta em Contas e equipe ou espere e clique em Continuar.`;
  }
  if (/hit your .*limit|out of usage credits|usage limit reached|rate limit/i.test(t)) return "O limite de uso desta conta acabou. Troque a conta em Contas e equipe ou espere e clique em Continuar.";
  return t.replace(/^(Erro:\s*)?Claude Code returned an error result:\s*/i, "");
}

function emitir(id: string, e: Evento) {
  if (e.tipo === "mensagem") e = { ...e, texto: traduzir(e.texto) };
  else if (e.tipo === "etapa") e = { ...e, frase: traduzir(e.frase) };
  else if (e.tipo === "fim" && e.erro) e = { ...e, erro: traduzir(e.erro) };
  if (!PASSAGEIROS.has(e.tipo)) {
    const h = conversa(id);
    h.push(e);
    if (h.length > 800) h.splice(0, h.length - 600);
    if (e.tipo === "fim") gravarJson(arquivoConversa(id), h);
  }
  for (const f of ouvintes.get(id) ?? []) f(e);
}

export function ouvir(id: string, f: (e: Evento) => void): () => void {
  for (const e of conversa(id)) f(e);
  f({ tipo: "aoVivo", trabalhando: trabalhos.has(id) });
  const s = ouvintes.get(id) ?? new Set();
  s.add(f);
  ouvintes.set(id, s);
  return () => s.delete(f);
}

/** Pedido do dono no meio da geração: entra na fila do mesmo trabalho. false = este trabalho não aceita pedidos. */
export function pedirDepois(id: string, texto: string): boolean {
  const fila = trabalhos.get(id)?.fila;
  if (!fila) return false;
  fila.push(texto);
  emitir(id, { tipo: "mensagem", agente: "dono", texto, naFila: true });
  return true;
}

export const trabalhando = (id: string) => trabalhos.has(id);
export const parar = (id: string) => trabalhos.get(id)?.abort.abort();

/** todos: libera também os próximos pedidos deste trabalho (só até ele terminar). */
export function responderPermissao(id: string, pedido: string, r: RespostaPermissao, todos = false): boolean {
  const t = trabalhos.get(id);
  const f = t?.permissoes.get(pedido);
  if (!t || !f) return false;
  if (todos && r.permitir) {
    t.liberado = true;
    for (const outro of [...t.permissoes.values()]) outro(r);
  } else f(r);
  return true;
}

const arquivoDa = (entrada: unknown): string | undefined => {
  const e = entrada as Record<string, unknown> | undefined;
  const p = e?.file_path ?? (Array.isArray(e?.arquivos) ? e.arquivos[0] : undefined);
  return typeof p === "string" ? p : undefined;
};

/** O que roda sem pedir permissão (permissao.ts): dito à IA para o trabalho não parar à espera do dono. */
/** O dono não programa: ele lê a conversa como se fosse com um diretor de arte. */
const FALA_COM_O_DONO =
  "- Quando escrever para o dono, use português simples, frases curtas, como um diretor de arte falando com o cliente: diga o que aparece na tela (ex.: \"Coloquei o título grande na cor da marca\"). Nunca cite arquivo, código, componente, função, pasta nem termo técnico.";
const REGRAS_DE_TRABALHO =
  "- Grave arquivos só com a ferramenta de edição. No terminal, use só comandos simples de leitura dentro desta pasta (Get-Content, Get-ChildItem, rg), sem variáveis, blocos { } nem redirecionamento: outros comandos são recusados. Se um for recusado, siga por outro caminho sem perguntar ao dono.";

const O_QUE_E = { tela: "tela do app ou do site", produto: "produto", foto: "foto" } as const;
/** As imagens do dono, cada uma com o que ele disse que é. */
const listaDeImagens = (p: Projeto) => imagensDoDono(p).map((i) => `public/telas/${i.nome}${i.tipo ? ` (${O_QUE_E[i.tipo]})` : ""}`).join(", ");

/** Quadros que cada cena precisa durar para a fala caber (a mesma conta de molde/src/tempos.ts). */
const quadrosDaFala = (seg: number | undefined) => Math.ceil((seg ?? 0) * 30) + 16;

function promptAutor(p: Projeto, material: { codigo: boolean; quadros: string[] }, comImagens: boolean, comClipes: boolean): string {
  const estilo = estiloPorId(p.estilo), pasta = pastaProjeto(p.id);
  const gravados = existsSync(join(pasta, "videos.json")) ? lerJson<{ arquivo: string; segundos: number; fala?: unknown[]; quadros?: string[] }[]>(join(pasta, "videos.json")) : [];
  const logo = arquivosDoDono(p.id, "marca"), telas = arquivosDoDono(p.id, "telas");
  const segundos = segundosDasFalas(p.id), n = p.roteiro.falas.length;
  return [
    `Você é um motion designer sênior, de estúdio premiado. Crie este vídeo vertical (1080x1920, 30 quadros por segundo) em Remotion. A pasta atual é o projeto do vídeo. O resultado precisa parecer feito por um estúdio: o dono vai vender com ele.`,
    ``,
    `# O cliente`,
    `- Marca: ${p.marca.nome}. Site: ${p.marca.site || "(não tem; não invente)"}.`,
    p.roteiro.pedido ? `- O que o dono pediu para este vídeo: ${p.roteiro.pedido}` : "",
    p.marca.sobre ? `- O que a marca faz: ${p.marca.sobre}` : "",
    p.marca.regras ? `- Regras da marca: ${p.marca.regras}` : "",
    `- Cores (objeto C de src/tema.ts): principal ${p.marca.cores.principal}, clara ${p.marca.cores.clara}, escura ${p.marca.cores.escura}, fundo ${p.marca.cores.fundo}. Fontes: títulos em ${p.marca.fontes.titulos}, textos em ${p.marca.fontes.textos}. Nunca fonte com serifa.`,
    logo.length
      ? `- Logo enviada pelo dono: ${logo.map((x) => `public/marca/${x}`).join(", ")}. Use o arquivo, nunca redesenhe: <Marca /> de src/motion.tsx já mostra a logo. Ela aparece grande no fecho.`
      : `- O dono não enviou logo: <Marca /> de src/motion.tsx mostra a sigla. Não invente um símbolo.`,
    telas.length
      ? `- Imagens enviadas pelo dono: ${listaDeImagens(p)}. ABRA cada uma antes de planejar, entenda o que é e o que mostra e USE TODAS com destaque, na cena em que combinam com a fala, com <Img src={staticFile('telas/ARQUIVO')} />, sem esticar nem cortar o que importa. Tela de app vai dentro de um celular (src/exemplos/Celular.tsx já usa as telas do dono), na cena em que a fala cita o que ela mostra; foto e produto entram com moldura, recorte, profundidade e movimento de câmera.`
      : `- O dono não enviou imagens. Se precisar mostrar o produto, desenhe uma interface ou um objeto crível, com o conteúdo que este cliente teria.`,
    ``,
    `# O estilo: ${estilo.nome}`,
    estilo.direcao,
    material.codigo
      ? `- src/estilo/referencia.tsx é a animação original deste estilo, um vídeo completo de 6 segundos feito por um diretor de motion, já nas cores e fontes do cliente. É o seu nível mínimo de qualidade e a sua fonte de técnica. Leia inteira e TRAGA para as cenas as técnicas, os materiais, as luzes, as curvas, os tempos e as transições dela: copie os trechos e adapte o conteúdo. Não importe de src/estilo, não repita os textos dela e troque as cores escritas nela que não forem da marca por tons da marca (mistura() de src/motion.tsx) ou neutros.`
      : "",
    material.quadros.length ? `- estilo/${material.quadros[0]} a estilo/${material.quadros.at(-1)} são fotos do vídeo deste estilo, em ordem (as cores verdes ali são de outra marca). ABRA todas: quem conhece o estilo tem de reconhecer o seu vídeo ao lado delas.` : "",
    `- O estilo manda no visual, no movimento e nas transições. A marca manda nas cores, nas fontes e no conteúdo. A cor principal aparece em toda cena.`,
    ``,
    `# O roteiro: uma fala por cena`,
    ...p.roteiro.falas.map((x, i) => `  ${i + 1}. "${x}" (a fala ocupa ${quadrosDaFala(segundos[i])} quadros)`),
    ``,
    `# Como trabalhar`,
    `1. Leia e olhe tudo de uma vez, em paralelo: ${[material.codigo ? "src/estilo/referencia.tsx" : "", "src/motion.tsx (biblioteca de movimento: mola, v, Tela, Meio, Svg, De, cabe, tintaSobre, mistura, Marca, Nome, Site, Grao)", "src/tempos.ts", material.quadros.length ? "as fotos do estilo" : "", logo.length + telas.length ? "as imagens do dono" : ""].filter(Boolean).join(", ")}. src/ui.tsx e src/exemplos têm mais peças, se precisar.`,
    `2. O plano: para cada fala, UMA ideia visual que mostra o que ela diz (uma ação, uma transformação, um objeto, uma metáfora), não só o texto escrito na tela.`,
    `3. O app pede uma cena de cada vez, de src/cenas/cena-1.tsx a src/cenas/cena-${n}.tsx. Grave cada uma COMPLETA e animada numa gravação só, trocando o rascunho inteiro: o app mostra ao dono a cena sendo montada assim que você grava. Peças usadas em mais de uma cena ficam em src/pecas.tsx.`,
    `4. No fim o app fotografa as cenas e devolve as fotos para você conferir.`,
    ``,
    `# O nível de qualidade de cada cena`,
    `- Camadas: fundo vivo (luz, forma ou textura em movimento), um elemento principal grande, o texto e detalhes de apoio. Profundidade com escala, sombra, sobreposição e desfoque. Nada de texto sozinho no meio de um degradê.`,
    `- Composição: o principal ocupa de 60 a 95% da largura. Nada essencial nos 150 px de cima nem nos 240 px de baixo (os botões do Reels e do TikTok cobrem). Margem de 70 px dos lados.`,
    `- Movimento: cada peça entra com mola ou curva, escalonada (3 a 6 quadros entre elas), continua viva depois (deriva, respiração, giro leve, câmera) e sai ou se transforma. Acontece algo novo a cada 12 a 20 quadros; nenhum trecho fica parado. Só aparecer e sumir (opacidade) não vale como animação, e duas cenas seguidas não entram do mesmo jeito.`,
    `- Ritmo: a ação principal bate na palavra forte da fala. O primeiro segundo da cena 1 já prende, com movimento grande e contraste; nunca comece com a tela vazia.`,
    `- Texto: de 1 a 6 palavras por vez, nunca a fala inteira. Título de 130 px para cima (use cabe()), apoio de 44 px para cima, palavra-chave em destaque por cor ou tamanho. Texto sobre cor chapada usa tintaSobre(cor). Nada cortado, nada em cima de texto.`,
    `- Transição: os últimos 8 a 12 quadros levam para a cena seguinte (a forma cresce e vira o fundo, a câmera atravessa, o corte é na batida), como na referência.`,
    `- Fecho: a última cena termina com a marca${p.marca.site ? ", o site" : ""} e a chamada, parados e legíveis por pelo menos 45 quadros, com uma luz ou detalhe ainda vivo.`,
    `- Som, da biblioteca CC0 do Fusemotion (a lista inteira, com descrição e duração, está em sons.json): em src/sons.ts escolha a TRILHA que combina com o estilo, a marca e o ritmo do roteiro (nunca deixe a padrão 'trilha.wav') e o CORTE entre cenas (um whoosh ou uma transição; '' num estilo calmo). Nas cenas, efeito em cada movimento que importa: whoosh quando algo atravessa a tela, clique e toque na interface do celular, subida antes de uma revelação, impacto quando o título ou o logo bate, vinheta no fecho. Escreva 'biblioteca/<id>.mp3' (o app copia o arquivo sozinho: não baixe nem procure nada). Varie de cena para cena, no máximo 3 efeitos por cena, volume entre 0.2 e 0.7.\n${resumoDosSons()}`,
    `- Proibido: emoji, ícone genérico enfileirado, cartão branco com sombra sem função, número ou prova que o dono não deu, texto de exemplo, e o mesmo desenho em todas as cenas.`,
    ``,
    `# Regras técnicas`,
    `- Cada src/cenas/cena-N.tsx exporta: a cena (export default, sem props, usa useCurrentFrame()), nome (curto, ex.: "Abertura"), minimo (quadros que o desenho precisa, no mínimo o que a fala ocupa; a cena dura o maior dos dois) e efeitos: [[quadro, 'biblioteca/clique-3.mp3', 0.4]]. O tipo está em src/tempos.ts.`,
    `- src/cenas/index.ts e src/Video.tsx já juntam cenas, falas, trilha e som de corte: não mude (a trilha e o corte se escolhem em src/sons.ts). O que fica por cima do vídeo inteiro vai em src/camada.tsx; tire dele o que não for deste estilo.`,
    `- Só Remotion, React, three e @react-three/fiber (3D dentro de ThreeCanvas de @remotion/three). Todo movimento sai do quadro atual: nada de CSS animation, setTimeout ou Math.random (use r() ou random()).`,
    `- As peças de src/exemplos são de um app fictício: aproveite a técnica e troque todo texto. Se o cliente não tem app, não mostre celular nem selo de loja.`,
    comImagens
      ? `- Quando uma cena pedir uma imagem que não dá para fazer bem com código (produto, objeto realista, personagem, ilustração detalhada), não desenhe: acrescente o pedido em imagens.json, uma lista [{"arquivo": "nome-curto.png", "descricao": "o que a imagem mostra, material, luz, ângulo e as cores da marca, em detalhes"}], e use <Imagem nome="nome-curto.png" style={...} /> de src/imagem.tsx. Outra IA gera o PNG sem fundo e ele aparece sozinho. No máximo 6.`
      : `- Faça tudo com código, com as imagens e a logo enviadas. Não use imagem da internet.`,
    gravados.length
      ? [
          `- O dono gravou ${gravados.length === 1 ? "um vídeo" : `${gravados.length} vídeos`} (public/videos: ${gravados.map((g) => `${g.arquivo}, ${g.segundos} s`).join("; ")}). Eles são o centro deste vídeo: a fala e a imagem são dele, o seu trabalho é cortar e pôr o motion por cima.`,
          `  Em videos.json está a fala de cada vídeo com o segundo em que cada frase começa e termina${gravados.some((g) => g.fala) ? "" : " (sem a fala, porque o modelo de voz não está baixado: corte pela duração e pelos começos e fins mortos)"}. Use para cortar pausas longas, erros, repetições, "é…", "tipo" e os começos e fins sem fala.`,
          `  Em cada cena use <OffthreadVideo src={staticFile('videos/ARQUIVO')} trimBefore={quadro inicial} trimAfter={quadro final} /> com o som ligado (30 quadros por segundo), cobrindo a tela (objectFit cover). Cada fala do roteiro vira um trecho do vídeo; o minimo da cena é a duração do trecho em quadros.`,
          `  Antes de montar, olhe as fotos de cada vídeo (pasta quadros: começo, meio e fim) para ver onde está a pessoa e o que aparece.`,
          `  Por cima: legenda grande das palavras ditas no ritmo da fala, títulos curtos, a marca, setas e destaques, zoom suave nos momentos fortes e transição em cada corte para o pulo não aparecer. Nunca tampe o rosto da pessoa com texto. Legenda sempre legível sobre qualquer fundo: texto claro com contorno escuro grosso, ou dentro de uma caixa na cor da marca.`,
        ].join("\n")
      : "",
    comClipes
      ? `- Quando uma cena pedir filmagem de verdade (pessoa, lugar, produto em uso, movimento real) que não dá para animar com código, peça um clipe: acrescente em clipes.json uma lista [{"arquivo": "nome-curto.mp4", "descricao": "o que acontece, enquadramento, câmera e luz", "segundos": de 3 a 15}] e use <Clipe nome="nome-curto.mp4" style={...} /> de src/clipe.tsx dentro de uma <Sequence>. O clipe chega vertical e sem som. No máximo 3 clipes no vídeo, porque cada um custa saldo do dono; o motion por cima (textos, marca, transições) continua sendo seu.`
      : "",
    REGRAS_DE_TRABALHO,
    FALA_COM_O_DONO,
    `- Não mexa em node_modules, versoes, revisao, estilo, fuse-motion.json, conversa.json, roteiro.json nem em public/audio.`,
    `- ${REGRA_DO_APP}`,
  ]
    .filter((l) => l !== "")
    .join("\n")
    .replace(/\n# /g, "\n\n# ");
}

/** A IA olha as fotos das cenas prontas ao lado das do estilo e conserta o que não está no nível. */
function promptRevisao(p: Projeto, fotos: Fotografada[], quadros: string[]): string {
  const telas = arquivosDoDono(p.id, "telas");
  return [
    `O app fotografou as cenas prontas deste vídeo (pasta revisao). Em cada cena, da foto 1 à 4: entrada, dois momentos do meio e perto do fim.`,
    ...fotos.map((c) => `- Cena ${c.cena} (${c.total} quadros): ${c.fotos.map((x) => `revisao/${x.nome} (quadro ${x.quadro})`).join(", ") || "sem foto"}${c.erro ? `. A CENA QUEBROU: ${c.erro}` : ""}`),
    `Abra TODAS as fotos${quadros.length ? ` e as do estilo (estilo/${quadros[0]} a estilo/${quadros.at(-1)})` : ""}, em paralelo, e julgue como um diretor de arte exigente. Conserte nas cenas tudo o que falhar:`,
    `1. Cena quebrada, tela vazia ou quase vazia, elemento fora do lugar, imagem que não aparece, esticada ou cortada.`,
    `2. Texto cortado, ilegível, pequeno, em cima de outro texto ou sem contraste. Nome da marca e site exatamente: ${p.marca.nome}${p.marca.site ? `, ${p.marca.site}` : ""}.`,
    `3. Estilo: posta ao lado das fotos do estilo ${estiloPorId(p.estilo).nome}, a cena parece do mesmo estilo e do mesmo nível? Se está mais simples, refaça com a técnica de src/estilo/referencia.tsx.`,
    `4. Movimento: se duas fotos seguidas da mesma cena são quase iguais, falta animação naquele trecho.`,
    `5. Cores da marca em toda cena; só fontes da marca.`,
    telas.length ? `6. Todas as imagens do dono aparecem com destaque: ${telas.join(", ")}.` : "",
    `Depois rode \`node ../node_modules/typescript/bin/tsc --noEmit -p .\` e corrija os erros. Mexa só no que precisa.`,
    REGRAS_DE_TRABALHO,
    FALA_COM_O_DONO,
    `Responda com uma lista curta do que melhorou, em palavras do dono.`,
  ].filter(Boolean).join("\n");
}

/** Pedido ao ChatGPT para gerar as imagens que faltam (imagens.json). Sempre PNG, qualidade alta e sem fundo. */
const promptImagens = (faltam: { arquivo: string; descricao: string }[]) =>
  [
    `Gere estas imagens para um vídeo vertical com a sua ferramenta de gerar imagens. Regras para todas: PNG, qualidade alta, fundo transparente (só o objeto, recortado, sem fundo nem sombra de chão), sem nenhum texto escrito dentro da imagem.`,
    ...faltam.map((i) => `- public/imagens/${i.arquivo}: ${i.descricao}`),
    `Salve cada uma exatamente no caminho indicado, copiando o PNG gerado com um comando só por imagem: Copy-Item -LiteralPath '<arquivo gerado>' -Destination 'public/imagens/<nome>.png'. Não mexa em nenhum outro arquivo.`,
    FALA_COM_O_DONO,
  ].join("\n");

const fotosDoEstilo = (id: string) => {
  const dir = join(pastaProjeto(id), "estilo");
  return existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(".jpg")).sort() : [];
};

/** Imagens pedidas pela animação que ainda não existem. Nome de arquivo conferido: vira caminho. */
export function imagensQueFaltam(pasta: string): { arquivo: string; descricao: string }[] {
  const arquivo = join(pasta, "imagens.json");
  if (!existsSync(arquivo)) return [];
  let lista: unknown;
  try {
    lista = lerJson(arquivo);
  } catch {
    return [];
  }
  return (Array.isArray(lista) ? lista : [])
    .filter((i): i is { arquivo: string; descricao: string } => /^[\w-]{1,60}\.png$/.test(i?.arquivo) && typeof i?.descricao === "string" && i.descricao.trim() !== "")
    .filter((i) => !existsSync(join(pasta, "public", "imagens", i.arquivo)))
    .slice(0, 6);
}

/**
 * O que a IA pede ao app e só o app faz (a IA não recebe chave): falas, voz, nome e site. Ela grava PEDIDO_AO_APP na pasta
 * do vídeo; o app confere, aplica no projeto e apaga o arquivo. Devolve o que mudou e o que ficou de fora, para a IA saber.
 */
export const PEDIDO_AO_APP = "pedido-ao-app.json";
const REGRA_DO_APP = `Narração, falas, nome e site: quem gera a voz é o app; você não recebe chave nem chama serviço de voz (não procure). Quando o dono pedir narração, outra voz, outra fala, outro nome ou site, grave ${PEDIDO_AO_APP} na pasta do vídeo com só o que muda: {"falas": [uma por cena, na mesma quantidade de cenas], "voz": "elevenlabs" | "openai" | "nenhuma", "nome": "...", "site": "..."}. Fala é o texto que a voz diz: escreva como se fala. Quando o seu turno acabar, o app aplica, gera a narração e te chama de novo para acertar as cenas. A legenda do post nas redes fica em legenda.txt (até 280 caracteres, emoji conta 2, de 3 a 5 hashtags): se o dono pedir outra, reescreva esse arquivo.`;
export function aplicarPedidoAoApp(id: string): { mudou: string[]; recusado: string[] } | undefined {
  const arquivo = join(pastaProjeto(id), PEDIDO_AO_APP);
  const p = lerProjeto(id);
  if (!p || !existsSync(arquivo)) return undefined;
  const mudou: string[] = [], recusado: string[] = [];
  let pedido: { falas?: unknown; voz?: unknown; vozId?: unknown; nome?: unknown; site?: unknown };
  try {
    pedido = JSON.parse(readFileSync(arquivo, "utf8"));
  } catch {
    pedido = {};
    recusado.push(`${PEDIDO_AO_APP} não é um JSON válido`);
  }
  rmSync(arquivo, { force: true });
  const texto = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : undefined);
  const campos: Partial<Projeto> = {};
  if (pedido.falas !== undefined) {
    const falas = Array.isArray(pedido.falas) ? pedido.falas.map((f) => texto(f, 400)) : [];
    if (falas.length === p.roteiro.falas.length && falas.every(Boolean)) {
      campos.roteiro = { ...p.roteiro, falas: falas as string[] };
      mudou.push("as falas");
    } else recusado.push(`as falas: mande exatamente ${p.roteiro.falas.length}, uma por cena, nenhuma vazia`);
  }
  if (pedido.voz !== undefined) {
    const provedor = pedido.voz;
    if (provedor !== "elevenlabs" && provedor !== "openai" && provedor !== "nenhuma") recusado.push('a voz: use "elevenlabs", "openai" ou "nenhuma"');
    else if (provedor !== "nenhuma" && !lerChave(provedor)) recusado.push(`a voz: o dono ainda não colocou a chave da ${provedor === "openai" ? "OpenAI" : "ElevenLabs"} (Contas e equipe)`);
    else {
      campos.voz = { provedor, vozId: provedor === "nenhuma" ? "" : (texto(pedido.vozId, 60) ?? (provedor === p.voz.provedor ? p.voz.vozId : "") ?? "") || VOZ_PADRAO[provedor] };
      mudou.push(provedor === "nenhuma" ? "sem narração" : `a voz (${provedor === "openai" ? "OpenAI" : "ElevenLabs"})`);
    }
  }
  const nome = texto(pedido.nome, 80), site = texto(pedido.site, 120);
  if (nome || site) {
    campos.marca = { ...p.marca, ...(nome && { nome }), ...(site && { site }) };
    mudou.push(nome && site ? "o nome e o site" : nome ? "o nome" : "o site");
  }
  if (Object.keys(campos).length) atualizarProjeto(id, campos);
  return { mudou, recusado };
}

/** O MP4 vai para a pasta Vídeos do Windows (Vídeos > Fusemotion), com o nome do vídeo: o dono acha sem procurar. */
export function salvarEmVideos(nome: string, mp4: string, pasta = join(homedir(), "Videos", "Fusemotion")): string {
  mkdirSync(pasta, { recursive: true });
  const destino = join(pasta, `${nome.replace(/[<>:"/\\|?*\x00-\x1f]/g, "").trim() || "video"}.mp4`);
  copyFileSync(mp4, destino);
  rmSync(mp4, { force: true });
  return destino;
}

/** Cabe em todas as redes: o X corta em 280 (emoji conta 2), e é o menor de todos. */
export const LIMITE_LEGENDA = 280;
export const tamanhoLegenda = (t: string) => [...t].reduce((n, c) => n + (c.codePointAt(0)! > 0xffff ? 2 : 1), 0);
/** O que falta numa legenda de rede social; vazio = boa. */
export function problemasDaLegenda(t: string): string[] {
  const hashtags = t.match(/#[\p{L}\p{N}_]+/gu) ?? [];
  return [
    !t.trim() && "está vazia",
    tamanhoLegenda(t) > LIMITE_LEGENDA && `tem ${tamanhoLegenda(t)} caracteres (o máximo é ${LIMITE_LEGENDA}, emoji conta 2)`,
    (hashtags.length < 3 || hashtags.length > 5) && `tem ${hashtags.length} hashtags (use de 3 a 5)`,
    !/\p{Extended_Pictographic}/u.test(t) && "não tem emoji",
  ].filter((x): x is string => !!x);
}

const LEGENDA = "legenda.txt";
/** Depois da revisão a IA, que conhece o vídeo, escreve a legenda do post; o app confere o tamanho e pede de novo uma vez. */
async function escreverLegenda(p: Projeto, agente: "autor" | "revisor", conta: Conta, t: Trabalho): Promise<void> {
  const arquivo = join(pastaProjeto(p.id), LEGENDA);
  emitir(p.id, { tipo: "etapa", agente: "revisor", status: "trabalhando", frase: "Escrevendo a legenda para as redes…" });
  const pedido = `Grave ${LEGENDA} na pasta do vídeo com a legenda do post para Instagram, TikTok, Reels, Shorts, Facebook, LinkedIn e X: a mesma serve para todas. Em português do Brasil, no tom da marca ${p.marca.nome}${p.marca.site ? ` (site ${p.marca.site})` : ""}. Primeira linha que prende (é o que aparece antes do "mais"), uma frase com o benefício, uma chamada para ação clara, de 2 a 4 emojis que combinem e no fim de 3 a 5 hashtags (a da marca, a do ramo e as da cidade ou do público, se o roteiro disser). No máximo ${LIMITE_LEGENDA} caracteres contando tudo (emoji conta 2), sem promessa nem número que o dono não deu. Só a legenda no arquivo, sem aspas nem explicação.`;
  await turno(p, agente, conta, pedido, t, "revisor", "medium");
  let texto = existsSync(arquivo) ? readFileSync(arquivo, "utf8").trim() : "";
  const problemas = problemasDaLegenda(texto);
  if (problemas.length) {
    await turno(p, agente, conta, `A legenda em ${LEGENDA} ${problemas.join(", ")}. Reescreva o arquivo corrigindo isso.`, t, "revisor", "medium");
    texto = existsSync(arquivo) ? readFileSync(arquivo, "utf8").trim() : "";
  }
  atualizarProjeto(p.id, { legenda: texto });
  emitir(p.id, { tipo: "legenda", texto });
  emitir(p.id, { tipo: "etapa", agente: "revisor", status: "feito", frase: problemasDaLegenda(texto).length ? "Legenda escrita (confira o tamanho)" : "Legenda pronta para as redes" });
}

/** As linhas "1. …" da resposta, uma por cena. Cena sem linha fica vazia. */
export function lerPlano(resposta: string, cenas: number): string[] {
  const plano = Array.from({ length: cenas }, () => "");
  for (const m of resposta.matchAll(/^[\s*#-]*(?:cena\s*)?(\d{1,2})\s*[.):–-]\s*(.+)$/gim)) if (Number(m[1]) <= cenas && Number(m[1]) > 0) plano[Number(m[1]) - 1] = m[2].replace(/\*\*|`/g, "").trim().slice(0, 300);
  return plano;
}

/** agente = de quem é a conversa; falaComo = o nome que o dono vê (a revisão continua a conversa da animação). */
async function turno(p: Projeto, agente: "roteiro" | "autor" | "imagens" | "revisor", conta: Conta, texto: string, t: Trabalho, falaComo: Agente = agente, esforco?: string): Promise<string> {
  const pasta = pastaProjeto(p.id);
  let cena: number | undefined;
  const naCena = (arquivo: string) => {
    const n = numeroDaCena(arquivo);
    if (!n || n === cena) return;
    if (cena) emitir(p.id, { tipo: "cena", n: cena, ativa: false, pronta: cenaPronta(p.id, cena) });
    cena = n;
    emitir(p.id, { tipo: "cena", n, ativa: true, pronta: cenaPronta(p.id, n) });
  };
  let ultima = ""; // o último texto da IA
  const recusados = new Set<string>();
  const escritas = new Map<string, string>(); // ferramenta em andamento -> arquivo
  const r = await motorDe(conta).executarTurno({
    texto,
    pasta,
    sessaoId: ((agente === "autor" || agente === "roteiro") && p.sessoes?.[`${agente}:${conta.id}`]) || undefined,
    conta,
    ...(esforco && conta.provedor === "claude" && { esforco }),
    sinal: t.abort.signal,
    eventos: {
      sessao: (s) => {
        if (agente === "autor" || agente === "roteiro") p.sessoes = { ...p.sessoes, [`${agente}:${conta.id}`]: s };
      },
      texto: (tx) => emitir(p.id, { tipo: "mensagem", agente: falaComo, texto: (ultima = tx) }),
      parcial: (tx) => emitir(p.id, { tipo: "parcial", agente: falaComo, texto: tx }),
      escrevendo: (arquivo, tx) => {
        naCena(arquivo);
        emitir(p.id, { tipo: "codigo", arquivo: basename(arquivo), texto: tx.slice(-1600) });
      },
      ferramenta: (nome, entrada, idUso) => {
        const arquivo = arquivoDa(entrada);
        if (arquivo && /write|edit|patch/i.test(nome)) {
          naCena(arquivo);
          if (idUso) escritas.set(idUso, arquivo);
        }
        // O Antigravity não manda o texto enquanto escreve: o conteúdo novo vem na edição, e os cursores leem dali.
        const novo = (entrada as { diffs?: { newText?: string; path?: string }[] } | undefined)?.diffs?.[0];
        if (novo?.newText) {
          naCena(novo.path ?? arquivo ?? "");
          emitir(p.id, { tipo: "codigo", arquivo: basename(novo.path ?? arquivo ?? ""), texto: novo.newText.slice(-1600) });
        }
        emitir(p.id, { tipo: "log", agente: falaComo, texto: `${nome} · ${resumirEntrada(entrada)}`, arquivo: arquivo && basename(arquivo) });
      },
      resultado: (idUso) => {
        // Som da biblioteca escrito agora: o arquivo chega na prévia sem esperar o fim do turno.
        if (escritas.has(idUso)) void sonsNoProjeto(pasta).catch((e) => emitir(p.id, { tipo: "log", agente: falaComo, texto: `som · ${(e as Error).message}` }));
        const n = numeroDaCena(escritas.get(idUso) ?? "");
        if (n && escritas.delete(idUso)) emitir(p.id, { tipo: "cena", n, ativa: n === cena, pronta: cenaPronta(p.id, n) });
      },
      pedirPermissao: (pedido, sinal) =>
        new Promise((ok) => {
          const geradas = agente === "imagens" ? join(conta.pasta, "generated_images") : undefined;
          if (t.liberado || (pedido.comando && comandoLivre(pasta, pedido.comando, pedido.pastaComando, geradas))) return ok({ permitir: true });
          if (pedido.leitura && leituraLivre(pedido.leitura, [pasta, join(OFICINA, "node_modules")])) return ok({ permitir: true });
          // Primeiro a IA tenta de outro jeito; o dono só é chamado se ela insistir no mesmo comando.
          if (pedido.comando && !recusados.has(pedido.comando)) {
            recusados.add(pedido.comando);
            emitir(p.id, { tipo: "log", agente: falaComo, texto: `recusado sem perguntar · ${pedido.resumo}` });
            return ok({ permitir: false, motivo: "Este comando não é liberado. Leia e procure com as ferramentas de leitura ou com Get-Content, Get-ChildItem e rg simples dentro desta pasta, e siga o trabalho." });
          }
          const id = randomUUID();
          const fim = (r: RespostaPermissao) => {
            t.permissoes.delete(id);
            emitir(p.id, { tipo: "permissaoRespondida", id });
            ok(r);
          };
          t.permissoes.set(id, fim);
          sinal.addEventListener("abort", () => fim({ permitir: false }), { once: true });
          emitir(p.id, { tipo: "permissao", id, agente: falaComo, ferramenta: pedido.ferramenta, resumo: pedido.resumo });
        }),
      limite: (info) => {
        if (info.recusado) emitir(p.id, { tipo: "mensagem", agente: falaComo, texto: "O limite da conta acabou. O trabalho para aqui e continua na mesma conta depois." });
      },
    },
  });
  if (cena) emitir(p.id, { tipo: "cena", n: cena, ativa: false, pronta: cenaPronta(p.id, cena) });
  // A IA reescreveu a legenda a pedido do dono: o app guarda e mostra.
  const legenda = existsSync(join(pasta, LEGENDA)) ? readFileSync(join(pasta, LEGENDA), "utf8").trim() : "";
  if (legenda && legenda !== lerProjeto(p.id)?.legenda) {
    atualizarProjeto(p.id, { legenda });
    emitir(p.id, { tipo: "legenda", texto: legenda });
  }
  const semSom = await sonsNoProjeto(pasta).catch((e) => (emitir(p.id, { tipo: "log", agente: falaComo, texto: `som · ${(e as Error).message}` }), []));
  if (semSom.length) emitir(p.id, { tipo: "log", agente: falaComo, texto: `sons fora da biblioteca · ${semSom.join(", ")}` });
  // Mesmo parado no meio, o próximo pedido continua a conversa. No roteiro quem grava é ajustarRoteiro: gravar o projeto
  // aqui regravava roteiro.json com as falas antigas, por cima do que a IA acabou de escrever.
  if (agente !== "roteiro") atualizarProjeto(p.id, { sessoes: p.sessoes });
  if (!r.ok) throw new Error(r.erro ?? "A IA parou com erro.");
  return ultima;
}

/** Gera o vídeo inteiro (ajuste = só um turno do autor com o pedido). Não lança: tudo vira evento. */
export async function gerar(id: string, pedido?: string): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  // Vídeo que nunca ficou pronto (deu erro no começo): a mensagem do dono começa o vídeo do zero, com conversa nova.
  // Vídeo de versão antiga parado no meio também recomeça: o molde dele não tem as peças que a IA usa hoje.
  const antigo = !existsSync(join(pastaProjeto(id), "src", "motion.tsx"));
  const ajuste = pedido && videoFeito(id) && !(antigo && cenasDoProjeto(id).some((pronta) => !pronta)) ? pedido : undefined;
  const fila: string[] = [];
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map(), fila };
  trabalhos.set(id, t);
  if (!ajuste) historico.set(id, []);
  else atualizarPrevia(id);
  await sonsNoProjeto(pastaProjeto(id)).catch(() => []); // sons.json antes do primeiro turno: a IA escolhe por ele
  if (pedido) emitir(id, { tipo: "mensagem", agente: "dono", texto: pedido });
  let atual: Agente = ajuste ? "autor" : "voz";
  try {
    const contas = listarContas();
    const equipe = equipeDe(p);
    const autor = contas.find((c) => c.id === equipe.autor);
    const revisor = contas.find((c) => c.id === equipe.revisor);
    const deImagens = contas.find((c) => c.id === equipe.imagens && c.provedor === "codex" && c.logado);
    if (!autor) throw new Error("Escolha a conta da animação em Contas e equipe.");
    if (!autor.logado) throw new Error(`A conta ${autor.nome} está sem login. Entre de novo em Contas e equipe.`);
    const atender = async () => {
      for (let texto = fila.shift(); texto !== undefined; texto = fila.shift()) {
        atual = "autor";
        emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: "Fazendo o seu pedido…" });
        await turno(p, "autor", autor, texto, t);
        emitir(id, { tipo: "etapa", agente: "autor", status: "feito", frase: "Pedido feito" });
      }
    };
    const faltavam = !!ajuste && cenasDoProjeto(id).some((pronta) => !pronta); // "continuar": no fim também confere
    // Com vídeo gravado, a voz é a da pessoa no vídeo: a narração por cima ficaria duplicada.
    const comGravado = existsSync(join(pastaProjeto(id), "videos.json")) && lerJson<unknown[]>(join(pastaProjeto(id), "videos.json")).length > 0;
    const narrarDe = (q: Projeto): Projeto => (comGravado ? { ...q, voz: { provedor: "nenhuma", vozId: "" } } : q);
    const narrar = narrarDe(p);
    // A IA não gera voz: quem gera é o app, com a voz e as falas do passo Roteiro e voz. Mudou algo lá depois do vídeo
    // pronto: a narração é refeita antes do pedido, sem refazer as cenas (elas esticam sozinhas pela duração da fala).
    let vozNova = false;
    if (ajuste && !vozEmDia(narrar)) {
      emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: narrar.voz.provedor === "nenhuma" ? "Tirando a narração…" : "Gerando a narração com a voz escolhida…" });
      await gerarNarracao(narrar, (i, tx) => emitir(id, { tipo: "log", agente: "voz", texto: `fala ${i + 1}: ${tx}` }));
      vozNova = true;
      if (t.abort.signal.aborted) throw new Error("Parado.");
    }
    if (!ajuste) {
      emitir(id, { tipo: "etapa", agente: "voz", status: "trabalhando", frase: comGravado ? "Usando a voz do seu vídeo…" : p.voz.provedor === "nenhuma" ? "Calculando os tempos sem voz…" : "Gerando a narração…" });
      p.sessoes = { ...p.sessoes, [`autor:${autor.id}`]: "" }; // vídeo novo, conversa nova
      atualizarProjeto(id, { sessoes: p.sessoes }); // mesmo se der erro logo abaixo, nada da conversa antiga volta
      prepararCenas(id, p.roteiro.falas);
      const seg = await gerarNarracao(narrar, (i, tx) => emitir(id, { tipo: "log", agente: "voz", texto: `fala ${i + 1}: ${tx}` }));
      emitir(id, { tipo: "etapa", agente: "voz", status: "feito", frase: comGravado ? "Voz do seu vídeo" : `${seg.length} falas · ${seg.reduce((a, b) => a + b, 0).toFixed(1)} s` });
      if (t.abort.signal.aborted) throw new Error("Parado.");
    }
    atual = "autor";
    emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: ajuste ? "Fazendo o seu pedido…" : "Preparando o estilo…" });
    const temMaterial = existsSync(join(pastaProjeto(id), "src", "estilo", "referencia.tsx"));
    const material = ajuste && (temMaterial || antigo) ? { codigo: temMaterial, quadros: fotosDoEstilo(id) } : await prepararEstilo(id, p.estilo);
    const completo = promptAutor(p, material, !!deImagens, !!lerChave("higgsfield"));
    // Conta trocada no meio do vídeo: a conversa nova não sabe de nada, então vai tudo de novo junto com o pedido.
    const semConversa = !p.sessoes?.[`autor:${autor.id}`];
    const cenaPor = (n: number) => `src/cenas/cena-${n}.tsx`;
    const faltando = () => cenasDoProjeto(id).flatMap((pronta, i) => (pronta ? [] : [i + 1]));
    let plano: string[] = [];
    if (!ajuste) {
      // Primeiro o plano, rápido: o dono vê o que vem em cada cena em vez de esperar minutos no escuro.
      emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: "Estudando o estilo e planejando as cenas…" });
      const r = await turno(p, "autor", autor, `${completo}${pedido ? `\n\nO dono também pediu: ${pedido}` : ""}\n\n# Agora\nFaça só os passos 1 e 2, sem gravar nenhum arquivo. Seja rápido: os detalhes você resolve em cada cena. Termine com o plano para o dono, uma linha por cena, no formato "1. o que ele vai ver", com até 20 palavras cada.`, t, "autor", "medium");
      plano = lerPlano(r, p.roteiro.falas.length);
      if (plano.some(Boolean)) emitir(id, { tipo: "plano", cenas: plano });
    } else if (!faltavam) {
      const pedidoAgora = `${vozNova ? "O app acabou de gerar a narração de novo com as falas e a voz atuais (src/narracao.json); cada cena já dura o tempo da sua fala. Confira se os textos de cada cena combinam com a fala nova. Depois: " : ""}${ajuste}\n\n(${REGRA_DO_APP} ${REGRA_SONS})`;
      await turno(p, "autor", autor, semConversa ? `${completo}\n\n# Agora\nEste vídeo já existe: leia as cenas e faça só isto: ${pedidoAgora}` : pedidoAgora, t);
      // A IA pediu ao app falas, voz, nome ou site: o app aplica, gera a narração e devolve para ela acertar as cenas.
      const doApp = aplicarPedidoAoApp(id);
      if (doApp) {
        const novo = lerProjeto(id)!;
        Object.assign(p, { roteiro: novo.roteiro, voz: novo.voz, marca: novo.marca });
        let gerou = false;
        if (!vozEmDia(narrarDe(p))) {
          emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: p.voz.provedor === "nenhuma" || comGravado ? "Calculando os tempos das falas…" : "Gerando a narração com a voz escolhida…" });
          await gerarNarracao(narrarDe(p), (i, tx) => emitir(id, { tipo: "log", agente: "voz", texto: `fala ${i + 1}: ${tx}` }));
          gerou = true;
          if (t.abort.signal.aborted) throw new Error("Parado.");
        }
        emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: "Acertando as cenas…" });
        await turno(p, "autor", autor, [
          doApp.mudou.length ? `O app aplicou: ${doApp.mudou.join(", ")}.` : "",
          doApp.recusado.length ? `O app não aplicou ${doApp.recusado.join("; ")}.` : "",
          gerou ? (narrarDe(p).voz.provedor === "nenhuma" ? "Os tempos das falas foram recalculados." : "A narração foi gerada agora (public/audio/falas e src/narracao.json); cada cena já dura o tempo da sua fala.") : "",
          "Ajuste as cenas para combinar (textos com o nome e as falas novas, animações no ritmo da voz) e diga ao dono, em até 2 frases, o que mudou. Se algo não foi aplicado, diga o que ele precisa fazer.",
        ].filter(Boolean).join(" "), t);
      }
    }
    // Uma cena por vez, até não sobrar rascunho: o dono vê uma nova a cada pouco e nenhuma fica para trás.
    if (!ajuste || faltavam) {
      for (const n of faltando()) {
        const total = p.roteiro.falas.length;
        emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: `Criando a cena ${n} de ${total}…` });
        const primeira = !p.sessoes?.[`autor:${autor.id}`] ? `${completo}\n\n# Agora\nEste vídeo já começou: leia as cenas prontas para continuar no mesmo estilo.\n` : "";
        await turno(p, "autor", autor, `${primeira}Grave agora ${cenaPor(n)}, completa e animada, com o nível de qualidade pedido${plano[n - 1] ? `: ${plano[n - 1]}` : "."}${n > 1 ? ` Ela começa do jeito que a cena ${n - 1} termina.` : ""}${n === total ? " É o fecho do vídeo." : ""} Pense só nesta cena e grave. Depois diga ao dono, em uma frase, o que ele está vendo.`, t);
        if (!cenaPronta(id, n)) await turno(p, "autor", autor, `A cena ${n} continua em rascunho. Grave ${cenaPor(n)} agora.`, t);
      }
      if (faltando().length) throw new Error(`A IA não conseguiu criar ${faltando().length === 1 ? "a cena" : "as cenas"} ${faltando().join(", ")}. Clique em Continuar.`);
    }
    emitir(id, { tipo: "etapa", agente: "autor", status: "feito", frase: ajuste ? "Pedido feito" : "Cenas prontas" });
    await atender();
    const faltam = deImagens ? imagensQueFaltam(pastaProjeto(id)) : [];
    if (deImagens && faltam.length) {
      atual = "imagens";
      emitir(id, { tipo: "etapa", agente: "imagens", status: "trabalhando", frase: `Gerando ${faltam.length} ${faltam.length === 1 ? "imagem" : "imagens"} sem fundo…` });
      mkdirSync(join(pastaProjeto(id), "public", "imagens"), { recursive: true });
      await turno(p, "imagens", deImagens, promptImagens(faltam), t);
      const sobraram = imagensQueFaltam(pastaProjeto(id)).length;
      emitir(id, { tipo: "etapa", agente: "imagens", status: "feito", frase: sobraram ? `${faltam.length - sobraram} de ${faltam.length} imagens prontas` : "Imagens prontas" });
    }
    // Clipes do Higgsfield: o próprio Fusemotion gera com a chave do cofre; a IA só pediu. Um clipe que falha não derruba o vídeo.
    const clipes = lerChave("higgsfield") ? clipesQueFaltam(pastaProjeto(id)) : [];
    if (clipes.length) {
      atual = "clipes";
      emitir(id, { tipo: "etapa", agente: "clipes", status: "trabalhando", frase: `Gerando ${clipes.length} ${clipes.length === 1 ? "clipe" : "clipes"} de vídeo no Higgsfield…` });
      let prontos = 0;
      for (const c of clipes) {
        try {
          await gerarClipe(pastaProjeto(id), c, t.abort.signal);
          prontos++;
          emitir(id, { tipo: "mensagem", agente: "clipes", texto: `Clipe pronto: ${c.descricao.slice(0, 120)}` });
        } catch (e) {
          if (t.abort.signal.aborted) throw e;
          emitir(id, { tipo: "mensagem", agente: "clipes", texto: (e as Error).message });
        }
      }
      emitir(id, { tipo: "etapa", agente: "clipes", status: "feito", frase: `${prontos} de ${clipes.length} clipes prontos` });
    }
    // A IA nunca via o resultado: agora o app fotografa as cenas e ela mesma olha e conserta.
    if (!ajuste || faltavam) {
      atual = "revisor";
      const quem = revisor ?? autor;
      if (!quem.logado) throw new Error(`A conta ${quem.nome} está sem login. Entre de novo em Contas e equipe.`);
      for (let vez = 1; vez <= 2; vez++) {
        emitir(id, { tipo: "etapa", agente: "revisor", status: "trabalhando", frase: vez === 1 ? "Fotografando as cenas para conferir…" : "Conferindo de novo…" });
        const fotos = await fotografar(id, t.abort.signal).catch((e): Fotografada[] => {
          if (t.abort.signal.aborted) throw e;
          emitir(id, { tipo: "log", agente: "revisor", texto: `fotos falharam · ${(e as Error).message.slice(0, 500)}` });
          return [{ cena: 0, total: 0, fotos: [], erro: (e as Error).message.slice(0, 600) }];
        });
        if (vez === 2 && !fotos.some((c) => c.erro)) break; // a segunda vez é só para o que ainda quebra
        emitir(id, { tipo: "etapa", agente: "revisor", status: "trabalhando", frase: "Olhando cada cena e melhorando…" });
        const fora = await sonsNoProjeto(pastaProjeto(id)).catch(() => []);
        const texto = promptRevisao(p, fotos, material.quadros) + (fora.length ? `\n\nEstes sons não existem na biblioteca e vão quebrar o render: ${fora.join(", ")}. Troque por ids de sons.json.` : "");
        // Mesma conta da animação: continua a conversa dela, que já conhece o estilo e as cenas.
        await turno(p, quem.id === autor.id ? "autor" : "revisor", quem, texto, t, "revisor");
      }
      emitir(id, { tipo: "etapa", agente: "revisor", status: "feito", frase: "Cenas conferidas" });
      await atender();
      await escreverLegenda(p, quem.id === autor.id ? "autor" : "revisor", quem, t);
    }
    emitir(id, { tipo: "fim", ok: true });
  } catch (e) {
    const feitas = cenasDoProjeto(id), prontas = feitas.filter(Boolean).length;
    const conta = !t.abort.signal.aborted && atual === "autor" && prontas < feitas.length ? `${prontas} de ${feitas.length} cenas prontas. ` : "";
    const erro = conta + (t.abort.signal.aborted ? "Parado." : traduzir((e as Error).message));
    emitir(id, { tipo: "etapa", agente: atual, status: "erro", frase: erro });
    emitir(id, { tipo: "fim", ok: false, erro });
  } finally {
    trabalhos.delete(id);
  }
}

export async function render(id: string): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map() };
  trabalhos.set(id, t);
  try {
    emitir(id, { tipo: "etapa", agente: "render", status: "trabalhando", frase: "Renderizando o MP4…" });
    const fora = await sonsNoProjeto(pastaProjeto(id));
    if (fora.length) throw new Error(`O vídeo usa sons que não existem na biblioteca (${fora.join(", ")}). Peça no chat para a IA trocar.`);
    let ultimo = 0;
    const avancar = (quadro: number, total: number) => {
      if (Math.abs(quadro - ultimo) >= 10 || quadro === total) emitir(id, { tipo: "render", quadro: (ultimo = quadro), total });
    };
    // O navegador do render às vezes perde um arquivo na primeira tentativa: tenta uma segunda vez antes de desistir.
    const video = await renderizar(id, avancar, t.abort.signal).catch((e) => {
      if (t.abort.signal.aborted) throw e;
      emitir(id, { tipo: "log", agente: "render", texto: `primeira tentativa falhou · ${(e as Error).message.slice(0, 300)}` });
      ultimo = 0;
      return renderizar(id, avancar, t.abort.signal);
    });
    const salvo = salvarEmVideos(p.nome, video);
    const legenda = lerProjeto(id)?.legenda;
    if (legenda) writeFileSync(salvo.replace(/\.mp4$/, " - legenda.txt"), legenda + "\n");
    atualizarProjeto(id, { video: salvo });
    emitir(id, { tipo: "etapa", agente: "render", status: "feito", frase: "Vídeo pronto, salvo em Vídeos > Fusemotion" });
    emitir(id, { tipo: "fim", ok: true, video: salvo });
  } catch (e) {
    emitir(id, { tipo: "etapa", agente: "render", status: "erro", frase: (e as Error).message });
    emitir(id, { tipo: "fim", ok: false, erro: (e as Error).message });
  } finally {
    trabalhos.delete(id);
  }
}

/** O roteirista reescreve roteiro.json a pedido do dono (ideia = do zero); as falas novas voltam para o projeto. */
export async function ajustarRoteiro(id: string, pedido: string, ideia = false): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map() };
  trabalhos.set(id, t);
  emitir(id, { tipo: "mensagem", agente: "dono", texto: pedido });
  try {
    const equipe = equipeDe(p);
    const conta = listarContas().find((c) => c.id === (equipe.roteiro ?? equipe.autor)); // sem conta própria: a mesma da animação
    if (!conta?.logado) throw new Error("Escolha uma conta com login para o roteiro.");
    emitir(id, { tipo: "etapa", agente: "roteiro", status: "trabalhando", frase: ideia ? "Escrevendo o roteiro…" : "Reescrevendo o roteiro…" });
    const imagens = imagensDoDono(p), estilo = estiloPorId(p.estilo);
    const logos = arquivosDoDono(id, "marca").filter((n) => !/\.svg$/i.test(n));
    const temTela = imagens.some((i) => i.tipo === "tela");
    const texto = [
      `Você é roteirista de vídeos curtos que vendem. Escreva para um vídeo vertical de ${p.marca.nome}${p.marca.site ? ` (site ${p.marca.site})` : ""}.`,
      ideia ? `O que o dono pediu: ${pedido}` : [p.roteiro.pedido ? `O que o dono pediu no começo: ${p.roteiro.pedido}` : "", `Roteiro de hoje:\n${p.roteiro.falas.map((x, i) => `${i + 1}. ${x}`).join("\n") || "(vazio)"}`, `Pedido de mudança: ${pedido}`].filter(Boolean).join("\n"),
      p.marca.sobre ? `O que a marca faz e para quem: ${p.marca.sobre}` : "",
      p.marca.regras ? `Regras da marca: ${p.marca.regras}` : "",
      imagens.length
        ? `O dono enviou imagens: ${listaDeImagens(p)}. Abra TODAS antes de escrever e baseie o roteiro nelas: descubra o que a marca vende, para quem, com que palavras e em que tom. As falas do meio falam de coisas que aparecem nessas imagens, para cada uma ter a sua cena.${temTela ? " Nas telas do app, leia os botões, os títulos e as funções: fale do que a pessoa consegue fazer ali, com os nomes que estão na tela e na ordem em que ela usaria. Nome de cliente, valor e número que aparecem nas telas são exemplos: não cite." : ""} Não prometa função que não está nas imagens nem no que o dono escreveu.`
        : "",
      logos.length ? `A logo está em ${logos.map((n) => `public/marca/${n}`).join(", ")}: olhe para sentir a personalidade da marca (séria, divertida, técnica, acolhedora) e escreva nesse tom.` : "",
      `O vídeo vai ser animado no estilo "${estilo.nome}" (${estilo.resumo}): escreva falas que rendam imagem e movimento.`,
      ideia
        ? `De 4 a 7 falas, de 15 a 30 segundos no total, até 12 palavras por fala. A primeira prende em 2 segundos (uma dor, uma pergunta ou uma surpresa específica deste negócio). As do meio mostram, uma por vez, o que muda na vida do cliente, em coisas concretas. A última chama para uma ação só${p.marca.site ? ` e cita ${p.marca.site}` : ""}.`
        : `Mude o que o pedido diz e mantenha o resto. De 3 a 12 falas, até 14 palavras cada.`,
      `Escreva como gente fala no Brasil. Evite frase que serviria para qualquer empresa ("tudo em um só lugar", "soluções inovadoras", "qualidade e confiança"). Não invente número, prêmio, depoimento nem função que o dono não citou.`,
      `Escreva o nome da marca exatamente assim: ${p.marca.nome}. Grave em roteiro.json, só no campo "falas" (lista de textos, uma fala por cena). Não mexa em mais nada.`,
      `No fim, conte ao dono em até 3 frases curtas a ideia do roteiro e, se faltar algo que deixaria mais forte (preço, público, diferencial), peça. Não repita as falas: ele já vê na tela.`,
      FALA_COM_O_DONO,
    ].filter(Boolean).join("\n");
    await turno(p, "roteiro", conta, texto, t);
    const novo = lerJson<{ falas?: unknown }>(join(pastaProjeto(id), "roteiro.json"));
    const falas = Array.isArray(novo.falas) ? novo.falas.map(String).map((f) => f.trim()).filter(Boolean).slice(0, 20) : [];
    // A ideia vira o briefing do vídeo: a animação também precisa saber o que o dono pediu.
    atualizarProjeto(id, { sessoes: p.sessoes, ...(falas.length && { roteiro: { ...p.roteiro, falas, pedido: ideia ? pedido : p.roteiro.pedido } }) });
    if (!falas.length) throw new Error("A IA não escreveu nenhuma fala. Conte a ideia com mais detalhes e tente de novo.");
    if (JSON.stringify(falas) === JSON.stringify(p.roteiro.falas)) throw new Error("A IA não mudou nenhuma fala. Diga o que quer diferente.");
    emitir(id, { tipo: "etapa", agente: "roteiro", status: "feito", frase: `${falas.length} cenas` });
    emitir(id, { tipo: "fim", ok: true });
  } catch (e) {
    const erro = t.abort.signal.aborted ? "Parado." : (e as Error).message;
    emitir(id, { tipo: "etapa", agente: "roteiro", status: "erro", frase: erro });
    emitir(id, { tipo: "fim", ok: false, erro });
  } finally {
    trabalhos.delete(id);
  }
}
