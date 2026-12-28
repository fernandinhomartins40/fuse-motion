import { useState } from "react";
import { ArrowRight, Eye, Plus, RefreshCw, Save, Smartphone, Sparkles } from "lucide-react";
import { api, arquivoPublico, type Estado, type Projeto } from "./api";
import { EditorMarca } from "./EditorMarca";
import { Microfone } from "./Microfone";
import { Previa, usePrevia } from "./Previa";

const pareceSite = (t: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(t.trim());

/** Passo 2: a marca do vídeo à esquerda (nova ou do cadastro); a prévia com ela aplicada à direita. */
export function PassoMarca({ estado, projeto, mudar, salvar, setProjeto, proximo, recarregar }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; salvar: () => Promise<void>; setProjeto: (p: Projeto) => void; proximo: () => void; recarregar: () => void }) {
  const ponte = usePrevia();
  const m = projeto.marca;
  const [aplicada, setAplicada] = useState(0); // muda ao trocar de marca: o editor recomeça com as imagens novas
  const [pedido, setPedido] = useState("");
  const [aviso, setAviso] = useState<{ texto: string; erro?: boolean }>();
  const marca = (parcial: Partial<Projeto["marca"]>) => mudar({ marca: { ...m, ...parcial } });
  const salva = estado.marcas.find((x) => x.id === projeto.marcaId);
  const nome = m.nome.trim() || projeto.nome;
  // Nome diferente do cadastro quase sempre é outro cliente: oferece uma marca nova, para não gravar um em cima do outro.
  const outroNome = !!salva && nome.toLowerCase() !== salva.nome.trim().toLowerCase();
  /** Usa uma marca do cadastro neste vídeo: troca dados, logo, telas e fontes. */
  const usarMarca = async (id: string) => {
    const nova = estado.marcas.find((x) => x.id === id);
    if (!nova) return;
    const perde = projeto.cenas.some(Boolean) ? " O vídeo pronto pode perder imagens até você pedir um ajuste." : "";
    if (!confirm(`Usar a marca ${nova.nome} neste vídeo? Logo, imagens, cores e fontes daqui são trocadas pelas do cadastro. O que não foi salvo nas marcas se perde.${perde}`)) return;
    try {
      await salvar(); // grava o que estava na fila: gravado depois, traria a marca antiga de volta
      await api(`/projetos/${projeto.id}/marca`, "POST", { marca: id });
      setProjeto(await api<Projeto>(`/projetos/${projeto.id}`));
      setAplicada(Date.now());
      setAviso({ texto: `Marca ${nova.nome} aplicada.` });
      recarregar();
    } catch (e) {
      setAviso({ texto: (e as Error).message, erro: true });
    }
  };
  const guardarMarca = async (nova: boolean) => {
    try {
      await salvar();
      await api("/marcas", "POST", { projeto: projeto.id, nova });
      setProjeto(await api<Projeto>(`/projetos/${projeto.id}`));
      setAviso({ texto: salva && !nova ? "Marca atualizada. Os próximos vídeos dela já saem assim." : "Marca salva. Escolha ela ao criar os próximos vídeos." });
      recarregar();
    } catch (e) {
      setAviso({ texto: (e as Error).message, erro: true });
    }
  };

  const aplicarPedido = () => {
    const t = pedido.trim();
    if (!t) return;
    if (pareceSite(t)) marca({ site: t.replace(/^https?:\/\//, "").replace(/\/$/, "") });
    else marca({ regras: [m.regras, t].filter(Boolean).join("\n") });
    setPedido("");
  };

  return (
    <>
      <main className="dividido com-previa">
        <section className="coluna" aria-labelledby="t-marca">
          <h1 className="titulo" id="t-marca">Identidade da marca</h1>
          <p className="sub">Defina os ativos da marca que vão guiar o estilo, o roteiro e a produção.</p>
          <div className="marca-cliente">
            <label><span>Marca do cliente</span>
              <select value={salva?.id ?? ""} onChange={(e) => void usarMarca(e.target.value)}>
                <option value="">{salva ? "Escolha outra marca" : "Marca só deste vídeo"}</option>
                {estado.marcas.filter((x) => x.id !== salva?.id).map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
                {salva && <option value={salva.id} disabled>{salva.nome}</option>}
              </select>
            </label>
            {salva && <button className="icone-btn" aria-label={`Trazer ${salva.nome} do cadastro de novo`} title="Trazer do cadastro de novo" onClick={() => void usarMarca(salva.id)}><RefreshCw size={17} /></button>}
            {(!salva || outroNome) && <button className="contorno" onClick={() => void guardarMarca(true)}><Plus size={16} /> Salvar {nome} nas marcas</button>}
            {salva && <button className="contorno" onClick={() => { if (!outroNome || confirm(`Isto muda a marca ${salva.nome} no cadastro, que passa a se chamar ${nome}. Para outro cliente, use Salvar nas marcas. Continuar?`)) void guardarMarca(false); }}><Save size={16} /> Atualizar {salva.nome}</button>}
            {aviso && <small role="status" className={aviso.erro ? "erro" : undefined}>{aviso.texto}</small>}
          </div>
          <EditorMarca key={`${projeto.id}/${aplicada}`} dados={projeto} base={`/projetos/${projeto.id}`} fontes={estado.fontes} mudar={mudar} temCenas={projeto.cenas.some(Boolean)} fonteLocal={(a) => arquivoPublico(estado, projeto, `fontes/${a}`)} />
        </section>

        <section className="coluna palco pontilhado" aria-label="Prévia da marca">
          <div className="cab-previa">
            <span><Eye size={26} aria-hidden="true" /> Prévia da marca</span>
            <span className="contorno mono" style={{ borderRadius: 10, fontSize: 15 }}><Smartphone size={18} aria-hidden="true" /> 9:16</span>
          </div>
          <Previa estado={estado} projeto={projeto} ponte={ponte} />
        </section>
      </main>
      <div className="barra">
        <form onSubmit={(e) => { e.preventDefault(); aplicarPedido(); }}>
          <Sparkles size={24} aria-hidden="true" />
          <label className="oculto" htmlFor="pedido-marca">Site da marca ou ajuste</label>
          <input id="pedido-marca" value={pedido} onChange={(e) => setPedido(e.target.value)} placeholder="Cole o site da marca ou descreva um ajuste" />
          <Microfone aoTexto={(t) => setPedido((x) => (x.trim() ? `${x.trim()} ${t}` : t))} marca={m.nome} />
        </form>
        <button className="lima" onClick={proximo}>Roteiro e voz <ArrowRight size={22} /></button>
      </div>
    </>
  );
}
