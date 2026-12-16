import type { Estado, Projeto } from "./api";
import { Previa } from "./Previa";

/** Passo 1: estilos da galeria em órbita; no centro, a prévia real do projeto. */
export function PassoEstilo({ estado, projeto, mudar, proximo }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; proximo: () => void }) {
  const escolhido = estado.estilos.find((e) => e.id === projeto.estilo) ?? estado.estilos[0];
  const metade = Math.ceil(estado.estilos.length / 2);
  return (
    <>
      <main className="palco">
        <div className="centro">
          <Previa estado={estado} projeto={projeto} />
        </div>
        <div role="radiogroup" aria-label="Estilos da galeria">
          {estado.estilos.map((e, i) => {
            const esquerda = i < metade;
            const n = esquerda ? i : i - metade;
            const total = esquerda ? metade : estado.estilos.length - metade;
            return (
              <button key={e.id} role="radio" aria-checked={e.id === escolhido.id}
                className={`orbita vidro${e.id === escolhido.id ? " anel" : ""}`}
                style={{ left: esquerda ? `${13 + (n % 2) * 4}%` : `${87 - (n % 2) * 4}%`, top: `${14 + (n * 68) / Math.max(1, total - 1)}%`, width: 240 }}
                onClick={() => mudar({ estilo: e.id })}>
                <span><b>{e.nome}</b><small>{e.fonte}</small></span>
              </button>
            );
          })}
        </div>
        <div className="legenda" style={{ top: "calc(44% + 300px)" }}>
          <div className="rotulo">Escolhendo o estilo · {escolhido.nome}</div>
          <p>{escolhido.resumo}</p>
        </div>
      </main>
      <div className="barra vidro">
        <label htmlFor="pedido" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>Descreva o vídeo</label>
        <input id="pedido" value={projeto.roteiro.pedido} placeholder="Descreva o vídeo: público, tom, o que não pode faltar"
          onChange={(e) => mudar({ roteiro: { ...projeto.roteiro, pedido: e.target.value } })} />
        <button className="claro" onClick={proximo}>Usar este estilo →</button>
      </div>
    </>
  );
}
