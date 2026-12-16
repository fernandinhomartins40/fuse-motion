import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Settings, X } from "lucide-react";
import { api, type Estado, type Licenca, type Projeto } from "./api";
import { Entrar } from "./Entrar";
import { IconeIa } from "./IconeIa";
import { Logo } from "./Logo";
import { PassoEstilo } from "./PassoEstilo";
import { PassoMarca } from "./PassoMarca";
import { PassoRoteiro } from "./PassoRoteiro";
import { Estudio } from "./Estudio";

const PASSOS = ["01 Estilo", "02 Marca", "03 Roteiro e voz", "04 Estúdio"];
const NOVO = "__novo__";

export function App() {
  const [licenca, setLicenca] = useState<Licenca>();
  useEffect(() => {
    api<Licenca>("/licenca").then(setLicenca).catch(() => setLicenca({ exigida: true, ativa: false, erro: "O app não respondeu. Feche e abra de novo." }));
  }, []);
  if (!licenca) return <div className="app" />;
  if (!licenca.ativa) return <Entrar licenca={licenca} aoEntrar={setLicenca} />;
  return <Painel licenca={licenca} sair={() => api<Licenca>("/licenca/sair", "POST").then(setLicenca)} />;
}

function Painel({ licenca, sair }: { licenca: Licenca; sair: () => void }) {
  const [estado, setEstado] = useState<Estado>();
  const [projeto, setProjeto] = useState<Projeto>();
  const [passo, setPasso] = useState(0);
  const [erro, setErro] = useState("");
  const [nome, setNome] = useState("");
  const [ajustes, setAjustes] = useState(false);
  const salvando = useRef<number>();

  const carregarEstado = useCallback(() => api<Estado>("/estado").then(setEstado).catch((e) => setErro(e.message)), []);
  const abrir = useCallback(async (id: string, p?: number) => {
    setErro("");
    const novo = await api<Projeto>(`/projetos/${id}`);
    setProjeto(novo);
    if (p !== undefined) setPasso(p);
  }, []);

  useEffect(() => {
    carregarEstado();
    // #/<projeto>/<passo>: recarregar a página volta para o mesmo lugar
    const [, id, p] = location.hash.split("/");
    if (id) abrir(id, Number(p) || 0).catch(() => history.replaceState(null, "", "#"));
  }, [carregarEstado, abrir]);
  useEffect(() => {
    history.replaceState(null, "", projeto ? `#/${projeto.id}/${passo}` : "#");
  }, [projeto?.id, passo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (estado?.oficina !== "instalando") return;
    const t = setTimeout(carregarEstado, 3000);
    return () => clearTimeout(t);
  }, [estado, carregarEstado]);

  /** Muda o projeto na tela e grava depois de uma pausa curta. */
  const mudar = (parcial: Partial<Projeto>) => {
    if (!projeto) return;
    const novo = { ...projeto, ...parcial };
    setProjeto(novo);
    clearTimeout(salvando.current);
    salvando.current = window.setTimeout(() => api(`/projetos/${novo.id}`, "PUT", parcial).then(() => setErro("")).catch((e) => setErro(e.message)), 500);
  };
  const salvarAgora = async () => {
    if (!projeto) return;
    clearTimeout(salvando.current);
    await api(`/projetos/${projeto.id}`, "PUT", projeto);
  };
  const ir = async (p: number) => {
    try {
      await salvarAgora();
      setPasso(p);
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  const criar = async () => {
    try {
      const p = await api<{ id: string }>("/projetos", "POST", { nome });
      setNome("");
      carregarEstado();
      await abrir(p.id, 0);
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  const trocarProjeto = async (id: string) => {
    await salvarAgora().catch(() => undefined);
    if (id === NOVO) return setProjeto(undefined);
    await abrir(id, 0);
  };

  return (
    <div className="app">
      <header className="topo">
        <Logo aoClicar={() => trocarProjeto(NOVO)} />
        <span className="sep" aria-hidden="true" />
        <nav className="abas" aria-label="Passos do vídeo">
          {PASSOS.map((n, i) => (
            <button key={n} disabled={!projeto} aria-current={projeto && passo === i ? "page" : undefined} onClick={() => ir(i)}>{n}</button>
          ))}
        </nav>
        <label className="seletor">
          <span className="oculto">Projeto</span>
          <select value={projeto?.id ?? NOVO} onChange={(e) => trocarProjeto(e.target.value)}>
            {!projeto && <option value={NOVO}>Escolha um vídeo</option>}
            {estado?.projetos.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
            {projeto && <option value={NOVO}>+ Novo vídeo</option>}
          </select>
          <ChevronDown size={20} aria-hidden="true" />
        </label>
        <span className="sep" aria-hidden="true" />
        <button className="icone-btn" aria-label="Configurações" onClick={() => setAjustes(true)}><Settings size={26} /></button>
      </header>

      {!estado ? (
        <main className="inicio">{erro && <p className="erro" role="alert">{erro}</p>}</main>
      ) : !projeto ? (
        <main className="inicio">
          <div>
            <h1>Do estilo ao vídeo pronto, <em>feito por IA.</em></h1>
            <form className="barra" style={{ padding: 0, border: 0 }} onSubmit={(e) => { e.preventDefault(); criar(); }}>
              <label className="caixa-pedido">
                <span className="oculto">Nome do vídeo</span>
                <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do produto ou do cliente, ex.: Sonic One" />
              </label>
              <button className="lima" disabled={!nome.trim()}>Novo vídeo <ArrowRight size={22} /></button>
            </form>
            {erro && <p className="erro" role="alert">{erro}</p>}
            {!estado.contas.some((c) => c.logado) && <p className="erro">Nenhuma conta do Claude Code ou do Codex com login neste PC. Entre em uma delas para a IA montar os vídeos.</p>}
            <div className="projetos">
              {estado.projetos.map((p) => (
                <button key={p.id} className="cartao" onClick={() => abrir(p.id, p.video ? 3 : 0)}>
                  <b>{p.nome}</b>
                  <small>{p.video ? "Vídeo pronto" : estado.estilos.find((e) => e.id === p.estilo)?.nome}</small>
                </button>
              ))}
            </div>
          </div>
        </main>
      ) : passo === 0 ? (
        <PassoEstilo estado={estado} projeto={projeto} mudar={mudar} proximo={() => ir(1)} />
      ) : passo === 1 ? (
        <PassoMarca estado={estado} projeto={projeto} mudar={mudar} setProjeto={setProjeto} proximo={() => ir(2)} />
      ) : passo === 2 ? (
        <PassoRoteiro estado={estado} projeto={projeto} mudar={mudar} recarregar={() => abrir(projeto.id)} abrirAjustes={() => setAjustes(true)}
          gerar={async () => {
            try {
              await salvarAgora();
              await api(`/projetos/${projeto.id}/gerar`, "POST", {});
              setPasso(3);
            } catch (e) {
              setErro((e as Error).message);
            }
          }} />
      ) : (
        <Estudio estado={estado} projeto={projeto} recarregar={() => abrir(projeto.id)} />
      )}

      {erro && projeto && <p role="alert" className="erro" style={{ position: "fixed", left: 28, bottom: 96, margin: 0 }}>{erro}</p>}
      {ajustes && estado && <Ajustes estado={estado} licenca={licenca} sair={sair} fechar={() => setAjustes(false)} recarregar={carregarEstado} />}
    </div>
  );
}

/** Gaveta de configurações: chaves das vozes (cofre do Windows) e contas de IA encontradas no PC. */
function Ajustes({ estado, licenca, sair, fechar, recarregar }: { estado: Estado; licenca: Licenca; sair: () => void; fechar: () => void; recarregar: () => void }) {
  const [valores, setValores] = useState({ elevenlabs: "", openai: "" });
  const [msg, setMsg] = useState("");
  const guardar = async (s: "elevenlabs" | "openai") => {
    try {
      await api(`/chaves/${s}`, "PUT", { chave: valores[s] });
      setValores({ ...valores, [s]: "" });
      setMsg("Chave guardada no cofre do Windows.");
      recarregar();
    } catch (e) {
      setMsg((e as Error).message);
    }
  };
  const remover = async (s: "elevenlabs" | "openai") => {
    await api(`/chaves/${s}`, "DELETE");
    recarregar();
  };
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar();
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [fechar]);
  return (
    <>
      <button className="gaveta-fundo" aria-label="Fechar configurações" onClick={fechar} />
      <aside className="gaveta" role="dialog" aria-modal="true" aria-labelledby="t-ajustes">
        <div className="cab"><h2 id="t-ajustes">Configurações</h2><button className="icone-btn" aria-label="Fechar" onClick={fechar}><X size={22} /></button></div>
        {licenca.exigida && (
          <>
            <h3>Licença</h3>
            <div className="conta">
              <span className="nome">{licenca.email}<br /><small>Plano anual até {new Date(licenca.licencaAte ?? "").toLocaleDateString("pt-BR")}</small></span>
              <button className="contorno" style={{ height: 32 }} onClick={sair}>Sair</button>
            </div>
          </>
        )}
        <h3>Chaves de voz</h3>
        {(["elevenlabs", "openai"] as const).map((s) => (
          <div key={s} className="conta" style={{ display: "block" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <b>{s === "openai" ? "OpenAI" : "ElevenLabs"}</b>
              {estado.chaves[s] ? <span style={{ display: "flex", gap: 10, alignItems: "center" }}><small style={{ color: "var(--lima)" }}>Guardada</small><button className="contorno" style={{ height: 32 }} onClick={() => remover(s)}>Remover</button></span> : <small>Sem chave</small>}
            </div>
            {!estado.chaves[s] && (
              <form onSubmit={(e) => { e.preventDefault(); guardar(s); }}>
                <label className="oculto" htmlFor={`chave-${s}`}>Chave da {s}</label>
                <input id={`chave-${s}`} type="password" autoComplete="off" value={valores[s]} placeholder={s === "openai" ? "sk-…" : "sk_…"} onChange={(e) => setValores({ ...valores, [s]: e.target.value })} />
                <button className="lima pequeno" disabled={!valores[s]}>Guardar</button>
              </form>
            )}
          </div>
        ))}
        {msg && <p role="status" className="sub">{msg}</p>}
        <h3>Contas de IA neste PC</h3>
        {estado.contas.map((c) => (
          <div key={c.id} className="conta">
            <IconeIa provedor={c.provedor} />
            <span className="nome">{c.nome}</span>
            <small style={{ color: c.logado ? "var(--lima)" : undefined }}>{c.logado ? "Com login" : "Sem login"}</small>
          </div>
        ))}
        <p className="sub" style={{ fontSize: 14 }}>A conta de cada tarefa é escolhida em Roteiro e voz. O Fusemotion nunca troca de conta sozinho.</p>
      </aside>
    </>
  );
}
