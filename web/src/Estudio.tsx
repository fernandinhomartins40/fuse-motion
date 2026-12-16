import { useEffect, useState } from "react";
import { api, type Agente, type Estado, type Evento, type Projeto } from "./api";
import { Previa } from "./Previa";

type Status = { status: "aguardando" | "trabalhando" | "feito" | "erro"; frase: string };
const COR: Record<Agente, string> = { voz: "var(--voz)", autor: "var(--codex)", revisor: "var(--claude)", render: "#f4f6ff" };

/** Passo 4: os agentes trabalham e a prévia muda a cada arquivo salvo. */
export function Estudio({ estado, projeto, recarregar }: { estado: Estado; projeto: Projeto; recarregar: () => void }) {
  const [agentes, setAgentes] = useState<Record<Agente, Status>>({
    voz: { status: "aguardando", frase: "Aguardando a vez" },
    autor: { status: "aguardando", frase: "Aguardando a vez" },
    revisor: { status: "aguardando", frase: projeto.equipe.revisor ? "Aguardando a vez" : "Sem revisão" },
    render: { status: "aguardando", frase: "Quando você pedir" },
  });
  const [log, setLog] = useState<{ agente: Agente; texto: string }[]>([]);
  const [escrevendo, setEscrevendo] = useState<{ agente: Agente; texto: string }>();
  const [arquivo, setArquivo] = useState<{ agente: Agente; nome: string }>();
  const [pedidos, setPedidos] = useState<Extract<Evento, { tipo: "permissao" }>[]>([]);
  const [render, setRender] = useState<{ quadro: number; total: number }>();
  const [ocupado, setOcupado] = useState(projeto.trabalhando);
  const [fim, setFim] = useState<{ ok: boolean; erro?: string }>();
  const [verLog, setVerLog] = useState(false);
  const [ajuste, setAjuste] = useState("");
  const [erro, setErro] = useState("");

  const conta = (id?: string) => estado.contas.find((c) => c.id === id);
  const autor = conta(projeto.equipe.autor);
  const revisor = conta(projeto.equipe.revisor);
  const corAutor = autor?.provedor === "claude" ? "var(--claude)" : COR.autor;
  const cor = (a: Agente) => (a === "autor" ? corAutor : COR[a]);

  useEffect(() => {
    const fonte = new EventSource(`/api/projetos/${projeto.id}/eventos`);
    fonte.onmessage = (m) => {
      const e = JSON.parse(m.data) as Evento;
      if (e.tipo === "etapa") {
        setAgentes((a) => ({ ...a, [e.agente]: { status: e.status, frase: e.frase } }));
        if (e.status === "trabalhando") {
          setOcupado(true);
          setFim(undefined);
        }
        if (e.status !== "trabalhando") setArquivo(undefined);
      } else if (e.tipo === "log") {
        setLog((l) => [...l.slice(-200), { agente: e.agente, texto: e.texto }]);
        setEscrevendo(undefined);
      } else if (e.tipo === "parcial") setEscrevendo({ agente: e.agente, texto: e.texto });
      else if (e.tipo === "arquivo") setArquivo({ agente: e.agente, nome: e.arquivo });
      else if (e.tipo === "permissao") setPedidos((p) => [...p, e]);
      else if (e.tipo === "permissaoRespondida") setPedidos((p) => p.filter((x) => x.id !== e.id));
      else if (e.tipo === "render") setRender({ quadro: e.quadro, total: e.total });
      else if (e.tipo === "fim") {
        setOcupado(false);
        setFim(e);
        setArquivo(undefined);
        setEscrevendo(undefined);
        if (e.video) recarregar();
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

  const ativo = (Object.entries(agentes) as [Agente, Status][]).find(([, s]) => s.status === "trabalhando")?.[0];
  const nomes: Record<Agente, string> = {
    voz: projeto.voz.provedor === "nenhuma" ? "Tempos · sem voz" : `Voz · ${projeto.voz.provedor === "openai" ? "OpenAI" : "ElevenLabs"}`,
    autor: `${autor?.provedor === "codex" ? "Codex" : "Claude"} · cenas`,
    revisor: revisor ? "Claude · revisor".replace("Claude", revisor.provedor === "codex" ? "Codex" : "Claude") : "Revisor",
    render: render ? `Render · ${render.quadro}/${render.total}` : "Render · Remotion",
  };
  const POS: Record<Agente, [string, string]> = { voz: ["12%", "30%"], autor: ["12%", "56%"], revisor: ["88%", "30%"], render: ["88%", "56%"] };

  const frase = escrevendo?.texto.split("\n").filter(Boolean).pop()?.slice(0, 160)
    ?? (ativo ? agentes[ativo].frase : fim ? (fim.ok ? (projeto.video ? "Vídeo pronto. Peça um ajuste ou renderize de novo." : "Cenas prontas. Assista a prévia e renderize o MP4.") : fim.erro) : "Gere o vídeo no passo 3 ou peça um ajuste.");

  return (
    <>
      <main className="palco">
        <div className="centro">
          <Previa estado={estado} projeto={projeto}>
            {arquivo && (
              <div className="caixa" style={{ borderColor: cor(arquivo.agente), boxShadow: `0 0 22px -6px ${cor(arquivo.agente)}` }}>
                <span style={{ background: cor(arquivo.agente) }}>{arquivo.nome}</span>
              </div>
            )}
          </Previa>
        </div>

        {(Object.keys(POS) as Agente[]).map((a) => {
          const s = agentes[a];
          return (
            <div key={a} className="orbita vidro" style={{ left: POS[a][0], top: POS[a][1], width: 270, opacity: s.status === "aguardando" ? 0.6 : 1, boxShadow: s.status === "trabalhando" ? `0 0 0 1.5px ${cor(a)}, 0 0 26px -4px ${cor(a)}` : undefined }}>
              <span className={`ponto${s.status === "trabalhando" ? " pulso" : ""}`} style={{ width: 10, height: 10, background: s.status === "erro" ? "#ff8a8a" : s.status === "feito" ? "var(--verde)" : cor(a), boxShadow: `0 0 10px ${cor(a)}` }} />
              <span style={{ minWidth: 0 }}><b>{nomes[a]}</b><small>{s.status === "feito" ? `Concluído · ${s.frase}` : s.frase}</small></span>
            </div>
          );
        })}

        <div className="legenda" style={{ top: "calc(44% + 300px)" }} aria-live="polite">
          <div className="rotulo" style={{ color: ativo ? cor(ativo) : fim?.ok ? "var(--verde)" : undefined }}>
            {ativo ? `${nomes[ativo]} está trabalhando` : fim ? (fim.ok ? "Pronto" : "Parou") : "Estúdio"}
          </div>
          <p className={fim && !fim.ok && !ativo ? "erro" : undefined}>{frase}</p>
          {erro && <p className="erro" style={{ fontSize: 15 }}>{erro}</p>}
        </div>

        {pedidos.map((p) => (
          <div key={p.id} role="alertdialog" aria-label="Pedido de permissão" className="pedido vidro">
            <b style={{ font: "600 15px Sora, sans-serif" }}>{nomes[p.agente]} quer usar {p.ferramenta}</b>
            <code>{p.resumo}</code>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button className="fantasma" onClick={() => agir(`permissao/${p.id}`, { permitir: false })}>Negar</button>
              <button className="fantasma" onClick={() => agir(`permissao/${p.id}`, { permitir: true, todos: true })}>Permitir tudo neste trabalho</button>
              <button className="claro" onClick={() => agir(`permissao/${p.id}`, { permitir: true })}>Permitir</button>
            </div>
          </div>
        ))}

        {verLog && (
          <aside aria-label="Registro dos agentes" className="gaveta vidro">
            <div style={{ display: "flex", alignItems: "center", marginBottom: 12 }}>
              <b style={{ flex: 1, font: "600 15px Sora, sans-serif" }}>O que os agentes fizeram</b>
              <button className="fantasma" aria-label="Fechar" onClick={() => setVerLog(false)}>✕</button>
            </div>
            <div className="linhas">
              {[...log].reverse().map((l, i) => (
                <div key={i}><span style={{ color: cor(l.agente) }}>{nomes[l.agente]}</span>{"\n"}{l.texto}</div>
              ))}
            </div>
          </aside>
        )}
      </main>
      <form className="barra vidro" onSubmit={(e) => { e.preventDefault(); agir("gerar", { ajuste }).then(() => setAjuste("")); }}>
        <button type="button" className="fantasma" onClick={() => setVerLog(!verLog)} aria-expanded={verLog}>Registro</button>
        <label htmlFor="ajuste" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>Pedir ajuste</label>
        <input id="ajuste" value={ajuste} disabled={ocupado} onChange={(e) => setAjuste(e.target.value)} placeholder="Peça um ajuste: “deixa o celular girar mais devagar”" />
        {ocupado ? (
          <button type="button" className="claro" onClick={() => agir("parar")}>Parar</button>
        ) : ajuste.trim() ? (
          <button className="claro">Enviar ajuste</button>
        ) : (
          <>
            {projeto.video && <button type="button" className="fantasma" onClick={() => agir("abrir-pasta")}>Abrir pasta</button>}
            <button type="button" className="claro" onClick={() => agir("render")}>Renderizar MP4</button>
          </>
        )}
      </form>
    </>
  );
}
