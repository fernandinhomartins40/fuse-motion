import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, CircleCheck, Download, FileText, Image, LoaderCircle, LogIn, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { api, type Conta, type Equipe, type Estado, type Licenca } from "./api";
import { IconeIa } from "./IconeIa";

interface Login { contaId: string; provedor: Conta["provedor"]; status: "abrindo" | "esperando" | "conferindo" | "feito" | "erro"; url?: string; pedeCodigo?: boolean; erro?: string }
interface Dados { contas: Conta[]; achadas: Conta[]; equipe: Equipe; login?: Login; antigravity: "pronto" | "instalando" | "falta" }

const IAS = [
  { provedor: "claude", nome: "Claude", assinatura: "Assinatura Pro ou Max" },
  { provedor: "codex", nome: "ChatGPT", assinatura: "Assinatura Plus, Pro ou Business. Também gera as imagens" },
  { provedor: "antigravity", nome: "Antigravity", assinatura: "Conta Google, do plano grátis ao AI Ultra" },
] as const;
const NOME_IA = { claude: "Claude", codex: "ChatGPT", antigravity: "Antigravity" } as const;
export const PAPEIS = [
  ["roteiro", "Roteiro", FileText, "Mesma da animação"],
  ["autor", "Animação", Play, undefined],
  ["revisor", "Revisão", CircleCheck, "Sem revisão"],
  ["imagens", "Imagens", Image, "Sem imagens geradas"],
] as const;
/** Imagens só o ChatGPT gera (PNG sem fundo); os outros papéis aceitam qualquer IA. */
export const servePara = (papel: string, c: Conta) => papel !== "imagens" || c.provedor === "codex";

/** Tela cheia de configuração: contas de IA com login, equipe dos vídeos novos, chaves de voz e licença. */
export function Contas({ estado, licenca, sair, fechar, recarregar }: { estado: Estado; licenca: Licenca; sair: () => void; fechar: () => void; recarregar: () => void }) {
  const [d, setD] = useState<Dados>();
  const [erro, setErro] = useState("");
  const [codigo, setCodigo] = useState("");
  const [editando, setEditando] = useState<{ id: string; nome: string }>();
  const [trazendo, setTrazendo] = useState("");

  const carregar = useCallback(async () => {
    const novo = await api<Dados>("/contas").catch((e) => void setErro(e.message));
    if (novo) setD(novo);
    recarregar();
  }, [recarregar]);
  useEffect(() => void carregar(), [carregar]);

  const login = d?.login;
  const entrando = !!login && login.status !== "feito" && login.status !== "erro";
  useEffect(() => {
    if (!entrando && d?.antigravity !== "instalando") return;
    const t = setInterval(carregar, 1200);
    return () => clearInterval(t);
  }, [entrando, d?.antigravity, carregar]);

  const agir = async (caminho: string, metodo: string, corpo?: unknown) => {
    try {
      setErro("");
      await api(caminho, metodo, corpo);
    } catch (e) {
      setErro((e as Error).message);
    }
    await carregar();
  };
  const entrar = (provedor: Conta["provedor"], id?: string) => {
    setCodigo("");
    void agir("/contas/entrar", "POST", { provedor, id });
  };
  const remover = (c: Conta) => {
    if (confirm(`Remover ${c.nome}? O login dela sai do Fusemotion.`)) void agir(`/contas/${c.id}`, "DELETE");
  };

  const logadas = d?.contas.filter((c) => c.logado) ?? [];
  const equipe = d?.equipe ?? { autor: "" };
  const conta = (id?: string) => logadas.find((c) => c.id === id);
  const pronto = !!conta(equipe.autor);

  const cartaoLogin = login && login.status !== "feito" && (
    <div className="cartao-login" role="status">
      {login.status === "erro" ? (
        <><p className="erro">{login.erro}</p><button className="contorno" onClick={() => entrar(login.provedor, d?.contas.some((c) => c.id === login.contaId) ? login.contaId : undefined)}>Tentar de novo</button></>
      ) : (
        <>
          <p><LoaderCircle size={18} className="girando" aria-hidden="true" /> {login.status === "conferindo" ? "Conferindo a conta…" : login.status === "abrindo" ? "Abrindo o navegador…" : login.provedor === "antigravity" ? "Termine o login na janela do Antigravity e no navegador. Esta tela atualiza sozinha." : `Termine o login do ${NOME_IA[login.provedor]} no navegador. Esta tela atualiza sozinha.`}</p>
          {login.url && <a href={login.url} target="_blank" rel="noreferrer">O navegador não abriu? Abrir o login</a>}
          {login.pedeCodigo && (
            <form onSubmit={(e) => { e.preventDefault(); void agir("/contas/codigo", "POST", { codigo }); }}>
              <label className="oculto" htmlFor="codigo-login">Código do navegador</label>
              <input id="codigo-login" value={codigo} autoComplete="off" onChange={(e) => setCodigo(e.target.value)} placeholder="Se aparecer um código, cole aqui" />
              <button className="contorno" disabled={!codigo.trim()}>Enviar</button>
            </form>
          )}
          <button className="link" onClick={() => agir("/contas/cancelar", "POST")}>Cancelar</button>
        </>
      )}
    </div>
  );

  return (
    <main className="contas" aria-labelledby="t-contas">
      <div className="contas-miolo">
        <header>
          <div>
            <h1 className="titulo" id="t-contas">{logadas.length ? "Contas e equipe" : "Conecte a sua IA"}</h1>
            <p className="sub">{logadas.length ? "As IAs que trabalham nos seus vídeos e quem faz cada parte." : "O Fusemotion cria os vídeos com a sua assinatura do Claude ou do ChatGPT. Uma já basta."}</p>
          </div>
          {pronto ? <button className="lima" onClick={fechar}>Pronto <ArrowRight size={20} /></button> : <button className="contorno" onClick={fechar}>Agora não</button>}
        </header>
        {erro && <p className="erro" role="alert">{erro}</p>}

        <div className="contas-grade">
          <section className="cartao bloco-conta" aria-labelledby="t-ias">
            <h2 id="t-ias"><i>1</i> Contas de IA</h2>
            {IAS.map((ia) => {
              const minhas = d?.contas.filter((c) => c.provedor === ia.provedor) ?? [];
              return (
                <div key={ia.provedor} className="ia">
                  <div className="ia-cab">
                    <IconeIa provedor={ia.provedor} tamanho={30} />
                    <span><b>{ia.nome}</b><small>{ia.assinatura}</small></span>
                    {ia.provedor === "antigravity" && d?.antigravity !== "pronto" ? (
                      <button className="contorno" disabled={d?.antigravity === "instalando"} onClick={() => agir("/contas/instalar-antigravity", "POST")}>{d?.antigravity === "instalando" ? <><LoaderCircle size={16} className="girando" /> Instalando…</> : <><Download size={16} /> Instalar</>}</button>
                    ) : (
                      <button className={minhas.length ? "contorno" : "lima pequeno"} disabled={entrando} onClick={() => entrar(ia.provedor)}>{minhas.length ? <><Plus size={16} /> Outra conta</> : <><LogIn size={17} /> Entrar</>}</button>
                    )}
                  </div>
                  {minhas.map((c) => (
                    <div key={c.id} className="ia-conta">
                      <span className={`ponto${c.logado ? " ok" : ""}`} aria-hidden="true" />
                      {editando?.id === c.id ? (
                        <form onSubmit={(e) => { e.preventDefault(); void agir(`/contas/${c.id}`, "PUT", { nome: editando.nome }); setEditando(undefined); }}>
                          <input autoFocus aria-label="Nome da conta" value={editando.nome} maxLength={40} onChange={(e) => setEditando({ id: c.id, nome: e.target.value })} />
                          <button className="icone-btn" aria-label="Salvar nome"><Check size={18} /></button>
                        </form>
                      ) : (
                        <span className="nome"><b>{c.nome}</b><small>{c.logado ? [c.email, c.plano].filter(Boolean).join(" · ") || "Com login" : "Sem login"}</small></span>
                      )}
                      <button className="link" disabled={entrando} onClick={() => entrar(c.provedor, c.id)}>{c.logado ? "Trocar login" : "Entrar"}</button>
                      <button className="icone-btn" aria-label={`Renomear ${c.nome}`} onClick={() => setEditando({ id: c.id, nome: c.nome })}><Pencil size={16} /></button>
                      <button className="icone-btn" aria-label={`Remover ${c.nome}`} onClick={() => remover(c)}><Trash2 size={16} /></button>
                    </div>
                  ))}
                  {login?.provedor === ia.provedor && cartaoLogin}
                </div>
              );
            })}
            {!!d?.achadas.length && (
              <details className="achadas">
                <summary>Usar um login que já existe neste PC ({d.achadas.length})</summary>
                {d.achadas.map((c) => (
                  <div key={c.id} className="ia-conta">
                    <IconeIa provedor={c.provedor} tamanho={18} />
                    <span className="nome"><b>{c.nome}</b></span>
                    <button className="contorno" disabled={!!trazendo} onClick={async () => { setTrazendo(c.id); await agir("/contas/usar", "POST", { id: c.id }); setTrazendo(""); }}>{trazendo === c.id ? "Conferindo…" : "Usar esta"}</button>
                  </div>
                ))}
              </details>
            )}
          </section>

          <div className="contas-coluna">
            <section className="cartao bloco-conta" aria-labelledby="t-equipe">
              <h2 id="t-equipe"><i>2</i> Equipe dos vídeos</h2>
              {logadas.length ? (
                <>
                  <div className="equipe">
                    {PAPEIS.map(([papel, nome, Icone, vazio]) => (
                      <label key={papel} className="campo-linha">
                        <Icone size={20} aria-hidden="true" />
                        <span className="papel">{nome}</span>
                        <IconeIa provedor={conta(equipe[papel])?.provedor} tamanho={18} />
                        <select value={conta(equipe[papel]) ? equipe[papel] : ""} onChange={(e) => agir("/equipe", "PUT", { ...equipe, [papel]: e.target.value || undefined })}>
                          <option value="" disabled={!vazio}>{vazio ?? "Escolha uma conta"}</option>
                          {logadas.filter((c) => servePara(papel, c)).map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                        </select>
                      </label>
                    ))}
                  </div>
                  {!pronto && logadas.map((c) => (
                    <button key={c.id} className="contorno usar-em-tudo" onClick={() => agir("/equipe", "PUT", { roteiro: c.id, autor: c.id, revisor: c.id })}><IconeIa provedor={c.provedor} tamanho={18} /> Usar {c.nome} em tudo</button>
                  ))}
                  <p className="sub">Vale para os vídeos novos. Em cada vídeo dá para trocar no passo Roteiro e voz.</p>
                </>
              ) : (
                <p className="sub">Entre em uma conta para montar a equipe.</p>
              )}
            </section>

            <Vozes estado={estado} recarregar={recarregar} />

            {licenca.exigida && (
              <section className="cartao bloco-conta linha-licenca">
                <span><b>Licença</b><small>{licenca.email} · {(licenca.licencaAte ?? "") > "2100" ? "vitalícia" : `até ${new Date(licenca.licencaAte ?? "").toLocaleDateString("pt-BR")}`} · versão {estado.versao}</small></span>
                <button className="contorno" onClick={sair}>Sair</button>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

/** Chaves das vozes e do Higgsfield: vão direto para o cofre do Windows e nunca voltam para a tela nem para a IA. */
function Vozes({ estado, recarregar }: { estado: Estado; recarregar: () => void }) {
  const [valores, setValores] = useState({ elevenlabs: "", openai: "", higgsfield: "" });
  const [erro, setErro] = useState("");
  const agir = async (s: "elevenlabs" | "openai" | "higgsfield", metodo: "PUT" | "DELETE") => {
    try {
      await api(`/chaves/${s}`, metodo, metodo === "PUT" ? { chave: valores[s] } : undefined);
      setValores({ ...valores, [s]: "" });
      setErro("");
      recarregar();
    } catch (e) {
      setErro((e as Error).message);
    }
  };
  return (
    <section className="cartao bloco-conta" aria-labelledby="t-vozes">
      <h2 id="t-vozes"><i>3</i> Voz e vídeo por IA <small>opcional</small></h2>
      {(["elevenlabs", "openai", "higgsfield"] as const).map((s) => (
        <form key={s} className="voz" onSubmit={(e) => { e.preventDefault(); void agir(s, "PUT"); }}>
          <label htmlFor={`chave-${s}`} title={s === "higgsfield" ? "Gera clipes de vídeo (Kling 3.0) quando a cena precisa de filmagem. Chave em open.higgsfield.ai, cobrança pelo saldo da sua conta." : undefined}>{s === "openai" ? "OpenAI" : s === "higgsfield" ? "Higgsfield" : "ElevenLabs"}</label>
          {estado.chaves[s] ? (
            <><span className="guardada"><Check size={16} /> Chave guardada no cofre do Windows</span><button type="button" className="link" onClick={() => agir(s, "DELETE")}>Remover</button></>
          ) : (
            <><input id={`chave-${s}`} type="password" autoComplete="off" value={valores[s]} placeholder={s === "openai" ? "Chave sk-…" : s === "higgsfield" ? "id:segredo" : "Chave sk_…"} onChange={(e) => setValores({ ...valores, [s]: e.target.value })} /><button className="contorno" disabled={!valores[s]}>Guardar</button></>
          )}
        </form>
      ))}
      {erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
