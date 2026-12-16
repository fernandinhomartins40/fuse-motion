import { useCallback, useEffect, useRef, useState } from "react";
import { api, type Estado, type Projeto } from "./api";
import { PassoEstilo } from "./PassoEstilo";
import { PassoMarca } from "./PassoMarca";
import { PassoRoteiro } from "./PassoRoteiro";
import { Estudio } from "./Estudio";

const PASSOS = ["1 · Estilo", "2 · Marca", "3 · Roteiro e voz", "4 · Estúdio"];

export function App() {
  const [estado, setEstado] = useState<Estado>();
  const [projeto, setProjeto] = useState<Projeto>();
  const [passo, setPasso] = useState(0);
  const [erro, setErro] = useState("");
  const [nome, setNome] = useState("");
  const salvando = useRef<number>();

  const carregarEstado = useCallback(() => api<Estado>("/estado").then(setEstado).catch((e) => setErro(e.message)), []);
  useEffect(() => {
    carregarEstado();
    // #/<projeto>/<passo>: recarregar a página volta para o mesmo lugar
    const [, id, p] = location.hash.split("/");
    if (id) abrir(id, Number(p) || 0).catch(() => (location.hash = ""));
  }, [carregarEstado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    history.replaceState(null, "", projeto ? `#/${projeto.id}/${passo}` : "#");
  }, [projeto?.id, passo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Enquanto a oficina instala, pergunta de novo.
  useEffect(() => {
    if (estado?.oficina !== "instalando") return;
    const t = setTimeout(carregarEstado, 3000);
    return () => clearTimeout(t);
  }, [estado, carregarEstado]);

  const abrir = async (id: string, p = 0) => {
    setErro("");
    setProjeto(await api<Projeto>(`/projetos/${id}`));
    setPasso(p);
  };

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

  const criar = async () => {
    try {
      const p = await api<{ id: string }>("/projetos", "POST", { nome });
      setNome("");
      carregarEstado();
      await abrir(p.id);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const ir = async (p: number) => {
    try {
      await salvarAgora();
      setPasso(p);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  return (
    <div className="app">
      <div className="fundo" aria-hidden="true">
        <i style={{ width: "46vmax", height: "46vmax", left: "-18vmax", top: "-22vmax", background: "#c25a30", opacity: 0.42 }} />
        <i style={{ width: "40vmax", height: "40vmax", right: "-15vmax", top: "-20vmax", background: "#14936c", opacity: 0.38 }} />
        <i style={{ width: "56vmax", height: "44vmax", left: "34vmax", bottom: "-30vmax", background: "#1f63c4", opacity: 0.46 }} />
      </div>
      <header className="topo">
        <button className="logo" onClick={() => { setProjeto(undefined); carregarEstado(); }}>
          <i />
          Fuseco Motion
        </button>
        {projeto && (
          <nav aria-label="Passos do vídeo" className="abas vidro">
            {PASSOS.map((n, i) => (
              <button key={n} aria-current={passo === i ? "page" : undefined} onClick={() => ir(i)}>
                {n}
              </button>
            ))}
          </nav>
        )}
        <div className="espaco" />
        {estado && estado.oficina !== "pronta" && (
          <span className="pilula vidro" role="status">
            <span className="ponto pulso" style={{ background: estado.oficina === "erro" ? "#ff8a8a" : "var(--aviso)" }} />
            {estado.oficina === "erro" ? "O motor de vídeo não instalou" : "Instalando o motor de vídeo…"}
          </span>
        )}
        {projeto && <span className="pilula vidro"><span className="ponto" style={{ background: projeto.marca.cores.principal }} />{projeto.nome}</span>}
      </header>

      {erro && <p role="alert" className="erro" style={{ position: "relative", zIndex: 2, textAlign: "center", margin: "10px 0 0" }}>{erro}</p>}

      {!estado ? null : !projeto ? (
        <main className="inicio">
          <h1>Do estilo ao vídeo pronto, com as IAs que você já usa no Fuseco.</h1>
          <form className="barra vidro" style={{ margin: 0, width: "100%" }} onSubmit={(e) => { e.preventDefault(); criar(); }}>
            <label htmlFor="nome" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>Nome do vídeo</label>
            <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do vídeo ou do cliente, ex.: M2 Auto Center" />
            <button className="claro" disabled={!nome.trim()}>Novo vídeo →</button>
          </form>
          {estado.contas.length === 0 && <p className="erro">Nenhuma conta do Fuseco encontrada. Entre no Claude ou no Codex pelo Fuseco primeiro.</p>}
          <div className="lista">
            {estado.projetos.map((p) => (
              <button key={p.id} className="vidro" onClick={() => abrir(p.id, p.video ? 3 : 0)}>
                <b>{p.nome}</b>
                <span style={{ color: "var(--tinta2)" }}>{p.video ? "vídeo pronto" : estado.estilos.find((e) => e.id === p.estilo)?.nome}</span>
              </button>
            ))}
          </div>
        </main>
      ) : passo === 0 ? (
        <PassoEstilo estado={estado} projeto={projeto} mudar={mudar} proximo={() => ir(1)} />
      ) : passo === 1 ? (
        <PassoMarca projeto={projeto} mudar={mudar} setProjeto={setProjeto} proximo={() => ir(2)} />
      ) : passo === 2 ? (
        <PassoRoteiro estado={estado} projeto={projeto} mudar={mudar} recarregar={carregarEstado}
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
        <Estudio estado={estado} projeto={projeto} recarregar={() => abrir(projeto.id, 3)} />
      )}
    </div>
  );
}
