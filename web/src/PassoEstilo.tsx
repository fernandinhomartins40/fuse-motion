import { useState } from "react";
import { ArrowRight, Check, Crown, Lock, Search, Sparkles, Star } from "lucide-react";
import type { Estado, Projeto } from "./api";
import { Compra } from "./Compra";
import { Miniatura } from "./Miniatura";

const NOMES: Record<string, string> = { tipografia: "Tipografia", produto: "Produto", "3d": "3D", ilustracao: "Ilustração", abstrato: "Abstrato", retro: "Retrô" };
const lerFavoritos = (): string[] => JSON.parse(localStorage.getItem("fusemotion:favoritos") ?? "[]");

/** Passo 1: galeria de estilos à esquerda, a prévia do estilo escolhido à direita. Tudo vem do site. */
export function PassoEstilo({ estado, projeto, mudar, proximo, recarregar }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; proximo: () => void; recarregar: () => void }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [doPacote, setDoPacote] = useState(""); // dentro de Premium: vazio mostra todos os pacotes
  const [favoritos, setFavoritos] = useState(lerFavoritos);
  const [sobre, setSobre] = useState<string>();
  const [semVideo, setSemVideo] = useState<string>();
  // Premium ainda não comprado: dá para ver a prévia, mas só vira o estilo do vídeo depois da compra.
  const [vendo, setVendo] = useState<string>();
  const filtros = [["todos", "Todos"], ["premium", "Premium"], ...[...new Set(estado.estilos.map((e) => e.categoria))].map((c) => [c, NOMES[c] ?? c]), ["favoritos", "Favoritos"]];
  const atual = estado.estilos.find((e) => e.id === projeto.estilo) ?? estado.estilos[0];
  const mostrado = estado.estilos.find((e) => e.id === vendo) ?? atual;
  const pacote = estado.pacotes.find((p) => p.id === mostrado.pacote);
  const escolher = (id: string, livre: boolean) => {
    setVendo(livre ? undefined : id);
    if (livre) mudar({ estilo: id });
  };
  const termo = busca.trim().toLowerCase();
  const lista = estado.estilos.filter(
    (e) =>
      (filtro === "todos" || (filtro === "favoritos" ? favoritos.includes(e.id) : filtro === "premium" ? !!e.pacote && (!doPacote || e.pacote === doPacote) : e.categoria === filtro)) &&
      (!termo || `${e.nome} ${e.resumo}`.toLowerCase().includes(termo)),
  );
  const favoritar = (id: string) => {
    const novo = favoritos.includes(id) ? favoritos.filter((f) => f !== id) : [...favoritos, id];
    localStorage.setItem("fusemotion:favoritos", JSON.stringify(novo));
    setFavoritos(novo);
  };

  return (
    <>
      <main className="dividido com-previa">
        <section className="coluna" aria-labelledby="t-estilo">
          <h1 className="titulo" id="t-estilo">Escolha o estilo.</h1>
          <label className="busca">
            <Search size={24} aria-hidden="true" />
            <span className="oculto">Buscar estilo</span>
            <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`Buscar entre ${estado.estilos.length} estilos`} />
          </label>
          <div className="filtros" role="group" aria-label="Filtrar estilos">
            {filtros.map(([id, nome]) => (
              <button key={id} aria-pressed={filtro === id} onClick={() => setFiltro(id)}>{nome}</button>
            ))}
          </div>
          {filtro === "premium" && (
            <div className="filtros pacotes" role="group" aria-label="Filtrar pacotes">
              {[{ id: "", nome: "Todos os pacotes" }, ...estado.pacotes].map((p) => (
                <button key={p.id} aria-pressed={doPacote === p.id} onClick={() => setDoPacote(p.id)}>{p.nome}</button>
              ))}
            </div>
          )}
          <div className="grade-estilos" role="radiogroup" aria-label="Estilos">
            {lista.map((e) => {
              const sel = e.id === atual.id;
              const nomePacote = estado.pacotes.find((p) => p.id === e.pacote)?.nome;
              return (
                <div key={e.id} className="estilo">
                  <button className="escolher" role="radio" aria-checked={sel} title={e.resumo} onClick={() => escolher(e.id, e.liberado)} onMouseEnter={() => setSobre(e.id)} onMouseLeave={() => setSobre(undefined)}>
                    <div className="mini">
                      <Miniatura key={e.id} base={`${estado.galeria}/${e.id}`} tocar={sobre === e.id} />
                      {sel && <span className="marcado"><Check size={18} strokeWidth={3} /></span>}
                      {e.pacote && <span className={`selo-premium${e.liberado ? " meu" : ""}`}>{e.liberado ? <Crown size={13} /> : <Lock size={13} />} {nomePacote}</span>}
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
          <div className="quadro-area">
            <div className="quadro">
              {semVideo === mostrado.id ? (
                <div className="vazio">Sem internet para mostrar a prévia. O estilo funciona mesmo assim.</div>
              ) : (
                <video key={mostrado.id} src={`${estado.galeria}/${mostrado.id}.mp4`} poster={`${estado.galeria}/${mostrado.id}.webp`} aria-label={`Prévia do estilo ${mostrado.nome}`} autoPlay muted loop playsInline controls disablePictureInPicture controlsList="nodownload nofullscreen noremoteplayback" onError={() => setSemVideo(mostrado.id)} />
              )}
            </div>
          </div>
          <p className="sobre-estilo"><b>{mostrado.nome}</b>{mostrado.resumo}</p>
          {pacote && !mostrado.liberado && <Compra key={pacote.id} pacote={pacote} liberar={recarregar} />}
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
