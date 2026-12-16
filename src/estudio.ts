// Estúdio: voz -> autor (monta as cenas, arquivo por arquivo) -> revisor. Cada passo vira um evento para a tela,
// que mostra a prévia recarregando a cada arquivo salvo. A conta é sempre a escolhida pelo dono.
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { basename, join } from "node:path";
import { cenaPronta, cenasDoProjeto, numeroDaCena, prepararCenas } from "./cenas.js";
import { atualizarProjeto, gravarJson, lerJson, lerProjeto, pastaProjeto, type Projeto } from "./config.js";
import { equipeDe, listarContas, motorDe, type Conta } from "./contas.js";
import { estiloPorId } from "./estilos.js";
import type { RespostaPermissao } from "./motores/contrato.js";
import { comandoLivre } from "./permissao.js";
import { renderizar } from "./render.js";
import { resumirEntrada } from "./util.js";
import { gerarNarracao } from "./voz.js";

export type Agente = "roteiro" | "voz" | "autor" | "revisor" | "render";
export type Evento =
  | { tipo: "etapa"; agente: Agente; status: "trabalhando" | "feito" | "erro"; frase: string }
  | { tipo: "log"; agente: Agente; texto: string; arquivo?: string }
  | { tipo: "mensagem"; agente: Agente | "dono"; texto: string; naFila?: boolean }
  | { tipo: "cena"; n: number; ativa: boolean; pronta: boolean } // a IA está nesta cena; pronta = já tem versão salva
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

function emitir(id: string, e: Evento) {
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
const REGRAS_DE_TRABALHO =
  "- Grave arquivos só com a ferramenta de edição. No terminal, use só comandos simples de leitura dentro desta pasta (Get-Content, Get-ChildItem, rg), sem variáveis, blocos { } nem redirecionamento: outros comandos são recusados. Se um for recusado, siga por outro caminho sem perguntar ao dono.";

function promptAutor(p: Projeto): string {
  const estilo = estiloPorId(p.estilo);
  return [
    `Você é o diretor de motion deste vídeo vertical (1080x1920, 30 fps) feito em Remotion. A pasta atual é o projeto do vídeo.`,
    `Cliente: ${p.marca.nome}. Site: ${p.marca.site || "(sem site)"}.`,
    `Cores da marca já estão em src/marca.json e chegam pelo objeto C de src/tema.ts: principal ${p.marca.cores.principal}, clara ${p.marca.cores.clara}, escura ${p.marca.cores.escura}, fundo ${p.marca.cores.fundo}.`,
    `Estilo escolhido: ${estilo.nome}. ${estilo.direcao}`,
    `Siga este estilo em todas as cenas: ele manda no visual, no movimento e nas transições, e vence o desenho dos exemplos. As cores do cliente vencem as do estilo: a principal aparece em toda cena e as cores próprias do estilo ficam de apoio.`,
    `Roteiro (uma fala por capítulo, na ordem; as durações faladas estão em src/narracao.json):`,
    ...p.roteiro.falas.map((f, i) => `  ${i + 1}. ${f}`),
    p.roteiro.pedido ? `Pedido do dono: ${p.roteiro.pedido}` : "",
    p.marca.regras ? `Regras da marca: ${p.marca.regras}` : "",
    ``,
    `Cada cena é um arquivo: src/cenas/cena-1.tsx até src/cenas/cena-${p.roteiro.falas.length}.tsx, uma por fala, hoje em rascunho. Crie cada uma assim:`,
    `- Troque o arquivo inteiro. Ele exporta a cena (export default), nome (curto, ex.: "Abertura"), minimo (quadros que o desenho precisa; a cena já estica para caber a fala) e, se quiser, efeitos: [[quadro, 'sfx-pop.wav', 0.4]] (também há sfx-ding.wav). O tipo está em src/tempos.ts. Não deixe nada importado de ../rascunho.`,
    `- O dono assiste a cada cena enquanto você cria. Trabalhe na ordem, uma cena de cada vez: salve primeiro a composição completa (fundo, textos, elementos) e depois, se precisar, refine os movimentos na mesma cena antes de passar para a próxima. Comece a primeira cena logo, sem planejar tudo antes.`,
    `- src/cenas/index.ts e src/Video.tsx já juntam as cenas, as falas, a trilha e os sons de corte: não mude. O que fica por cima do vídeo inteiro (grão, moldura, transições) vai em src/camada.tsx.`,
    `- Peças prontas: src/ui.tsx (textos animados, ícones, grão), src/tema.ts (cores C, fontes PESADA, LEVE, MONO e UI, mola) e os exemplos de src/exemplos (celular 3D com as telas, líquido, lojas, cartão). Os exemplos são de um app fictício: aproveite a técnica e troque todo texto e ícone pelo que este cliente vende. Se o cliente não tem app, não mostre celular nem selo de loja.`,
    `- Telas em public/telas e logo em public/marca (use staticFile). As telas tela-1.png a tela-4.png são do exemplo: só use as que o dono enviou.`,
    `- Fontes: títulos em ${p.marca.fontes.titulos}, textos em ${p.marca.fontes.textos} (já carregadas em src/fontes.ts). Nunca fonte com serifa.`,
    `- Cada texto precisa caber em 1080 px de largura e ficar legível no celular. Nada de texto em cima de texto.`,
    REGRAS_DE_TRABALHO,
    `- No fim rode \`node ../node_modules/typescript/bin/tsc --noEmit -p .\` e corrija os erros.`,
    `- Não mexa em node_modules, versoes, fuse-motion.json, conversa.json, roteiro.json nem em public/audio.`,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const PROMPT_REVISOR = [
  `Revise o vídeo Remotion desta pasta antes do render, como diretor de arte exigente. As cenas estão em src/cenas. Confira e corrija só o que estiver errado:`,
  `1. \`node ../node_modules/typescript/bin/tsc --noEmit -p .\` sem erros.`,
  `2. Nome do cliente e site escritos exatamente como em src/marca.json, em todas as cenas.`,
  `3. Nenhuma fonte com serifa; só Anton, Inter e JetBrains Mono.`,
  `4. Textos que não cabem na largura de 1080 px ou que se sobrepõem.`,
  `5. Cores vindas do objeto C de src/tema.ts, e nenhum texto do app fictício de src/exemplos.`,
  REGRAS_DE_TRABALHO,
  `Responda com uma lista curta do que corrigiu.`,
].join("\n");

async function turno(p: Projeto, agente: "roteiro" | "autor" | "revisor", conta: Conta, texto: string, t: Trabalho) {
  const pasta = pastaProjeto(p.id);
  let cena: number | undefined;
  const naCena = (arquivo: string) => {
    const n = numeroDaCena(arquivo);
    if (!n || n === cena) return;
    if (cena) emitir(p.id, { tipo: "cena", n: cena, ativa: false, pronta: cenaPronta(p.id, cena) });
    cena = n;
    emitir(p.id, { tipo: "cena", n, ativa: true, pronta: cenaPronta(p.id, n) });
  };
  const recusados = new Set<string>();
  const escritas = new Map<string, string>(); // ferramenta em andamento -> arquivo
  const r = await motorDe(conta).executarTurno({
    texto,
    pasta,
    sessaoId: (agente !== "revisor" && p.sessoes?.[`${agente}:${conta.id}`]) || undefined,
    conta,
    sinal: t.abort.signal,
    eventos: {
      sessao: (s) => {
        if (agente !== "revisor") p.sessoes = { ...p.sessoes, [`${agente}:${conta.id}`]: s };
      },
      texto: (tx) => emitir(p.id, { tipo: "mensagem", agente, texto: tx }),
      parcial: (tx) => emitir(p.id, { tipo: "parcial", agente, texto: tx }),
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
        emitir(p.id, { tipo: "log", agente, texto: `${nome} · ${resumirEntrada(entrada)}`, arquivo: arquivo && basename(arquivo) });
      },
      resultado: (idUso) => {
        const n = numeroDaCena(escritas.get(idUso) ?? "");
        if (n && escritas.delete(idUso)) emitir(p.id, { tipo: "cena", n, ativa: n === cena, pronta: cenaPronta(p.id, n) });
      },
      pedirPermissao: (pedido, sinal) =>
        new Promise((ok) => {
          if (t.liberado || (pedido.comando && comandoLivre(pasta, pedido.comando, pedido.pastaComando))) return ok({ permitir: true });
          // Primeiro a IA tenta de outro jeito; o dono só é chamado se ela insistir no mesmo comando.
          if (pedido.comando && !recusados.has(pedido.comando)) {
            recusados.add(pedido.comando);
            emitir(p.id, { tipo: "log", agente, texto: `recusado sem perguntar · ${pedido.resumo}` });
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
          emitir(p.id, { tipo: "permissao", id, agente, ferramenta: pedido.ferramenta, resumo: pedido.resumo });
        }),
      limite: (info) => {
        if (info.recusado) emitir(p.id, { tipo: "mensagem", agente, texto: "O limite da conta acabou. O trabalho para aqui e continua na mesma conta depois." });
      },
    },
  });
  if (cena) emitir(p.id, { tipo: "cena", n: cena, ativa: false, pronta: cenaPronta(p.id, cena) });
  atualizarProjeto(p.id, { sessoes: p.sessoes }); // mesmo parado no meio, o próximo pedido continua a conversa
  if (!r.ok) throw new Error(r.erro ?? "A IA parou com erro.");
}

/** Gera o vídeo inteiro (ajuste = só um turno do autor com o pedido). Não lança: tudo vira evento. */
export async function gerar(id: string, ajuste?: string): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  const fila: string[] = [];
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map(), fila };
  trabalhos.set(id, t);
  if (!ajuste) historico.set(id, []);
  else emitir(id, { tipo: "mensagem", agente: "dono", texto: ajuste });
  let atual: Agente = ajuste ? "autor" : "voz";
  try {
    const contas = listarContas();
    const equipe = equipeDe(p);
    const autor = contas.find((c) => c.id === equipe.autor);
    const revisor = contas.find((c) => c.id === equipe.revisor);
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
    if (!ajuste) {
      emitir(id, { tipo: "etapa", agente: "voz", status: "trabalhando", frase: p.voz.provedor === "nenhuma" ? "Calculando os tempos sem voz…" : "Gerando a narração…" });
      prepararCenas(id, p.roteiro.falas);
      p.sessoes = { ...p.sessoes, [`autor:${autor.id}`]: "" }; // vídeo novo, conversa nova
      const seg = await gerarNarracao(p, (i, tx) => emitir(id, { tipo: "log", agente: "voz", texto: `fala ${i + 1}: ${tx}` }));
      emitir(id, { tipo: "etapa", agente: "voz", status: "feito", frase: `${seg.length} falas · ${seg.reduce((a, b) => a + b, 0).toFixed(1)} s` });
      if (t.abort.signal.aborted) throw new Error("Parado.");
    }
    atual = "autor";
    emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: ajuste ? "Fazendo o seu pedido…" : "Criando as cenas…" });
    await turno(p, "autor", autor, ajuste ?? promptAutor(p), t);
    const faltam = cenasDoProjeto(id).flatMap((pronta, i) => (pronta ? [] : [i + 1]));
    if (!ajuste && faltam.length) await turno(p, "autor", autor, `Faltam cenas, ainda em rascunho: ${faltam.map((n) => `src/cenas/cena-${n}.tsx`).join(", ")}. Crie agora, uma de cada vez.`, t);
    emitir(id, { tipo: "etapa", agente: "autor", status: "feito", frase: ajuste ? "Pedido feito" : "Cenas prontas" });
    await atender();
    if (revisor && !ajuste) {
      atual = "revisor";
      if (!revisor.logado) throw new Error(`A conta ${revisor.nome} está sem login. Entre de novo em Contas e equipe.`);
      emitir(id, { tipo: "etapa", agente: "revisor", status: "trabalhando", frase: "Conferindo textos, fontes e cores…" });
      await turno(p, "revisor", revisor, PROMPT_REVISOR, t);
      emitir(id, { tipo: "etapa", agente: "revisor", status: "feito", frase: "Revisão feita" });
      await atender();
    }
    emitir(id, { tipo: "fim", ok: true });
  } catch (e) {
    const erro = t.abort.signal.aborted ? "Parado." : (e as Error).message;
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
    let ultimo = 0;
    const video = await renderizar(id, (quadro, total) => {
      if (Math.abs(quadro - ultimo) >= 10 || quadro === total) emitir(id, { tipo: "render", quadro: (ultimo = quadro), total });
    }, t.abort.signal);
    atualizarProjeto(id, { video });
    emitir(id, { tipo: "etapa", agente: "render", status: "feito", frase: "Vídeo pronto, áudio masterizado" });
    emitir(id, { tipo: "fim", ok: true, video });
  } catch (e) {
    emitir(id, { tipo: "etapa", agente: "render", status: "erro", frase: (e as Error).message });
    emitir(id, { tipo: "fim", ok: false, erro: (e as Error).message });
  } finally {
    trabalhos.delete(id);
  }
}

/** O roteirista reescreve roteiro.json a pedido do dono; as falas novas voltam para o projeto. */
export async function ajustarRoteiro(id: string, pedido: string): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map() };
  trabalhos.set(id, t);
  emitir(id, { tipo: "mensagem", agente: "dono", texto: pedido });
  try {
    const equipe = equipeDe(p);
    const conta = listarContas().find((c) => c.id === (equipe.roteiro ?? equipe.autor)); // sem conta própria: a mesma da animação
    if (!conta?.logado) throw new Error("Escolha uma conta com login para o roteiro.");
    emitir(id, { tipo: "etapa", agente: "roteiro", status: "trabalhando", frase: "Reescrevendo o roteiro…" });
    const texto = [
      `Você é o roteirista de um vídeo vertical curto de ${p.marca.nome}${p.marca.site ? ` (site ${p.marca.site})` : ""}.`,
      `O roteiro está em roteiro.json, no campo "falas": uma frase curta por cena, falada pelo locutor. Hoje são ${p.roteiro.falas.length} cenas.`,
      p.roteiro.pedido ? `Briefing do vídeo: ${p.roteiro.pedido}` : "",
      `Pedido do dono agora: ${pedido}`,
      `Edite só o campo "falas" de roteiro.json (pode mudar o número de cenas, de 3 a 12). Frases curtas, em português do Brasil, com o nome da marca escrito exatamente assim: ${p.marca.nome}. Não mexa em nenhum outro arquivo.`,
    ].filter(Boolean).join("\n");
    await turno(p, "roteiro", conta, texto, t);
    const novo = lerJson<{ falas?: unknown }>(join(pastaProjeto(id), "roteiro.json"));
    const falas = Array.isArray(novo.falas) ? novo.falas.map(String).map((f) => f.trim()).filter(Boolean).slice(0, 20) : [];
    if (!falas.length) throw new Error("O roteirista deixou o roteiro vazio.");
    atualizarProjeto(id, { roteiro: { ...p.roteiro, falas } });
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
