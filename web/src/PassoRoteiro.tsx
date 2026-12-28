import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, AudioLines, GripVertical, LoaderCircle, Pause, Pencil, Play, Plus, Repeat, Sparkles, Trash2, User } from "lucide-react";
import { api, arquivoPublico, mmss, type Estado, type Evento, type Projeto } from "./api";
import { PAPEIS, servePara } from "./Contas";
import { IconeIa } from "./IconeIa";
import { Gravados } from "./Gravados";
import { Microfone } from "./Microfone";
import { Onda } from "./Onda";

const VOZES = {
  elevenlabs: [["Qrdut83w0Cr152Yb4Xn3", "Paulo · Português (BR)"]],
  openai: [["onyx", "Onyx · grave"], ["echo", "Echo · masculina"], ["ash", "Ash · masculina"], ["nova", "Nova · feminina"], ["shimmer", "Shimmer · feminina"]],
} as const;

/** Início de cada cena: a duração da fala gravada (ou estimada pelo número de palavras) mais a folga do molde. */
export function inicios(p: Projeto): number[] {
  const seg = p.roteiro.falas.map((f, i) => (p.segundos.length === p.roteiro.falas.length ? p.segundos[i] : f.split(/\s+/).length / 2.6));
  const t: number[] = [];
  seg.forEach((_, i) => t.push(i ? t[i - 1] + Math.max(3, seg[i - 1] + 0.7) : 0));
  return t;
}

/** Passo 3: as cenas do roteiro à esquerda; narração e equipe de IA à direita. */
export function PassoRoteiro({ estado, projeto, mudar, salvar, recarregar, abrirContas, gerar }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; salvar: () => Promise<void>; recarregar: () => Promise<void>; abrirContas: () => void; gerar: () => void }) {
  const r = projeto.roteiro;
  const [ordenar, setOrdenar] = useState(false);
  const [arrastada, setArrastada] = useState<number>();
  const [alvo, setAlvo] = useState<number>();
  const [pedido, setPedido] = useState("");
  const [ideia, setIdeia] = useState("");
  // "…" no começo = a IA está escrevendo. Voltando a este passo com ela no meio, continua acompanhando.
  const [status, setStatus] = useState(projeto.trabalhando ? "… a IA está escrevendo o roteiro" : "");
  const [resposta, setResposta] = useState(""); // o que o roteirista diz ao dono
  const [antes, setAntes] = useState<string[]>(); // falas de antes do pedido: as novas aparecem destacadas
  const escrevendo = status.startsWith("…");
  // O que a IA já sabe da marca (passo 2): com isso o roteiro sai mesmo sem o dono contar uma ideia.
  const m = projeto.marca, quantas = (n: number, um: string, varios: string) => n > 0 && `${n} ${n === 1 ? um : varios}`;
  const doTipo = (t: string) => projeto.telas.filter((n) => m.tipos?.[n] === t).length;
  const soltas = projeto.telas.length - doTipo("tela") - doTipo("produto");
  const daMarca = [m.sobre?.trim() && "o que a marca faz", projeto.logos.length > 0 && "logo", quantas(doTipo("tela"), "tela do app", "telas do app"), quantas(doTipo("produto"), "produto", "produtos"), quantas(soltas, "imagem", "imagens")].filter(Boolean) as string[];
  const temMarca = !!m.sobre?.trim() || projeto.telas.length > 0;
  const [tocando, setTocando] = useState(false);
  const [temAudio, setTemAudio] = useState(false);
  const [velocidade, setVelocidade] = useState(1);
  const audio = useRef<HTMLAudioElement>(null);
  const campos = useRef<(HTMLInputElement | null)[]>([]);
  const logadas = estado.contas.filter((c) => c.logado);
  const servico = projeto.voz.provedor === "openai" ? "openai" : "elevenlabs";
  const semChave = projeto.voz.provedor !== "nenhuma" && !estado.chaves[servico];
  const t0 = inicios(projeto);
  const totalSeg = (t0[t0.length - 1] ?? 0) + Math.max(3, (projeto.segundos[r.falas.length - 1] ?? 3) + 0.7);
  const falas = (novas: string[]) => mudar({ roteiro: { ...r, falas: novas } });
  const mover = (de: number, para: number) => {
    if (para < 0 || para >= r.falas.length || de === para) return;
    const n = [...r.falas];
    n.splice(para, 0, n.splice(de, 1)[0]);
    falas(n);
  };
  const urlFala = arquivoPublico(estado, projeto, "audio/falas/0.mp3");

  // O roteirista trabalha no servidor: acompanha os eventos e recarrega as falas no fim.
  useEffect(() => {
    if (!status.startsWith("…")) return;
    let aoVivo = false;
    let ultimo: Extract<Evento, { tipo: "fim" }> | undefined;
    const fonte = new EventSource(`/api/projetos/${projeto.id}/eventos`);
    fonte.onmessage = (m) => {
      const e = JSON.parse(m.data) as Evento;
      if (e.tipo === "fim") ultimo = e;
      if (aoVivo && (e.tipo === "parcial" || e.tipo === "mensagem") && e.agente === "roteiro") setResposta(e.texto);
      // A conversa antiga é repetida primeiro: só vale o fim com o roteirista já parado.
      if (e.tipo === "aoVivo" && e.trabalhando) ultimo = undefined;
      if (ultimo && (e.tipo === "aoVivo" || (e.tipo === "fim" && aoVivo))) {
        const fim = ultimo;
        fonte.close();
        void recarregar().then(() => setStatus(fim.ok ? "Roteiro pronto" : fim.erro ?? "O roteirista parou."));
      }
      if (e.tipo === "aoVivo") aoVivo = true;
    };
    return () => fonte.close();
  }, [status, projeto.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /** ideia = escrever o roteiro do zero a partir da ideia; sem ela, ajusta o roteiro atual. */
  const pedirAjuste = async (deIdeia = false) => {
    try {
      await salvar();
      setAntes(r.falas);
      setResposta("");
      await api(`/projetos/${projeto.id}/roteiro`, "POST", deIdeia ? { pedido: ideia.trim() || "Crie o roteiro a partir da minha marca e das minhas imagens.", ideia: true } : { pedido });
      if (deIdeia) setIdeia("");
      else setPedido("");
      setStatus(deIdeia ? "… a IA está escrevendo o roteiro" : "… o roteirista está escrevendo");
    } catch (e) {
      setStatus((e as Error).message);
    }
  };

  const tocar = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      a.playbackRate = velocidade;
      void a.play();
    } else a.pause();
  };

  return (
    <>
      <main className="dividido passo-roteiro">
        <section className="coluna" aria-labelledby="t-roteiro">
          <div className="cab-roteiro">
            <div>
              <h1 className="titulo" id="t-roteiro">Roteiro e voz</h1>
              <p className="sub mono">{r.falas.length} {r.falas.length === 1 ? "cena" : "cenas"} · {Math.round(totalSeg)} s · 9:16</p>
            </div>
            <div className="acoes">
              <button className="link" onClick={() => { falas([...r.falas, ""]); setTimeout(() => campos.current[r.falas.length]?.focus(), 0); }}><Plus size={22} /> Adicionar cena</button>
              <i />
              <button className="link" aria-pressed={ordenar} onClick={() => setOrdenar(!ordenar)}><Repeat size={22} /> Reordenar</button>
            </div>
          </div>
          <form className="cartao ideia" onSubmit={(e) => { e.preventDefault(); if (ideia.trim() || temMarca) void pedirAjuste(true); }}>
            <label htmlFor="ideia"><Sparkles size={18} aria-hidden="true" /> Conte a ideia do vídeo e a IA escreve o roteiro</label>
            <textarea id="ideia" rows={2} value={ideia} disabled={escrevendo} onChange={(e) => setIdeia(e.target.value)}
              placeholder="Ex.: oficina mecânica em Palmital, quero atrair quem precisa de revisão antes de viajar. Tom confiante." />
            <p className="da-marca">{daMarca.length ? <>A IA também usa da marca: <b>{daMarca.join(", ")}</b>.{temMarca && " Sem ideia, ela cria só com isso."}</> : "Coloque a logo e as imagens no passo Marca para o roteiro falar do seu negócio."}</p>
            <div className="ideia-acoes">
              <Microfone aoTexto={(t) => setIdeia((x) => (x.trim() ? `${x.trim()} ${t}` : t))} marca={projeto.marca.nome} desligado={escrevendo} />
              {!logadas.length ? <button type="button" className="contorno" onClick={abrirContas}>Entrar numa IA</button>
                : <button className="lima pequeno" disabled={!(ideia.trim() || temMarca) || escrevendo}>{escrevendo ? <><LoaderCircle size={16} className="girando" /> Escrevendo…</> : !ideia.trim() && temMarca ? "Criar pela marca" : r.falas.length ? "Criar outro roteiro" : "Criar roteiro"}</button>}
            </div>
            {(status || resposta) && (
              <div className={`roteirista${escrevendo ? " vivo" : ""}`} role="status">
                <b>{escrevendo ? <LoaderCircle size={15} className="girando" /> : <Sparkles size={15} />} {status.replace(/^… /, "") || "Roteirista"}</b>
                {resposta && <p>{resposta.replace(/\*\*|`/g, "")}</p>}
              </div>
            )}
          </form>
          <Gravados projeto={projeto} recarregar={recarregar} />
          {!r.falas.length && !escrevendo && <p className="cartao sem-roteiro">Este vídeo ainda não tem roteiro. Conte a ideia ali em cima que a IA escreve, ou clique em Adicionar cena para escrever você.</p>}
          {escrevendo && <div className="cartao sem-roteiro vivo" aria-hidden="true">{[82, 64, 91, 55].map((w, i) => <i key={i} style={{ width: `${w}%`, animationDelay: `${i * 0.15}s` }} />)}</div>}
          {r.falas.length > 0 && !escrevendo && <ol className="cartao cenas-lista" style={{ listStyle: "none", margin: "20px 0 0" }} aria-label="Cenas">
            {r.falas.map((f, i) => (
              <li key={i} style={{ animationDelay: `${i * 0.12}s` }} className={`cena${antes && !escrevendo && !antes.includes(f) ? " nova" : ""}${alvo === i && arrastada !== undefined ? " alvo" : ""}`}
                draggable onDragStart={() => setArrastada(i)} onDragOver={(e) => { e.preventDefault(); setAlvo(i); }}
                onDragEnd={() => { setArrastada(undefined); setAlvo(undefined); }}
                onDrop={(e) => { e.preventDefault(); if (arrastada !== undefined) mover(arrastada, i); setArrastada(undefined); setAlvo(undefined); }}>
                <span className="alca" aria-hidden="true"><GripVertical size={22} /></span>
                <div className="mini" style={{ background: `linear-gradient(135deg, ${projeto.marca.cores.principal}, ${projeto.marca.cores.escura})` }}>
                  {projeto.telas.length > 0 && <img src={arquivoPublico(estado, projeto, `telas/${projeto.telas[i % projeto.telas.length]}`)} alt="" />}
                </div>
                <span className="t">{mmss(t0[i] ?? 0)}</span>
                <span className="linha" aria-hidden="true" />
                <label><span className="oculto">Fala da cena {i + 1}</span>
                  <input ref={(el) => { campos.current[i] = el; }} value={f} placeholder="O que o locutor fala nesta cena" onChange={(e) => falas(r.falas.map((x, j) => (j === i ? e.target.value : x)))} />
                </label>
                <span className="acoes">
                  {ordenar ? (
                    <>
                      <button className="icone-btn" aria-label={`Subir cena ${i + 1}`} disabled={i === 0} onClick={() => mover(i, i - 1)}><ArrowUp size={20} /></button>
                      <button className="icone-btn" aria-label={`Descer cena ${i + 1}`} disabled={i === r.falas.length - 1} onClick={() => mover(i, i + 1)}><ArrowDown size={20} /></button>
                      <button className="icone-btn" aria-label={`Apagar cena ${i + 1}`} disabled={r.falas.length < 2} onClick={() => falas(r.falas.filter((_, j) => j !== i))}><Trash2 size={20} /></button>
                    </>
                  ) : (
                    <button className="icone-btn" aria-label={`Editar cena ${i + 1}`} onClick={() => campos.current[i]?.focus()}><Pencil size={22} /></button>
                  )}
                </span>
              </li>
            ))}
          </ol>}
        </section>

        <aside className="cartao lado">
          <h2>Narração</h2>
          {projeto.videos.length > 0 && <p className="sub" style={{ fontSize: 14 }}>Este vídeo usa a voz do seu vídeo gravado. A narração fica desligada.</p>}
          {semChave && <p className="aviso">Falta a chave da {servico === "openai" ? "OpenAI" : "ElevenLabs"}.<button onClick={abrirContas}>Colocar a chave</button></p>}
          {projeto.voz.provedor === "nenhuma" && !projeto.videos.length && estado.chaves.elevenlabs && <p className="aviso">A chave da ElevenLabs está salva, mas este vídeo está sem narração.<button onClick={() => mudar({ voz: { provedor: "elevenlabs", vozId: estado.vozPadrao.elevenlabs } })}>Usar a ElevenLabs</button></p>}
          <label className="campo-linha">
            <AudioLines size={24} aria-hidden="true" />
            <span className="oculto">Serviço de voz</span>
            <select value={projeto.voz.provedor} onChange={(e) => {
              const v = e.target.value as Projeto["voz"]["provedor"];
              mudar({ voz: { provedor: v, vozId: v === "nenhuma" ? "" : estado.vozPadrao[v] } });
            }}>
              <option value="elevenlabs">ElevenLabs</option>
              <option value="openai">OpenAI</option>
              <option value="nenhuma">Sem narração</option>
            </select>
          </label>
          {projeto.voz.provedor !== "nenhuma" && (
            <label className="campo-linha">
              <User size={24} aria-hidden="true" />
              <span className="oculto">Voz</span>
              <select value={VOZES[projeto.voz.provedor].some(([id]) => id === projeto.voz.vozId) ? projeto.voz.vozId : "outra"}
                onChange={(e) => mudar({ voz: { ...projeto.voz, vozId: e.target.value === "outra" ? "" : e.target.value } })}>
                {VOZES[projeto.voz.provedor].map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
                <option value="outra">Outra voz (id)</option>
              </select>
            </label>
          )}
          {projeto.voz.provedor !== "nenhuma" && !VOZES[projeto.voz.provedor].some(([id]) => id === projeto.voz.vozId) && (
            <label className="campo-linha"><span className="oculto">Id da voz</span>
              <input className="mono" value={projeto.voz.vozId} placeholder="Id da voz" onChange={(e) => mudar({ voz: { ...projeto.voz, vozId: e.target.value } })} />
            </label>
          )}
          <div className="ouvir">
            <button className="tocar" disabled={!temAudio} aria-label={tocando ? "Pausar a narração" : "Ouvir a primeira fala"} title={temAudio ? undefined : "A narração aparece depois de gerar o vídeo"} onClick={tocar}>
              {tocando ? <Pause size={22} /> : <Play size={22} fill="currentColor" />}
            </button>
            <Onda url={urlFala} colunas={70} />
            <label><span className="oculto">Velocidade</span>
              <select value={velocidade} onChange={(e) => { setVelocidade(Number(e.target.value)); if (audio.current) audio.current.playbackRate = Number(e.target.value); }}>
                {[1, 1.25, 1.5].map((v) => <option key={v} value={v}>{v}x</option>)}
              </select>
            </label>
            <audio ref={audio} src={urlFala} preload="auto" onCanPlay={() => setTemAudio(true)} onError={() => setTemAudio(false)} onPlay={() => setTocando(true)} onPause={() => setTocando(false)} onEnded={() => setTocando(false)} />
          </div>
          <details className="pronuncia">
            <summary>Pronúncia ({Object.keys(r.pronuncia).length})</summary>
            {[...Object.entries(r.pronuncia), ["", ""]].map(([escrito, dito], i) => (
              <div key={i} className="par">
                <input aria-label="Como se escreve" value={escrito} placeholder="App Store" onChange={(e) => {
                  const lista = Object.entries(r.pronuncia).filter((_, j) => j !== i);
                  mudar({ roteiro: { ...r, pronuncia: Object.fromEntries([...lista, [e.target.value, dito]].filter(([k]) => k)) } });
                }} />
                <input aria-label="Como se fala" value={dito} placeholder="Ép Istór" disabled={!escrito} onChange={(e) => mudar({ roteiro: { ...r, pronuncia: { ...r.pronuncia, [escrito]: e.target.value } } })} />
              </div>
            ))}
          </details>

          <hr />
          <div className="cab-equipe"><h2>Equipe de IA</h2><button className="link" onClick={abrirContas}>Contas</button></div>
          {!projeto.equipe.autor && <p className="aviso">Escolha a IA que cria as cenas.{!logadas.length && <button onClick={abrirContas}>Entrar em uma conta</button>}</p>}
          <div className="equipe">
            {PAPEIS.map(([papel, nome, Icone, vazio]) => {
              const conta = estado.contas.find((c) => c.id === projeto.equipe[papel]);
              return (
                <label key={papel} className="campo-linha">
                  <Icone size={24} aria-hidden="true" />
                  <span className="papel">{nome}</span>
                  <IconeIa provedor={conta?.provedor} />
                  <select value={projeto.equipe[papel] ?? ""} onChange={(e) => mudar({ equipe: { ...projeto.equipe, [papel]: e.target.value || undefined } })}>
                    {vazio ? <option value="">{vazio}</option> : !conta && <option value="">Escolha uma conta</option>}
                    {logadas.filter((c) => servePara(papel, c)).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </label>
              );
            })}
          </div>
        </aside>
      </main>
      <div className="barra">
        <form onSubmit={(e) => { e.preventDefault(); if (pedido.trim()) void pedirAjuste(); }}>
          <Sparkles size={24} aria-hidden="true" />
          <label className="oculto" htmlFor="pedido-roteiro">Pedir ajuste no roteiro</label>
          <input id="pedido-roteiro" value={pedido} disabled={escrevendo || !r.falas.length} onChange={(e) => setPedido(e.target.value)} placeholder="Peça um ajuste no roteiro" />
          <Microfone aoTexto={(t) => setPedido((x) => (x.trim() ? `${x.trim()} ${t}` : t))} marca={projeto.marca.nome} desligado={escrevendo} />
        </form>
        <button className="lima" disabled={semChave || !projeto.equipe.autor || estado.oficina !== "pronta" || escrevendo || !r.falas.some((x) => x.trim())} onClick={gerar}>Gerar vídeo <ArrowRight size={22} /></button>
      </div>
    </>
  );
}
