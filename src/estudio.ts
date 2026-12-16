// Estúdio: voz -> autor (monta as cenas, arquivo por arquivo) -> revisor. Cada passo vira um evento para a tela,
// que mostra a prévia recarregando a cada arquivo salvo. A conta é sempre a escolhida pelo dono.
import { randomUUID } from "node:crypto";
import { basename } from "node:path";
import { contasDoPc, lerJson, lerProjeto, pastaProjeto, salvarProjeto, type Conta, type Projeto } from "./config.js";
import { join } from "node:path";
import { estiloPorId } from "./estilos.js";
import type { Motor, RespostaPermissao } from "./motores/contrato.js";
import { motorClaude } from "./motores/claude.js";
import { motorCodex } from "./motores/codex.js";
import { renderizar } from "./render.js";
import { resumirEntrada } from "./util.js";
import { gerarNarracao } from "./voz.js";

export type Agente = "roteiro" | "voz" | "autor" | "revisor" | "render";
export type Evento =
  | { tipo: "etapa"; agente: Agente; status: "trabalhando" | "feito" | "erro"; frase: string }
  | { tipo: "log"; agente: Agente; texto: string; arquivo?: string }
  | { tipo: "arquivo"; agente: Agente; arquivo: string }
  | { tipo: "parcial"; agente: Agente; texto: string }
  | { tipo: "permissao"; id: string; agente: Agente; ferramenta: string; resumo: string }
  | { tipo: "permissaoRespondida"; id: string }
  | { tipo: "render"; quadro: number; total: number }
  | { tipo: "fim"; ok: boolean; erro?: string; video?: string };

interface Trabalho {
  abort: AbortController;
  permissoes: Map<string, (r: RespostaPermissao) => void>;
  liberado?: boolean; // o dono permitiu tudo até o fim deste trabalho
}
const trabalhos = new Map<string, Trabalho>();
const historico = new Map<string, Evento[]>(); // para a tela que abre no meio do trabalho
const ouvintes = new Map<string, Set<(e: Evento) => void>>();

function emitir(id: string, e: Evento) {
  if (e.tipo !== "parcial") {
    const h = historico.get(id) ?? [];
    h.push(e);
    historico.set(id, h.slice(-300));
  }
  for (const f of ouvintes.get(id) ?? []) f(e);
}

export function ouvir(id: string, f: (e: Evento) => void): () => void {
  for (const e of historico.get(id) ?? []) f(e);
  const s = ouvintes.get(id) ?? new Set();
  s.add(f);
  ouvintes.set(id, s);
  return () => s.delete(f);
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

const motorDe = (c: Conta): Motor => (c.provedor === "codex" ? motorCodex : motorClaude);
const nomeArquivo = (entrada: unknown): string | undefined => {
  const e = entrada as Record<string, unknown> | undefined;
  const p = e?.file_path ?? (Array.isArray(e?.arquivos) ? e.arquivos[0] : undefined);
  return typeof p === "string" ? basename(p) : undefined;
};

function promptAutor(p: Projeto): string {
  const estilo = estiloPorId(p.estilo);
  return [
    `Você é o diretor de motion deste vídeo vertical (1080x1920, 30 fps) feito em Remotion. A pasta atual é o projeto do vídeo.`,
    `Cliente: ${p.marca.nome}. Site: ${p.marca.site || "(sem site)"}.`,
    `Cores da marca já estão em src/marca.json e chegam pelo objeto C de src/tema.ts: principal ${p.marca.cores.principal}, clara ${p.marca.cores.clara}, escura ${p.marca.cores.escura}, fundo ${p.marca.cores.fundo}.`,
    `Estilo escolhido: ${estilo.nome} (${estilo.fonte}). ${estilo.direcao}`,
    `Roteiro (uma fala por capítulo, na ordem; as durações faladas estão em src/narracao.json):`,
    ...p.roteiro.falas.map((f, i) => `  ${i + 1}. ${f}`),
    p.roteiro.pedido ? `Pedido do dono: ${p.roteiro.pedido}` : "",
    p.marca.regras ? `Regras da marca: ${p.marca.regras}` : "",
    ``,
    `O projeto já tem um vídeo pronto de outro cliente que serve de molde (src/Video.tsx monta os capítulos; cenas em src/cenas.tsx, src/Celular.tsx, src/Liquido.tsx, src/Lojas.tsx). Adapte tudo para este cliente e este estilo:`,
    `- Troque todos os textos, nomes e o site do cliente antigo pelos deste cliente. O número de capítulos em CAPITULOS deve ser igual ao número de falas.`,
    `- Telas do app em public/telas e logo em public/marca (use staticFile). As telas tela-1.png a tela-4.png são exemplos neutros do molde: se o dono enviou outras, use as dele e apague essas; se não enviou, troque-as por telas de interface desenhadas nas cores da marca. Os textos do molde (pedidos, agenda) também são exemplo: reescreva para o produto do dono.`,
    `- Fontes: títulos em ${p.marca.fontes.titulos}, textos em ${p.marca.fontes.textos} (já carregadas em src/fontes.ts). Nunca fonte com serifa.`,
    `- Mantenha em src/Video.tsx os exports Video, TOTAL, CENAS (nome curto, início e duração de cada capítulo, em quadros), EFEITOS e Raiz, e a composição com id "Video": a tela do estúdio lê esses exports.`,
    `- Dê a cada capítulo em CAPITULOS um nome curto que descreva a cena (ex.: "Abertura", "Conforto", "Fecho").`,
    `- Trabalhe uma cena de cada vez e salve o arquivo assim que a cena estiver pronta: o dono assiste a prévia mudando a cada arquivo salvo.`,
    `- No fim rode \`node ../node_modules/typescript/bin/tsc --noEmit -p .\` e corrija os erros.`,
    `- Não mexa em node_modules, fuse-motion.json, roteiro.json nem em public/audio.`,
  ]
    .filter((l) => l !== "")
    .join("\n");
}

const PROMPT_REVISOR = [
  `Revise o vídeo Remotion desta pasta antes do render, como diretor de arte exigente. Confira e corrija só o que estiver errado:`,
  `1. \`node ../node_modules/typescript/bin/tsc --noEmit -p .\` sem erros.`,
  `2. Nome do cliente e site escritos exatamente como em src/marca.json, em todas as cenas.`,
  `3. Nenhuma fonte com serifa; só Anton, Inter e JetBrains Mono.`,
  `4. Textos que não cabem na largura de 1080 px ou que se sobrepõem.`,
  `5. Cores vindas do objeto C de src/tema.ts, sem cores do cliente antigo.`,
  `Responda com uma lista curta do que corrigiu.`,
].join("\n");

async function turno(p: Projeto, agente: "roteiro" | "autor" | "revisor", conta: Conta, texto: string, abort: AbortController, t: Trabalho) {
  const motor = motorDe(conta);
  const r = await motor.executarTurno({
    texto,
    pasta: pastaProjeto(p.id),
    sessaoId: agente === "revisor" ? undefined : p.sessoes?.[`${agente}:${conta.id}`],
    conta,
    sinal: abort.signal,
    eventos: {
      sessao: (s) => {
        if (agente !== "revisor") p.sessoes = { ...p.sessoes, [`${agente}:${conta.id}`]: s };
      },
      texto: (tx) => emitir(p.id, { tipo: "log", agente, texto: tx }),
      parcial: (tx) => emitir(p.id, { tipo: "parcial", agente, texto: tx }),
      ferramenta: (nome, entrada) => {
        const arquivo = nomeArquivo(entrada);
        if (arquivo && /write|edit|patch/i.test(nome)) emitir(p.id, { tipo: "arquivo", agente, arquivo });
        emitir(p.id, { tipo: "log", agente, texto: `${nome} · ${resumirEntrada(entrada)}`, arquivo });
      },
      pedirPermissao: (pedido, sinal) =>
        new Promise((ok) => {
          if (t.liberado) return ok({ permitir: true });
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
        if (info.recusado) emitir(p.id, { tipo: "log", agente, texto: "O limite da conta acabou. O trabalho para aqui e continua na mesma conta depois." });
      },
    },
  });
  if (!r.ok) throw new Error(r.erro ?? "A IA parou com erro.");
}

/** Gera o vídeo inteiro (ajuste = só um turno do autor com o pedido). Não lança: tudo vira evento. */
export async function gerar(id: string, ajuste?: string): Promise<void> {
  const p = lerProjeto(id);
  if (!p || trabalhos.has(id)) return;
  const t: Trabalho = { abort: new AbortController(), permissoes: new Map() };
  trabalhos.set(id, t);
  historico.set(id, []);
  const contas = contasDoPc();
  const autor = contas.find((c) => c.id === p.equipe.autor);
  const revisor = contas.find((c) => c.id === p.equipe.revisor);
  let atual: Agente = "voz";
  try {
    if (!autor) throw new Error("Escolha a conta que monta as cenas em Roteiro e voz.");
    if (!autor.logado) throw new Error(`A conta ${autor.nome} está sem login. Entre nela pelo Claude Code ou pelo Codex.`);
    if (!ajuste) {
      emitir(id, { tipo: "etapa", agente: "voz", status: "trabalhando", frase: p.voz.provedor === "nenhuma" ? "Calculando os tempos sem voz…" : "Gerando a narração…" });
      const seg = await gerarNarracao(p, (i, tx) => emitir(id, { tipo: "log", agente: "voz", texto: `fala ${i + 1}: ${tx}` }));
      emitir(id, { tipo: "etapa", agente: "voz", status: "feito", frase: `${seg.length} falas · ${seg.reduce((a, b) => a + b, 0).toFixed(1)} s` });
    }
    atual = "autor";
    emitir(id, { tipo: "etapa", agente: "autor", status: "trabalhando", frase: ajuste ? `Ajustando: ${ajuste}` : "Montando as cenas…" });
    await turno(p, "autor", autor, ajuste ?? promptAutor(p), t.abort, t);
    salvarProjeto(p); // guarda a conversa para os ajustes
    emitir(id, { tipo: "etapa", agente: "autor", status: "feito", frase: ajuste ? "Ajuste feito" : "Cenas prontas" });
    if (revisor && !ajuste) {
      atual = "revisor";
      emitir(id, { tipo: "etapa", agente: "revisor", status: "trabalhando", frase: "Conferindo fontes, nomes e cores…" });
      await turno(p, "revisor", revisor, PROMPT_REVISOR, t.abort, t);
      emitir(id, { tipo: "etapa", agente: "revisor", status: "feito", frase: "Revisão feita" });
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
    historico.set(id, []);
    emitir(id, { tipo: "etapa", agente: "render", status: "trabalhando", frase: "Renderizando o MP4…" });
    let ultimo = 0;
    const video = await renderizar(id, (quadro, total) => {
      if (quadro - ultimo >= 10 || quadro === total) emitir(id, { tipo: "render", quadro, total });
      ultimo = quadro;
    }, t.abort.signal);
    p.video = video;
    salvarProjeto(p);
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
  historico.set(id, []);
  try {
    const conta = contasDoPc().find((c) => c.id === (p.equipe.roteiro ?? p.equipe.autor)); // sem conta própria: a mesma da animação
    if (!conta?.logado) throw new Error("Escolha uma conta com login para o roteiro.");
    emitir(id, { tipo: "etapa", agente: "roteiro", status: "trabalhando", frase: "Reescrevendo o roteiro…" });
    const texto = [
      `Você é o roteirista de um vídeo vertical curto de ${p.marca.nome}${p.marca.site ? ` (site ${p.marca.site})` : ""}.`,
      `O roteiro está em roteiro.json, no campo "falas": uma frase curta por cena, falada pelo locutor. Hoje são ${p.roteiro.falas.length} cenas.`,
      p.roteiro.pedido ? `Briefing do vídeo: ${p.roteiro.pedido}` : "",
      `Pedido do dono agora: ${pedido}`,
      `Edite só o campo "falas" de roteiro.json (pode mudar o número de cenas, de 3 a 12). Frases curtas, em português do Brasil, com o nome da marca escrito exatamente assim: ${p.marca.nome}. Não mexa em nenhum outro arquivo.`,
    ].filter(Boolean).join("\n");
    await turno(p, "roteiro", conta, texto, t.abort, t);
    const novo = lerJson<{ falas?: unknown }>(join(pastaProjeto(id), "roteiro.json"));
    const falas = Array.isArray(novo.falas) ? novo.falas.map(String).map((f) => f.trim()).filter(Boolean).slice(0, 20) : [];
    if (!falas.length) throw new Error("O roteirista deixou o roteiro vazio.");
    p.roteiro.falas = falas;
    salvarProjeto(p);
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
