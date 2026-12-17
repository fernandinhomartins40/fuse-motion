import { nomeDa, type Caixa } from "./Agentes";

// Mesa de trabalho embaixo da prévia enquanto a IA cria: camadas da cena, registro do que cada agente fez e uma
// linha do tempo que enche de blocos. Tudo vem dos elementos que a prévia viu nascer, nunca do código.
export type Tipo = "fundo" | "texto" | "forma" | "imagem" | "movimento";
export type Feito = { cena: number; tipo: Tipo; rotulo: string; cor?: string; quem: string; tom: string; n: number };

// agente = o rótulo do cursorzinho que traz cada bloco para a linha do tempo
const TRILHAS: { tipo: Tipo; nome: string; cor: string; verbo: string; agente: string }[] = [
  { tipo: "fundo", nome: "Fundo", cor: "#64748B", verbo: "pintou o fundo", agente: "cor" },
  { tipo: "texto", nome: "Texto", cor: "#F5C451", verbo: "escreveu", agente: "texto" },
  { tipo: "forma", nome: "Formas", cor: "#8B5CF6", verbo: "desenhou", agente: "forma" },
  { tipo: "imagem", nome: "Imagens", cor: "#22C55E", verbo: "colocou", agente: "imagem" },
  { tipo: "movimento", nome: "Movimento", cor: "#06B6D4", verbo: "animou", agente: "anima" },
];
const DA = Object.fromEntries(TRILHAS.map((t) => [t.tipo, t])) as Record<Tipo, (typeof TRILHAS)[number]>;

export const tipoDa = (c: Caixa): Tipo => (c.texto ? "texto" : c.imagem ? "imagem" : c.w > 0.9 && c.h > 0.9 ? "fundo" : "forma");
export const rotuloDa = (c: Caixa) => (c.texto ? nomeDa(c) : c.imagem ? "uma imagem" : c.w > 0.9 && c.h > 0.9 ? "" : "uma forma");

export function Mesa({ feitos, cenas, ativa }: { feitos: Feito[]; cenas: number; ativa?: number }) {
  const daCena = feitos.filter((f) => f.cena === ativa);
  return (
    <section className="mesa" aria-label="O que a IA está montando">
      <div className="mesa-painel">
        <h3>Camadas{ativa ? ` · cena ${ativa}` : ""}</h3>
        <ol className="camadas">
          {daCena.slice(-7).map((f) => (
            <li key={f.n}><i style={{ background: f.tipo === "fundo" && f.cor ? f.cor : DA[f.tipo].cor }} />{DA[f.tipo].nome}<span>{f.tipo === "fundo" || f.tipo === "movimento" ? "" : f.rotulo}</span></li>
          ))}
          {!daCena.length && <li className="vazio">Esperando o primeiro elemento…</li>}
        </ol>
      </div>
      <div className="mesa-painel">
        <h3>Registro dos agentes <small>{feitos.length} {feitos.length === 1 ? "ação" : "ações"}</small></h3>
        <ol className="registro">
          {feitos.slice(-6).reverse().map((f) => (
            <li key={f.n}><b style={{ color: f.tom }}>{f.quem}</b> {DA[f.tipo].verbo} {f.rotulo} <span>· cena {f.cena}</span></li>
          ))}
        </ol>
      </div>
      <div className="mesa-painel mesa-linha" style={{ ["--cenas" as string]: Math.max(1, cenas) }}>
        <h3>Linha do tempo</h3>
        <div className="grade">
          <span />
          {Array.from({ length: cenas }, (_, i) => <span key={i} className={`cab${ativa === i + 1 ? " ativa" : ""}`}>{i + 1}</span>)}
          {TRILHAS.map((t) => [
            <span key={t.tipo} className="nome">{t.nome}</span>,
            ...Array.from({ length: cenas }, (_, i) => (
              <span key={`${t.tipo}${i}`} className={`celula${ativa === i + 1 ? " ativa" : ""}`}>
                {feitos.filter((f) => f.tipo === t.tipo && f.cena === i + 1).slice(-4).map((f) => (
                  <span key={f.n} className="peca" style={{ ["--cor" as string]: t.tipo === "fundo" && f.cor ? f.cor : t.cor }}>
                    <i title={f.rotulo}>{t.tipo === "texto" ? f.rotulo.replace(/"/g, "") : ""}</i>
                    <b className="mini-cursor">{t.agente}</b>
                  </span>
                ))}
              </span>
            )),
          ])}
        </div>
      </div>
    </section>
  );
}
