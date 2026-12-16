import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Code, Film, FolderOpen, Layers, ListFilter, Mic, Music, Radio, Square, Video, AudioLines, X } from "lucide-react";
import { api, arquivoPublico, type Agente, type Estado, type Evento, type Projeto } from "./api";
import { Onda } from "./Onda";
import { mmssQ, Previa, usePrevia } from "./Previa";

type Status = "aguardando" | "trabalhando" | "feito" | "erro";
type Etapa = { status: Status; frase: string };
// Quanto cada etapa pesa no percentual do painel "Estúdio ao vivo".
const PESO: Record<Exclude<Agente, "roteiro">, number> = { voz: 15, autor: 55, revisor: 15, render: 15 };

/** Passo 4: cenas, prévia, o trabalho dos agentes ao vivo e a linha do tempo. */
export function Estudio({ estado, projeto, recarregar }: { estado: Estado; projeto: Projeto; recarregar: () => void }) {
  const ponte = usePrevia();
  const { info, quadro, ir } = ponte;
  const pronto = !!projeto.video;
  const [etapas, setEtapas] = useState<Record<Agente, Etapa>>({
    roteiro: { status: "feito", frase: "" },
    voz: { status: projeto.segundos.length ? "feito" : "aguardando", frase: "" },
    autor: { status: pronto ? "feito" : "aguardando", frase: "" },
    revisor: { status: pronto ? "feito" : "aguardando", frase: projeto.equipe.revisor ? "" : "Sem revisão" },
    render: { status: pronto ? "feito" : "aguardando", frase: "" },
  });
  const [log, setLog] = useState<{ agente: Agente; texto: string }[]>([]);
  const [arquivos, setArquivos] = useState<string[]>([]);
  const [arquivo, setArquivo] = useState<string>();
  const [pedidos, setPedidos] = useState<Extract<Evento, { tipo: "permissao" }>[]>([]);
  const [render, setRender] = useState<{ quadro: number; total: number }>();
  const [ocupado, setOcupado] = useState(projeto.trabalhando);
  const [fim, setFim] = useState<{ ok: boolean; erro?: string }>();
  const [verCodigo, setVerCodigo] = useState(false);
  const [ajuste, setAjuste] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    const fonte = new EventSource(`/api/projetos/${projeto.id}/eventos`);
    fonte.onmessage = (m) => {
      const e = JSON.parse(m.data) as Evento;
      if (e.tipo === "etapa") {
        setEtapas((a) => ({ ...a, [e.agente]: { status: e.status, frase: e.frase } }));
        if (e.status === "trabalhando") {
          setOcupado(true);
          setFim(undefined);
          if (e.agente === "voz") setEtapas((a) => ({ ...a, autor: { status: "aguardando", frase: "" }, revisor: { status: "aguardando", frase: "" }, render: { status: "aguardando", frase: "" } }));
          if (e.agente === "autor") setArquivos([]);
          if (e.agente === "render") setRender(undefined);
        } else setArquivo(undefined);
      } else if (e.tipo === "log") setLog((l) => [...l.slice(-300), { agente: e.agente, texto: e.texto }]);
      else if (e.tipo === "arquivo") {
        setArquivo(e.arquivo);
        setArquivos((a) => (a.includes(e.arquivo) ? a : [...a, e.arquivo]));
      } else if (e.tipo === "permissao") setPedidos((p) => [...p, e]);
      else if (e.tipo === "permissaoRespondida") setPedidos((p) => p.filter((x) => x.id !== e.id));
      else if (e.tipo === "render") setRender({ quadro: e.quadro, total: e.total });
      else if (e.tipo === "fim") {
        setOcupado(false);
        setFim(e);
        setArquivo(undefined);
        recarregar();
      }
    };
    return () => fonte.close();
  }, [projeto.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const agir = async (caminho: string, corpo?: unknown) => {
    try {
      setErro("");
      await api(`/projetos/${projeto.id}/${caminho}`, "POST", corpo ?? {});
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const fps = info?.fps ?? 30;
  const total = info?.total ?? 1;
  const cenas = info?.cenas ?? [];
  const atual = cenas.findIndex((c) => quadro >= c.inicio && quadro < c.inicio + c.dur);
  const miniatura = (i: number) => (projeto.telas.length ? arquivoPublico(estado, projeto, `telas/${projeto.telas[i % projeto.telas.length]}`) : undefined);
  const segTotal = total / fps;

  // Percentual: etapas feitas valem o peso inteiro; a animação avança pelos arquivos salvos e o render pelos quadros.
  const percentual = Math.round(
    (Object.keys(PESO) as (keyof typeof PESO)[]).reduce((soma, a) => {
      const s = etapas[a].status;
      if (s === "feito" || (a === "revisor" && !projeto.equipe.revisor && etapas.autor.status === "feito")) return soma + PESO[a];
      if (s !== "trabalhando") return soma;
      if (a === "autor") return soma + PESO.autor * Math.min(0.9, arquivos.length / 8);
      if (a === "render" && render) return soma + (PESO.render * render.quadro) / render.total;
      return soma + PESO[a] * 0.3;
    }, 0),
  );

  const passos: { titulo: string; detalhe: string; status: Status }[] = [
    { titulo: "Roteiro pronto", detalhe: `${projeto.roteiro.falas.length} ${projeto.roteiro.falas.length === 1 ? "fala" : "falas"} · ${mmssQ(total, fps)}`, status: "feito" },
    { titulo: etapas.voz.status === "feito" ? "Narração pronta" : "Narração", detalhe: etapas.voz.frase || (projeto.voz.provedor === "nenhuma" ? "Sem narração" : "Voz em PT-BR"), status: etapas.voz.status },
    {
      titulo: etapas.autor.status === "trabalhando" ? `Animando${arquivo ? ` ${arquivo}` : "…"}` : "Animação",
      detalhe: etapas.autor.status === "trabalhando" ? `${arquivos.length} arquivo${arquivos.length === 1 ? "" : "s"} prontos · prévia atualiza sozinha` : etapas.autor.frase || "Movimento e transições",
      status: etapas.autor.status,
    },
    { titulo: "Revisão", detalhe: etapas.revisor.frase || "Ajustes e consistência", status: etapas.revisor.status },
    { titulo: "Renderização", detalhe: render && etapas.render.status === "trabalhando" ? `Quadro ${render.quadro} de ${render.total}` : etapas.render.frase || "Exportação final em alta qualidade", status: etapas.render.status },
  ];

  const regua = useMemo(() => {
    const passo = segTotal > 60 ? 10 : 5;
    return Array.from({ length: Math.floor(segTotal / passo) + 1 }, (_, i) => i * passo);
  }, [segTotal]);
  const clicarNaTrilha = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    ir(((e.clientX - r.left) / r.width) * total);
  };
  const pct = (q: number) => `${(q / total) * 100}%`;
  const ENTRA_FALA = 4; // quadros depois do corte, como em molde/src/Video.tsx

  return (
    <>
      <main className="estudio">
        <section className="cartao" aria-label="Cenas">
          <div className="cab-painel"><span>Cenas ({cenas.length})</span><ListFilter size={20} aria-hidden="true" color="var(--texto2)" /></div>
          <div className="lista-cenas">
            {cenas.map((c, i) => (
              <button key={i} className="item-cena" aria-current={i === atual} onClick={() => ir(c.inicio)}>
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="mini" style={{ background: `linear-gradient(135deg, ${projeto.marca.cores.principal}, ${projeto.marca.cores.escura})` }}>{miniatura(i) && <img src={miniatura(i)} alt="" />}</span>
                <span style={{ minWidth: 0 }}>
                  <b>{c.nome.charAt(0).toUpperCase() + c.nome.slice(1).toLowerCase()}</b>
                  <small>{mmssQ(c.inicio, fps)} - {mmssQ(c.inicio + c.dur, fps)}</small>
                </span>
              </button>
            ))}
            {!cenas.length && <p className="sub" style={{ padding: 10 }}>As cenas aparecem quando a prévia carregar.</p>}
          </div>
        </section>

        <section className="cartao palco pontilhado" aria-label="Prévia">
          <Previa estado={estado} projeto={projeto} ponte={ponte} controles="estudio">
            {arquivo && <div className="desenho"><span>{arquivo}</span></div>}
          </Previa>
        </section>

        <section className="cartao" aria-label="Estúdio ao vivo">
          <div className="cab-painel"><span><Radio size={22} aria-hidden="true" /> Estúdio ao vivo</span></div>
          <div className="ao-vivo">
            {pedidos.map((p) => (
              <div key={p.id} role="alertdialog" aria-label="Pedido de permissão" className="pedido-permissao">
                <b>{p.agente === "revisor" ? "A revisão" : p.agente === "roteiro" ? "O roteirista" : "A animação"} quer usar {p.ferramenta}</b>
                <code>{p.resumo}</code>
                <div className="botoes">
                  <button className="contorno" onClick={() => agir(`permissao/${p.id}`, { permitir: false })}>Negar</button>
                  <button className="contorno" onClick={() => agir(`permissao/${p.id}`, { permitir: true, todos: true })}>Permitir tudo</button>
                  <button className="lima pequeno" onClick={() => agir(`permissao/${p.id}`, { permitir: true })}>Permitir</button>
                </div>
              </div>
            ))}
            <div className="percentual">
              <b>{percentual}%</b>
              {ocupado && <button className="contorno" onClick={() => agir("parar")}><Square size={14} fill="currentColor" /> Parar</button>}
            </div>
            <div className="progresso" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do vídeo"><i style={{ width: `${percentual}%` }} /></div>
            {verCodigo ? (
              <div className="codigo" aria-live="polite">
                {[...log].reverse().map((l, i) => <div key={i}><span>{l.agente}</span> {l.texto}</div>)}
                {!log.length && <div>Nada ainda. O código aparece aqui enquanto a IA trabalha.</div>}
              </div>
            ) : (
              <ol className="passos" aria-live="polite">
                {passos.map((p) => (
                  <li key={p.titulo + p.status}>
                    <span className={`sinal ${p.status}`} aria-label={p.status}>{p.status === "feito" ? <Check size={16} strokeWidth={3} /> : p.status === "erro" ? <X size={14} strokeWidth={3} /> : null}</span>
                    <span style={{ minWidth: 0 }}><b>{p.titulo}</b><small className={p.status === "erro" ? "erro" : undefined} title={p.detalhe}>{p.detalhe}</small></span>
                  </li>
                ))}
              </ol>
            )}
            <div className="alternar">
              <span><Code size={22} aria-hidden="true" /> Código ao vivo</span>
              <button className="chave" role="switch" aria-checked={verCodigo} aria-label="Código ao vivo" onClick={() => setVerCodigo(!verCodigo)} />
            </div>
            {fim && !fim.ok && <p className="erro" role="alert">{fim.erro}</p>}
            {erro && <p className="erro" role="alert">{erro}</p>}
            {!ocupado && (
              <div className="acoes-render">
                <button className="lima pequeno" style={{ flex: 1 }} onClick={() => agir("render")}><Video size={18} /> {pronto ? "Renderizar de novo" : "Renderizar MP4"}</button>
                {pronto && <button className="contorno" style={{ height: 42, borderRadius: 10 }} onClick={() => agir("abrir-pasta")}><FolderOpen size={18} /> Abrir</button>}
              </div>
            )}
          </div>
        </section>

        <section className="cartao linha-do-tempo" aria-label="Linha do tempo">
          <div className="rotulo" style={{ color: "var(--texto2)" }}>{mmssQ(quadro, fps)}</div>
          <div className="regua" onClick={clicarNaTrilha}>
            {regua.map((s) => <span key={s} style={{ left: `${(s / segTotal) * 100}%` }}>{mmssQ(s * fps, fps)}</span>)}
            <i className="agulha" style={{ left: pct(quadro), height: 290 }} />
          </div>

          <div className="rotulo"><Film size={20} aria-hidden="true" /> Vídeo</div>
          <div className="trilha" onClick={clicarNaTrilha}>
            {cenas.map((c, i) => (
              <span key={i} className="bloco" title={c.nome} style={{ left: pct(c.inicio), width: pct(c.dur), backgroundImage: miniatura(i) ? `url("${miniatura(i)}")` : `linear-gradient(135deg, ${projeto.marca.cores.principal}, ${projeto.marca.cores.escura})` }} />
            ))}
          </div>

          <div className="rotulo"><Mic size={20} aria-hidden="true" /> Narração</div>
          <div className="trilha" onClick={clicarNaTrilha}>
            {projeto.voz.provedor !== "nenhuma" && projeto.segundos.map((s, i) => cenas[i] && (
              <Onda key={i} url={arquivoPublico(estado, projeto, `audio/falas/${i}.mp3`)} colunas={Math.max(8, Math.round(s * 6))} style={{ left: pct(cenas[i].inicio + ENTRA_FALA), width: pct(s * fps) }} />
            ))}
          </div>

          <div className="rotulo"><Music size={20} aria-hidden="true" /> Música</div>
          <div className="trilha" onClick={clicarNaTrilha}>
            {info && <Onda url={arquivoPublico(estado, projeto, "audio/trilha.wav")} colunas={260} altura={0.6} ate={segTotal} style={{ left: 0, width: "100%" }} />}
          </div>

          <div className="rotulo"><AudioLines size={20} aria-hidden="true" /> SFX</div>
          <div className="trilha" onClick={clicarNaTrilha}>
            {(info?.efeitos ?? []).map((q, i) => <span key={i} className="efeito" style={{ left: pct(q) }} />)}
          </div>
        </section>
      </main>
      <div className="barra">
        <form onSubmit={(e) => {
          e.preventDefault();
          const c = cenas[atual];
          const texto = c ? `Na cena ${atual + 1} (${c.nome}, quadros ${c.inicio} a ${c.inicio + c.dur}): ${ajuste}` : ajuste;
          agir("gerar", { ajuste: texto }).then(() => setAjuste(""));
        }}>
          <Layers size={24} aria-hidden="true" />
          <label className="oculto" htmlFor="ajuste">Pedir ajuste na cena atual</label>
          <input id="ajuste" value={ajuste} disabled={ocupado} onChange={(e) => setAjuste(e.target.value)} placeholder={ocupado ? "Aguarde a IA terminar para pedir outro ajuste" : `Peça um ajuste na cena atual${cenas[atual] ? ` (${String(atual + 1).padStart(2, "0")})` : ""}…`} />
        </form>
        <button className="lima" disabled={ocupado || !ajuste.trim()} onClick={() => (document.getElementById("ajuste") as HTMLInputElement)?.form?.requestSubmit()}>Aplicar ajuste <ArrowRight size={22} /></button>
      </div>
    </>
  );
}
