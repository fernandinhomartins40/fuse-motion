import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { api, type Estado, type MarcaSalva } from "./api";
import { type DadosMarca, EditorMarca } from "./EditorMarca";

const quantos = (n: number) => (n === 0 ? "Nenhum vídeo ainda" : `${n} ${n === 1 ? "vídeo" : "vídeos"}`);

/** Cadastro de marcas: uma por cliente, com logo, imagens, cores e fontes, para usar em qualquer vídeo. */
export function Marcas({ estado, recarregar, fechar, novoVideo }: { estado: Estado; recarregar: () => Promise<void>; fechar: () => void; novoVideo: (id: string) => void }) {
  const [aberta, setAberta] = useState<string>();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const criar = async () => {
    try {
      const { marcaId } = await api<{ marcaId: string }>("/marcas", "POST", { nome });
      setNome("");
      setErro("");
      await recarregar();
      setAberta(marcaId);
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  const apagar = async (m: MarcaSalva) => {
    if (!confirm(`Apagar a marca ${m.nome}? Logo e imagens dela saem do cadastro. Os vídeos já criados continuam como estão.`)) return;
    try {
      await api(`/marcas/${m.id}`, "DELETE");
      setErro("");
      await recarregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  if (aberta) return <EditarMarca key={aberta} id={aberta} estado={estado} voltar={async () => { await recarregar(); setAberta(undefined); }} novoVideo={async () => { await recarregar(); novoVideo(aberta); }} />;

  return (
    <main className="marcas" aria-labelledby="t-marcas">
      <div className="marcas-miolo">
        <header>
          <div>
            <h1 className="titulo" id="t-marcas">Marcas</h1>
            <p className="sub">Uma para cada cliente. Cadastre uma vez e use em quantos vídeos quiser.</p>
          </div>
          <button className="contorno" onClick={fechar}><ArrowLeft size={17} /> Voltar</button>
        </header>
        <form className="nova-marca" onSubmit={(e) => { e.preventDefault(); void criar(); }}>
          <label className="campo-linha"><span className="oculto">Nome da marca nova</span><input value={nome} maxLength={80} placeholder="Nome do cliente ou da marca" onChange={(e) => setNome(e.target.value)} /></label>
          <button className="lima" disabled={!nome.trim()}><Plus size={20} /> Nova marca</button>
        </form>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <div className="grade-marcas">
          {estado.marcas.map((m) => (
            <article key={m.id} className="cartao cartao-marca" aria-label={m.nome}>
              <button className="capa" aria-label={`Editar ${m.nome}`} style={{ background: m.logo ? "#8b9097" : m.cores.fundo }} onClick={() => setAberta(m.id)}>
                {m.logo ? <img src={`/api/marcas/${m.id}/arquivos/marca/${encodeURIComponent(m.logo)}`} alt="" /> : <b style={{ color: m.cores.principal }}>{m.nome}</b>}
              </button>
              <div className="cores-marca" aria-hidden="true">{[m.cores.principal, m.cores.escura, m.cores.clara, m.cores.fundo].map((c, i) => <i key={i} style={{ background: c }} />)}</div>
              <div className="dados"><b title={m.nome}>{m.nome}</b><small>{quantos(m.videos)}</small></div>
              <div className="acoes">
                <button className="contorno" onClick={() => novoVideo(m.id)}><Plus size={16} /> Vídeo</button>
                <button className="icone-btn" aria-label={`Editar a marca ${m.nome}`} title="Editar" onClick={() => setAberta(m.id)}><Pencil size={17} /></button>
                <button className="icone-btn" aria-label={`Apagar a marca ${m.nome}`} title="Apagar" onClick={() => void apagar(m)}><Trash2 size={17} /></button>
              </div>
            </article>
          ))}
        </div>
        {!estado.marcas.length && <p className="sub">Nenhuma marca cadastrada ainda. Comece pelo nome do primeiro cliente.</p>}
      </div>
    </main>
  );
}

function EditarMarca({ id, estado, voltar, novoVideo }: { id: string; estado: Estado; voltar: () => Promise<void>; novoVideo: () => Promise<void> }) {
  const [dados, setDados] = useState<DadosMarca>();
  const [erro, setErro] = useState("");
  const atual = useRef<DadosMarca>();
  const espera = useRef<number>();
  const falta = useRef(false); // tem mudança ainda não gravada
  useEffect(() => {
    api<DadosMarca>(`/marcas/${id}`).then((d) => { atual.current = d; setDados(d); }).catch((e) => setErro(e.message));
    return () => void salvar().catch(() => undefined); // saiu pelo menu do topo: grava o que faltava
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const salvar = async () => {
    clearTimeout(espera.current);
    if (!falta.current || !atual.current) return;
    falta.current = false;
    try {
      await api(`/marcas/${id}`, "PUT", { marca: atual.current.marca });
      setErro("");
    } catch (e) {
      falta.current = true;
      setErro((e as Error).message);
      throw e;
    }
  };
  const mudar = (d: Partial<DadosMarca>) => {
    if (!atual.current) return;
    atual.current = { ...atual.current, ...d };
    setDados(atual.current);
    falta.current = true;
    clearTimeout(espera.current);
    espera.current = window.setTimeout(() => salvar().catch(() => undefined), 500);
  };
  const sair = (para: () => Promise<void>) => salvar().then(para).catch(() => undefined); // com erro, fica na tela e mostra

  return (
    <main className="marcas" aria-labelledby="t-editar">
      <div className="marcas-miolo estreito">
        <header>
          <div>
            <h1 className="titulo" id="t-editar">{dados?.marca.nome || "Marca"}</h1>
            <p className="sub">Tudo é salvo sozinho e vale para os próximos vídeos. Os já criados não mudam.</p>
          </div>
          <div className="acoes">
            <button className="contorno" onClick={() => void sair(voltar)}><ArrowLeft size={17} /> Marcas</button>
            <button className="lima" disabled={!dados} onClick={() => void sair(novoVideo)}>Criar vídeo <ArrowRight size={20} /></button>
          </div>
        </header>
        {erro && <p className="erro" role="alert">{erro}</p>}
        {dados && <EditorMarca dados={dados} base={`/marcas/${id}`} fontes={estado.fontes} mudar={mudar} />}
      </div>
    </main>
  );
}
