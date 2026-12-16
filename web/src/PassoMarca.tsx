import { useState } from "react";
import { api, emBase64, type Projeto } from "./api";

const CORES: [keyof Projeto["marca"]["cores"], string][] = [
  ["principal", "Principal"],
  ["clara", "Clara"],
  ["escura", "Escura"],
  ["fundo", "Fundo"],
];

/** Passo 2: nome, site, cores, logo, telas do app e regras da marca. */
export function PassoMarca({ projeto, mudar, setProjeto, proximo }: { projeto: Projeto; mudar: (p: Partial<Projeto>) => void; setProjeto: (p: Projeto) => void; proximo: () => void }) {
  const m = projeto.marca;
  const [enviando, setEnviando] = useState("");
  const marca = (parcial: Partial<Projeto["marca"]>) => mudar({ marca: { ...m, ...parcial } });

  const enviar = async (pasta: "telas" | "marca", arquivos: FileList | null) => {
    if (!arquivos) return;
    let r = { telas: projeto.telas, logos: projeto.logos };
    for (const f of Array.from(arquivos)) {
      setEnviando(f.name);
      r = await api(`/projetos/${projeto.id}/arquivos`, "POST", { pasta, nome: f.name, dados: await emBase64(f) });
    }
    setEnviando("");
    setProjeto({ ...projeto, ...r });
  };

  return (
    <>
      <main className="palco">
        <section className="centro cartao vidro" style={{ width: "min(460px, calc(100% - 32px))" }} aria-label="Marca">
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
            <span style={{ width: 64, height: 64, borderRadius: 18, background: m.cores.principal, boxShadow: `0 0 40px -6px ${m.cores.principal}`, display: "grid", placeItems: "center", font: "600 20px Sora, sans-serif" }}>
              {m.nome.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase()}
            </span>
            <div>
              <div style={{ font: "600 20px Sora, sans-serif" }}>{m.nome || "Sem nome"}</div>
              <div style={{ color: "var(--tinta2)" }}>{m.site || "sem site"}</div>
            </div>
          </div>
          <label className="campo"><span>Nome da empresa, exatamente como deve aparecer</span><input value={m.nome} onChange={(e) => marca({ nome: e.target.value })} /></label>
          <label className="campo"><span>Site</span><input value={m.site} placeholder="ex.: m2centerauto.com.br" onChange={(e) => marca({ site: e.target.value })} /></label>
          <label className="campo"><span>Regras da marca</span><textarea value={m.regras} onChange={(e) => marca({ regras: e.target.value })} /></label>
          <p style={{ margin: 0, color: "var(--tinta2)", fontSize: 12 }}>Fontes do vídeo: Anton, Inter e JetBrains Mono. Sem serifa.</p>
        </section>

        <div className="rotulo" style={{ position: "absolute", left: "13%", top: "16%", transform: "translateX(-50%)" }}>Arquivos</div>
        {([["marca", "Logo", projeto.logos], ["telas", "Telas do app", projeto.telas]] as const).map(([pasta, nome, lista], i) => (
          <label key={pasta} className="orbita vidro" style={{ left: "13%", top: `${26 + i * 14}%`, width: 240, cursor: "pointer" }}>
            <span className="ponto" style={{ background: lista.length ? "var(--verde)" : "var(--tinta3)" }} />
            <span><b>{nome}</b><small>{lista.length ? `${lista.length} arquivo${lista.length > 1 ? "s" : ""}` : "Clique para enviar"}</small></span>
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" multiple={pasta === "telas"} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
              onChange={(e) => enviar(pasta, e.target.files)} />
          </label>
        ))}
        {enviando && <p role="status" style={{ position: "absolute", left: "13%", top: "52%", transform: "translateX(-50%)", color: "var(--tinta2)" }}>Enviando {enviando}…</p>}

        <div className="rotulo" style={{ position: "absolute", left: "87%", top: "16%", transform: "translateX(-50%)" }}>Cores</div>
        {CORES.map(([k, nome], i) => (
          <label key={k} className="orbita vidro" style={{ left: "87%", top: `${26 + i * 12}%`, width: 220, cursor: "pointer" }}>
            <span style={{ width: 34, height: 34, borderRadius: "50%", background: m.cores[k], boxShadow: `0 0 18px -2px ${m.cores[k]}, inset 0 0 0 1px rgba(255,255,255,.3)`, flex: "none" }} />
            <span><b>{nome}</b><small className="mono">{m.cores[k].toUpperCase()}</small></span>
            <input type="color" value={m.cores[k]} aria-label={`Cor ${nome}`} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }}
              onChange={(e) => marca({ cores: { ...m.cores, [k]: e.target.value } })} />
          </label>
        ))}

        <div className="legenda" style={{ top: "calc(44% + 280px)" }}>
          <div className="rotulo">Marca do cliente</div>
          <p>As cores entram no vídeo na hora: olhe a prévia no próximo passo.</p>
        </div>
      </main>
      <div className="barra vidro" style={{ justifyContent: "flex-end" }}>
        <button className="claro" onClick={proximo}>Próximo: roteiro →</button>
      </div>
    </>
  );
}
