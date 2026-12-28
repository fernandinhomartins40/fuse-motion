import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Settings, Tags } from "lucide-react";
import { api, type Estado, type Licenca, type Projeto } from "./api";
import { Contas } from "./Contas";
import { Entrar } from "./Entrar";
import { Logo } from "./Logo";
import { Marcas } from "./Marcas";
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
  const [marcaNova, setMarcaNova] = useState(""); // marca de cliente do vídeo novo
  const [contas, setContas] = useState<boolean>(); // sem valor = ainda não mexeu: abre sozinha se não houver IA conectada
  const [verMarcas, setVerMarcas] = useState(false); // cadastro de marcas
  const salvando = useRef<number>();
  const pendente = useRef<Partial<Projeto>>({}); // mudanças ainda não gravadas, juntas

  const carregarEstado = useCallback(() => api<Estado>("/estado").then(setEstado).catch((e) => setErro(e.message)), []);
  const verContas = contas ?? (!!estado && !estado.contas.some((c) => c.logado));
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
    pendente.current = { ...pendente.current, ...parcial };
    clearTimeout(salvando.current);
    salvando.current = window.setTimeout(() => salvarAgora(novo.id).then(() => setErro("")).catch((e) => setErro(e.message)), 500);
  };
  /** Grava só o que mudou: mandar o projeto inteiro apagava o roteiro que a IA tinha acabado de escrever. */
  const salvarAgora = async (id = projeto?.id) => {
    clearTimeout(salvando.current);
    const mudou = pendente.current;
    if (!id || !Object.keys(mudou).length) return;
    pendente.current = {};
    await api(`/projetos/${id}`, "PUT", mudou);
  };
  const ir = async (p: number) => {
    try {
      await salvarAgora();
      if (projeto) await abrir(projeto.id, p); // a IA pode ter mudado o roteiro ou as cenas enquanto isso
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  const criar = async () => {
    try {
      const p = await api<{ id: string }>("/projetos", "POST", { nome, marca: marcaNova || undefined });
      setNome("");
      carregarEstado();
      await abrir(p.id, 0);
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  /** Volta ao início com a marca já escolhida, pronto para dar nome ao vídeo. */
  const videoDaMarca = async (id: string) => {
    await trocarProjeto(NOVO);
    setMarcaNova(id);
    setTimeout(() => document.querySelector<HTMLInputElement>(".barra-inicio input")?.focus());
  };
  const trocarProjeto = async (id: string) => {
    setVerMarcas(false);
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
            <button key={n} disabled={!projeto} aria-current={projeto && !verContas && !verMarcas && passo === i ? "page" : undefined} onClick={() => { setContas(false); setVerMarcas(false); void ir(i); }}>{n}</button>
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
        <button className="icone-btn" aria-label="Marcas" title="Marcas dos clientes" aria-pressed={verMarcas && !verContas} onClick={async () => { await salvarAgora().catch(() => undefined); setContas(false); setVerMarcas(verContas || !verMarcas); }}><Tags size={23} /></button>
        <button className="icone-btn" aria-label="Contas e equipe" title="Contas e equipe" aria-pressed={verContas} onClick={() => setContas(!verContas)}><Settings size={24} /></button>
      </header>

      {!estado ? (
        <main className="inicio">{erro && <p className="erro" role="alert">{erro}</p>}</main>
      ) : verContas ? (
        <Contas estado={estado} licenca={licenca} sair={sair} recarregar={carregarEstado} fechar={() => {
          setContas(false);
          if (projeto) void abrir(projeto.id); // a equipe do vídeo pode ter mudado
        }} />
      ) : verMarcas ? (
        <Marcas estado={estado} recarregar={carregarEstado} fechar={() => setVerMarcas(false)} novoVideo={(id) => void videoDaMarca(id)} />
      ) : !projeto ? (
        <main className="inicio">
          <div>
            <h1>Do estilo ao vídeo pronto, <em>feito por IA.</em></h1>
            <form className="barra barra-inicio" onSubmit={(e) => { e.preventDefault(); criar(); }}>
              <label className="caixa-pedido">
                <span className="oculto">Nome do vídeo</span>
                <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome do vídeo, ex.: Promoção de dezembro" />
                {estado.marcas.length > 0 && (
                  <select className="marca-nova" aria-label="Marca do cliente" value={marcaNova} onChange={(e) => setMarcaNova(e.target.value)}>
                    <option value="">Marca nova</option>
                    {estado.marcas.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
                  </select>
                )}
              </label>
              <button className="lima" disabled={!nome.trim()}>Novo vídeo <ArrowRight size={22} /></button>
            </form>
            {erro && <p className="erro" role="alert">{erro}</p>}
            {estado.versaoNova && <p className="aviso novidade" role="status">Saiu a versão {estado.versaoNova.versao}. <a href={estado.versaoNova.link} target="_blank" rel="noreferrer">Baixar</a> Feche o app antes de instalar: seus vídeos continuam aqui.</p>}
            {!estado.contas.some((c) => c.logado) && <p className="aviso">Nenhuma IA conectada. <button onClick={() => setContas(true)}>Entrar no Claude ou no ChatGPT</button></p>}
            <button className="link ver-marcas" onClick={() => setVerMarcas(true)}><Tags size={17} aria-hidden="true" /> {estado.marcas.length ? "Ver as marcas dos clientes" : "Faz vídeos para vários clientes? Cadastre a marca de cada um"}</button>
            {/* Vídeos agrupados por cliente: quem faz vídeo para vários clientes acha cada um no seu grupo. */}
            {[...estado.marcas.map((m) => ({ m, lista: estado.projetos.filter((p) => p.marcaId === m.id) })), { m: undefined, lista: estado.projetos.filter((p) => !estado.marcas.some((m) => m.id === p.marcaId)) }]
              .filter((g) => g.lista.length || g.m)
              .map(({ m, lista }) => (
                <section key={m?.id ?? "sem"} className="grupo-marca" aria-label={m?.nome ?? "Outros vídeos"}>
                  {(m || estado.marcas.length > 0) && (
                    <h2>
                      {m?.logo ? <img src={`/api/marcas/${m.id}/arquivos/marca/${encodeURIComponent(m.logo)}`} alt="" /> : <i style={{ background: m?.cores.principal ?? "var(--texto3)" }} />}
                      {m?.nome ?? "Outros vídeos"}
                      {m && <button className="link" onClick={() => void videoDaMarca(m.id)}>+ Vídeo</button>}
                    </h2>
                  )}
                  <div className="projetos">
                    {lista.map((p) => (
                      <button key={p.id} className="cartao" onClick={() => abrir(p.id, p.video ? 3 : 0)}>
                        <b>{p.nome}</b>
                        <small>{p.video ? "Vídeo pronto" : estado.estilos.find((e) => e.id === p.estilo)?.nome}</small>
                      </button>
                    ))}
                    {!lista.length && <p className="sub">Nenhum vídeo desta marca ainda.</p>}
                  </div>
                </section>
              ))}
          </div>
        </main>
      ) : passo === 0 ? (
        <PassoEstilo estado={estado} projeto={projeto} mudar={mudar} proximo={() => ir(1)} recarregar={carregarEstado} />
      ) : passo === 1 ? (
        <PassoMarca estado={estado} projeto={projeto} mudar={mudar} salvar={salvarAgora} setProjeto={setProjeto} proximo={() => ir(2)} recarregar={carregarEstado} />
      ) : passo === 2 ? (
        <PassoRoteiro estado={estado} projeto={projeto} mudar={mudar} salvar={salvarAgora} recarregar={() => abrir(projeto.id)} abrirContas={() => setContas(true)}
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
        <Estudio key={projeto.id} estado={estado} projeto={projeto} recarregar={() => abrir(projeto.id)} abrirContas={() => setContas(true)} />
      )}

      {erro && projeto && <p role="alert" className="erro" style={{ position: "fixed", left: 20, bottom: 84, margin: 0 }}>{erro}</p>}
    </div>
  );
}
