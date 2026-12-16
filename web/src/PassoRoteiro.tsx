import { useState } from "react";
import { api, type Estado, type Projeto } from "./api";

const VOZES = [
  { id: "elevenlabs", nome: "ElevenLabs", det: "Melhor voz em português · voz Paulo" },
  { id: "openai", nome: "OpenAI", det: "gpt-4o-mini-tts · voz Onyx" },
  { id: "nenhuma", nome: "Sem voz", det: "Só trilha e efeitos" },
] as const;

/** Passo 3: falas, pronúncia, quem monta e quem revisa, e a voz. */
export function PassoRoteiro({ estado, projeto, mudar, recarregar, gerar }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; recarregar: () => void; gerar: () => void }) {
  const r = projeto.roteiro;
  const [chave, setChave] = useState("");
  const [msgChave, setMsgChave] = useState("");
  const pronuncia = Object.entries(r.pronuncia);
  const logadas = estado.contas.filter((c) => c.logado);
  const roteiro = (parcial: Partial<Projeto["roteiro"]>) => mudar({ roteiro: { ...r, ...parcial } });
  const servico = projeto.voz.provedor === "openai" ? "openai" : "elevenlabs";
  const temChave = projeto.voz.provedor === "nenhuma" || estado.chaves[servico];

  const guardarChave = async () => {
    try {
      await api(`/chaves/${servico}`, "PUT", { chave });
      setChave("");
      setMsgChave("Chave guardada no cofre do Windows.");
      recarregar();
    } catch (e) {
      setMsgChave((e as Error).message);
    }
  };

  return (
    <>
      <main className="palco">
        <section className="centro cartao vidro" style={{ width: "min(540px, calc(100% - 32px))", maxHeight: "74%", overflow: "auto" }} aria-label="Roteiro">
          <h1>Roteiro · {r.falas.length} {r.falas.length > 1 ? "capítulos" : "capítulo"}</h1>
          {r.falas.map((f, i) => (
            <div key={i} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
              <span className="mono" style={{ width: 22, paddingTop: 10, color: "var(--tinta3)" }}>{i + 1}</span>
              <label className="campo" style={{ flex: 1, margin: 0 }}>
                <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}>Fala {i + 1}</span>
                <textarea rows={2} value={f} style={{ minHeight: 0 }} onChange={(e) => roteiro({ falas: r.falas.map((x, j) => (j === i ? e.target.value : x)) })} />
              </label>
              <button className="fantasma" aria-label={`Apagar fala ${i + 1}`} disabled={r.falas.length < 2} onClick={() => roteiro({ falas: r.falas.filter((_, j) => j !== i) })}>✕</button>
            </div>
          ))}
          <button className="fantasma" onClick={() => roteiro({ falas: [...r.falas, ""] })}>+ fala</button>

          <h2 style={{ marginTop: 20 }}>Pronúncia</h2>
          <p style={{ margin: "0 0 8px", color: "var(--tinta2)", fontSize: 12 }}>Como a voz deve falar nomes difíceis. Ex.: App Store → Ép Istór</p>
          {[...pronuncia, ["", ""]].map(([escrito, dito], i) => (
            <div key={i} style={{ display: "flex", gap: 6, marginBottom: 6 }}>
              <input aria-label="Escrito" className="campo" style={{ flex: 1, margin: 0, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)" }} value={escrito} placeholder="escrito"
                onChange={(e) => roteiro({ pronuncia: Object.fromEntries([...pronuncia.filter((_, j) => j !== i), [e.target.value, dito]].filter(([k]) => k)) })} />
              <input aria-label="Falado" className="campo" style={{ flex: 1, margin: 0, padding: "8px 10px", borderRadius: 10, border: "1px solid rgba(255,255,255,.14)", background: "rgba(0,0,0,.25)" }} value={dito} placeholder="falado"
                onChange={(e) => roteiro({ pronuncia: { ...r.pronuncia, [escrito]: e.target.value } })} disabled={!escrito} />
            </div>
          ))}
        </section>

        <div className="rotulo" style={{ position: "absolute", left: "13%", top: "14%", transform: "translateX(-50%)" }}>Equipe</div>
        {([["autor", "Monta as cenas", false], ["revisor", "Revisa antes do render", true]] as const).map(([papel, titulo, opcional], i) => {
          const atual = estado.contas.find((c) => c.id === projeto.equipe[papel]);
          return (
            <label key={papel} className="orbita vidro" style={{ left: "13%", top: `${24 + i * 15}%`, width: 260, display: "block" }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span className="ponto" style={{ background: atual?.provedor === "codex" ? "var(--codex)" : atual ? "var(--claude)" : "var(--tinta3)" }} />
                <b>{titulo}</b>
              </span>
              <select value={projeto.equipe[papel] ?? ""} style={{ width: "100%", padding: "6px 8px", borderRadius: 10, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.14)" }}
                onChange={(e) => mudar({ equipe: { ...projeto.equipe, [papel]: e.target.value || undefined } })}>
                {opcional && <option value="">Sem revisão</option>}
                {!opcional && !atual && <option value="">Escolha uma conta</option>}
                {logadas.map((c) => (
                  <option key={c.id} value={c.id}>{c.nome.toLowerCase().includes(c.provedor) ? c.nome : `${c.provedor === "codex" ? "Codex" : "Claude"} · ${c.nome}`}</option>
                ))}
              </select>
            </label>
          );
        })}
        <p style={{ position: "absolute", left: "13%", top: "48%", transform: "translateX(-50%)", width: 260, color: "var(--tinta3)", fontSize: 12 }}>
          Contas do Fuseco. A troca é sempre sua, como lá.
        </p>

        <div className="rotulo" style={{ position: "absolute", left: "87%", top: "14%", transform: "translateX(-50%)" }}>Voz</div>
        <div role="radiogroup" aria-label="Voz">
          {VOZES.map((v, i) => (
            <button key={v.id} role="radio" aria-checked={projeto.voz.provedor === v.id}
              className={`orbita vidro${projeto.voz.provedor === v.id ? " anel" : ""}`} style={{ left: "87%", top: `${23 + i * 10}%`, width: 250 }}
              onClick={() => mudar({ voz: { provedor: v.id, vozId: v.id === "nenhuma" ? "" : estado.vozPadrao[v.id] } })}>
              <span><b>{v.nome}</b><small>{v.det}</small></span>
            </button>
          ))}
        </div>
        {projeto.voz.provedor !== "nenhuma" && (
          <div className="orbita vidro" style={{ left: "87%", top: "61%", width: 270, display: "block" }}>
            {estado.chaves[servico] ? (
              <small style={{ color: "var(--verde)" }}>Chave no cofre do Windows</small>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); guardarChave(); }} style={{ display: "flex", gap: 6 }}>
                <input type="password" aria-label="Chave da voz" placeholder={`Chave da ${servico === "openai" ? "OpenAI" : "ElevenLabs"}`} value={chave} onChange={(e) => setChave(e.target.value)}
                  style={{ flex: 1, minWidth: 0, padding: "6px 8px", borderRadius: 10, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.14)" }} />
                <button className="claro" style={{ minHeight: 32 }} disabled={!chave}>Guardar</button>
              </form>
            )}
            {msgChave && <small role="status">{msgChave}</small>}
            <label style={{ display: "block", marginTop: 8 }}>
              <small>Voz (id)</small>
              <input className="mono" value={projeto.voz.vozId} onChange={(e) => mudar({ voz: { ...projeto.voz, vozId: e.target.value } })}
                style={{ width: "100%", padding: "6px 8px", borderRadius: 10, background: "rgba(0,0,0,.3)", border: "1px solid rgba(255,255,255,.14)", fontSize: 12 }} />
            </label>
          </div>
        )}

        <div className="legenda" style={{ top: "calc(44% + 300px)" }}>
          <div className="rotulo">{temChave && projeto.equipe.autor ? "Pronto para gerar" : "Falta pouco"}</div>
          <p>{!projeto.equipe.autor ? "Escolha a conta que monta as cenas." : !temChave ? "Guarde a chave da voz ou escolha Sem voz." : "A voz grava as falas, a IA monta as cenas e você assiste a prévia mudar."}</p>
        </div>
      </main>
      <div className="barra vidro" style={{ justifyContent: "flex-end" }}>
        <button className="claro" disabled={!temChave || !projeto.equipe.autor || estado.oficina !== "pronta"} onClick={gerar}>Gerar vídeo →</button>
      </div>
    </>
  );
}
