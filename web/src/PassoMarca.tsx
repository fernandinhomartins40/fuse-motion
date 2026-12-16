import { useRef, useState } from "react";
import { ArrowRight, Droplet, Eye, Folder, Plus, Smartphone, Sparkles, Upload } from "lucide-react";
import { api, arquivoPublico, emBase64, type Estado, type Projeto } from "./api";
import { Previa, usePrevia } from "./Previa";

const CORES: [keyof Projeto["marca"]["cores"], string][] = [
  ["principal", "Principal"],
  ["escura", "Escura"],
  ["clara", "Clara"],
  ["fundo", "Fundo"],
];
const ARQUIVO_FONTE: Record<string, string> = { Anton: "Anton-Regular.ttf", Inter: "Inter.ttf", "JetBrains Mono": "JetBrainsMono.ttf" };
const pareceSite = (t: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(t.trim());

/** Passo 2: arquivos, paleta e fontes à esquerda; a prévia com a marca aplicada à direita. */
export function PassoMarca({ estado, projeto, mudar, setProjeto, proximo }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; setProjeto: (p: Projeto) => void; proximo: () => void }) {
  const ponte = usePrevia();
  const m = projeto.marca;
  const entrada = useRef<HTMLInputElement>(null);
  const [arrastando, setArrastando] = useState(false);
  const [enviando, setEnviando] = useState("");
  const [pedido, setPedido] = useState("");
  const marca = (parcial: Partial<Projeto["marca"]>) => mudar({ marca: { ...m, ...parcial } });

  // A logo vai para public/marca (nome com "logo"); o resto para public/telas.
  const enviar = async (arquivos: FileList | null) => {
    if (!arquivos) return;
    let r = { telas: projeto.telas, logos: projeto.logos };
    try {
      for (const f of Array.from(arquivos)) {
        setEnviando(`Enviando ${f.name}…`);
        r = await api(`/projetos/${projeto.id}/arquivos`, "POST", { pasta: /logo|marca/i.test(f.name) ? "marca" : "telas", nome: f.name, dados: await emBase64(f) });
      }
      setEnviando("");
    } catch (e) {
      setEnviando((e as Error).message);
    }
    setProjeto({ ...projeto, ...r });
  };

  const aplicarPedido = () => {
    const t = pedido.trim();
    if (!t) return;
    if (pareceSite(t)) marca({ site: t.replace(/^https?:\/\//, "").replace(/\/$/, "") });
    else marca({ regras: [m.regras, t].filter(Boolean).join("\n") });
    setPedido("");
  };

  const fontesCss = Object.entries(ARQUIVO_FONTE)
    .map(([nome, arq]) => `@font-face{font-family:"${nome} marca";src:url("${arquivoPublico(estado, projeto, `fontes/${arq}`)}")}`)
    .join("");
  const arquivos = [...projeto.logos.map((n) => ({ n, pasta: "marca" })), ...projeto.telas.map((n) => ({ n, pasta: "telas" }))];

  return (
    <>
      <style>{fontesCss}</style>
      <main className="dividido" style={{ gridTemplateColumns: "minmax(0, 1.05fr) minmax(380px, 1fr)" }}>
        <section className="coluna" aria-labelledby="t-marca">
          <h1 className="titulo" id="t-marca">Identidade da marca</h1>
          <p className="sub">Defina os ativos da marca que vão guiar o estilo, o roteiro e a produção.</p>
          <div className="dupla">
            <label className="campo-linha"><span className="oculto">Nome da marca</span><input value={m.nome} placeholder="Nome, exatamente como aparece" onChange={(e) => marca({ nome: e.target.value })} /></label>
            <label className="campo-linha"><span className="oculto">Site</span><input value={m.site} placeholder="Site, ex.: sonic.com.br" onChange={(e) => marca({ site: e.target.value })} /></label>
          </div>

          <button
            className={`soltar${arrastando ? " arrastando" : ""}`}
            onClick={() => entrada.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastando(false); enviar(e.dataTransfer.files); }}>
            <Upload size={34} aria-hidden="true" />
            <b>Adicionar arquivos</b>
            <span>{enviando || "Arraste e solte ou clique para importar (logo e imagens)"}</span>
          </button>
          <input ref={entrada} type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" className="oculto" tabIndex={-1} onChange={(e) => enviar(e.target.files)} />

          <h2 className="secao"><Folder size={24} aria-hidden="true" /> Arquivos <small>{arquivos.length} arquivo{arquivos.length === 1 ? "" : "s"}</small></h2>
          <div className="arquivos">
            {arquivos.map(({ n, pasta }) => (
              <figure key={`${pasta}/${n}`} className={`arquivo${pasta === "marca" ? " logo" : ""}`}>
                <div className="imagem"><img src={arquivoPublico(estado, projeto, `${pasta}/${n}`)} alt="" loading="lazy" /></div>
                <figcaption>{n}</figcaption>
              </figure>
            ))}
            <button className="mais" aria-label="Adicionar arquivo" onClick={() => entrada.current?.click()}><Plus size={30} /></button>
          </div>

          <h2 className="secao"><Droplet size={24} aria-hidden="true" /> Paleta</h2>
          <div className="paleta">
            {CORES.map(([k, nome]) => (
              <div key={k} className="cor">
                <label style={{ background: m.cores[k] }}>
                  <span className="oculto">Cor {nome}</span>
                  <input type="color" value={m.cores[k]} onChange={(e) => marca({ cores: { ...m.cores, [k]: e.target.value } })} />
                </label>
                <small><span>{m.cores[k].toUpperCase()}</span><span>{nome}</span></small>
              </div>
            ))}
          </div>

          <h2 className="secao"><span aria-hidden="true" style={{ fontWeight: 600 }}>Aa</span> Fontes</h2>
          <div className="fontes">
            {(["titulos", "textos"] as const).map((k) => {
              const f = m.fontes[k];
              return (
                <div key={k} className="fonte">
                  <div className="cab">
                    <span>{k === "titulos" ? "Títulos" : "Textos"}</span>
                    <label><span className="oculto">Fonte dos {k}</span>
                      <select value={f} onChange={(e) => marca({ fontes: { ...m.fontes, [k]: e.target.value } })}>
                        {estado.fontes[k].map((n) => <option key={n}>{n}</option>)}
                      </select>
                    </label>
                  </div>
                  <div className="amostra" style={{ fontFamily: `"${f} marca"`, textTransform: k === "titulos" ? "uppercase" : undefined }}>{f}</div>
                  <div className="alfabeto" style={{ fontFamily: `"${f} marca"` }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ {k === "textos" && "abcdefghijklmnopqrstuvwxyz "}0123456789</div>
                </div>
              );
            })}
          </div>
          <p className="sub" style={{ fontSize: 14 }}>Só fontes sem serifa. Regras da marca: {m.regras || "nenhuma"}</p>
        </section>

        <section className="coluna palco pontilhado" aria-label="Prévia da marca">
          <div className="cab-previa">
            <span><Eye size={26} aria-hidden="true" /> Prévia da marca</span>
            <span className="contorno mono" style={{ borderRadius: 10, fontSize: 15 }}><Smartphone size={18} aria-hidden="true" /> 9:16</span>
          </div>
          <Previa estado={estado} projeto={projeto} ponte={ponte} controles="simples" />
        </section>
      </main>
      <div className="barra">
        <form onSubmit={(e) => { e.preventDefault(); aplicarPedido(); }}>
          <Sparkles size={24} aria-hidden="true" />
          <label className="oculto" htmlFor="pedido-marca">Site da marca ou ajuste</label>
          <input id="pedido-marca" value={pedido} onChange={(e) => setPedido(e.target.value)} placeholder="Cole o site da marca ou descreva um ajuste" />
        </form>
        <button className="lima" onClick={proximo}>Roteiro e voz <ArrowRight size={22} /></button>
      </div>
    </>
  );
}
