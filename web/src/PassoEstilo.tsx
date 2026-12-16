import { useState } from "react";
import { ArrowRight, Check, Search, Sparkles, Star } from "lucide-react";
import type { Estado, Projeto } from "./api";
import { Miniatura } from "./Miniatura";
import { Previa, usePrevia } from "./Previa";

const FILTROS = [
  ["todos", "Todos"],
  ["produto", "Produto"],
  ["tipografia", "Tipografia"],
  ["3d", "3D"],
  ["favoritos", "Favoritos"],
] as const;
const lerFavoritos = (): string[] => JSON.parse(localStorage.getItem("fusemotion:favoritos") ?? "[]");

/** Passo 1: galeria de estilos à esquerda, a prévia real do vídeo à direita. */
export function PassoEstilo({ estado, projeto, mudar, proximo }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; proximo: () => void }) {
  const ponte = usePrevia();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<(typeof FILTROS)[number][0]>("todos");
  const [favoritos, setFavoritos] = useState(lerFavoritos);
  const termo = busca.trim().toLowerCase();
  const lista = estado.estilos.filter(
    (e) =>
      (filtro === "todos" || (filtro === "favoritos" ? favoritos.includes(e.id) : e.categoria === filtro)) &&
      (!termo || `${e.nome} ${e.resumo}`.toLowerCase().includes(termo)),
  );
  const favoritar = (id: string) => {
    const novo = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    localStorage.setItem("fusemotion:favoritos", JSON.stringify(novo));
    setFavoritos(novo);
  };

  return (
    <>
      <main className="dividido" style={{ gridTemplateColumns: "minmax(0, 1.25fr) minmax(380px, 1fr)" }}>
        <section className="coluna" aria-labelledby="t-estilo">
          <h1 className="titulo" id="t-estilo">Escolha o estilo.</h1>
          <label className="busca">
            <Search size={24} aria-hidden="true" />
            <span className="oculto">Buscar estilo</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar entre ${estado.estilos.length} estilos`} />
          </label>
          <div className="filtros" role="group" aria-label="Filtrar estilos">
            {FILTROS.map(([id, nome]) => (
              <button key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{nome}</button>
            ))}
          </div>
          <div className="grade-estilos" role="radiogroup" aria-label="Estilos">
            {lista.map((e) => {
              const sel = e.id === projeto.estilo;
              return (
                <div key={e.id} className="estilo">
                  <button className="escolher" role="radio" aria-checked={sel} title={e.resumo} onClick={() => mudar({ estilo: e.id })}>
                    <div className="mini">
                      <Miniatura id={e.id} />
                      {sel && <span className="marcado"><Check size={18} strokeWidth={3} /></span>}
                    </div>
                    <b>{e.nome}</b>
                  </button>
                  <button className="favorito" aria-pressed={favoritos.includes(e.id)} aria-label={`Favoritar ${e.nome}`} onClick={() => favoritar(e.id)}>
                    <Star size={16} fill={favoritos.includes(e.id) ? "currentColor" : "none"} />
                  </button>
                </div>
              );
            })}
          </div>
          {!lista.length && <p className="vazio-lista">{filtro === "favoritos" ? "Nenhum favorito ainda. Passe o mouse num estilo e toque na estrela." : "Nenhum estilo com esse nome."}</p>}
        </section>
        <section className="coluna palco pontilhado" aria-label="Prévia">
          <Previa estado={estado} projeto={projeto} ponte={ponte} controles="simples" />
        </section>
      </main>
      <div className="barra">
        <label className="caixa-pedido">
          <Sparkles size={24} aria-hidden="true" />
          <span className="oculto">Descreva o vídeo</span>
          <input value={projeto.roteiro.pedido} placeholder="Descreva o vídeo ou cole uma referência" onChange={(e) => mudar({ roteiro: { ...projeto.roteiro, pedido: e.target.value } })} />
        </label>
        <button className="lima" onClick={proximo}>Usar este estilo <ArrowRight size={22} /></button>
      </div>
    </>
  );
}
