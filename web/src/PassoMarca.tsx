import { useRef, useState } from "react";
import { ArrowRight, Droplet, Eye, Folder, Plus, RefreshCw, Save, Smartphone, Sparkles, Trash2, Undo2, Upload, WandSparkles } from "lucide-react";
import { api, arquivoPublico, emBase64, type Estado, type Projeto } from "./api";
import { Microfone } from "./Microfone";
import { CORES_INICIAIS, lerImagem, mesmasCores, paletasDasImagens, type TipoArquivo, tipoProvavel } from "./paleta";
import { Previa, usePrevia } from "./Previa";

const CORES: [keyof Projeto["marca"]["cores"], string][] = [
  ["principal", "Principal"],
  ["escura", "Escura"],
  ["clara", "Clara"],
  ["fundo", "Fundo"],
];
const TIPOS: [TipoArquivo, string][] = [["logo", "Logo"], ["tela", "Tela do app"], ["produto", "Produto"], ["foto", "Foto"]];
const ARQUIVO_FONTE: Record<string, string> = { Anton: "Anton-Regular.ttf", Inter: "Inter.ttf", "JetBrains Mono": "JetBrainsMono.ttf" };
const pareceSite = (t: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(t.trim());

/** Passo 2: arquivos, paleta e fontes à esquerda; a prévia com a marca aplicada à direita. */
export function PassoMarca({ estado, projeto, mudar, setProjeto, proximo, recarregar }: { estado: Estado; projeto: Projeto; mudar: (p: Partial<Projeto>) => void; setProjeto: (p: Projeto) => void; proximo: () => void; recarregar: () => void }) {
  const ponte = usePrevia();
  const m = projeto.marca;
  const entrada = useRef<HTMLInputElement>(null);
  const trocaEntrada = useRef<HTMLInputElement>(null);
  const [trocando, setTrocando] = useState<{ n: string; pasta: string }>();
  const [versao, setVersao] = useState(0); // muda a cada troca: o navegador não mostra a imagem antiga guardada
  const [arrastando, setArrastando] = useState(false);
  const [enviando, setEnviando] = useState("");
  const [pedido, setPedido] = useState("");
  const marca = (parcial: Partial<Projeto["marca"]>) => mudar({ marca: { ...m, ...parcial } });
  // Envio e leitura das imagens demoram: no fim vale o projeto de agora, não o de quando começou.
  const vivo = useRef({ projeto, mudar });
  vivo.current = { projeto, mudar };
  const juntar = (r: { telas: string[]; logos: string[] }, tipos: Projeto["marca"]["tipos"] = {}, cores?: Projeto["marca"]["cores"]) => {
    const { projeto: p, mudar: gravar } = vivo.current;
    gravar({ telas: r.telas, logos: r.logos, marca: { ...p.marca, tipos: { ...p.marca.tipos, ...tipos }, ...(cores && { cores }) } });
  };
  const [paleta, setPaleta] = useState<{ aviso: string; antes?: Projeto["marca"]["cores"]; vez: number; lendo?: boolean }>({ aviso: "", vez: 0 });
  const [aviso, setAviso] = useState("");
  const salva = estado.marcas.find((x) => x.id === projeto.marcaId);
  /** Usa uma marca da biblioteca neste vídeo: troca dados, logo, telas e fontes. */
  const usarMarca = async (id: string) => {
    if (!id || !confirm("Trocar a marca deste vídeo? Logo, telas, cores e fontes passam a ser as da marca escolhida.")) return;
    try {
      await api(`/projetos/${projeto.id}`, "PUT", projeto);
      await api(`/projetos/${projeto.id}/marca`, "POST", { marca: id });
      setProjeto(await api<Projeto>(`/projetos/${projeto.id}`));
      setVersao(Date.now());
      recarregar();
    } catch (e) {
      setAviso((e as Error).message);
    }
  };
  const guardarMarca = async () => {
    try {
      await api(`/projetos/${projeto.id}`, "PUT", projeto);
      const { marcaId } = await api<{ marcaId: string }>("/marcas", "POST", { projeto: projeto.id });
      setProjeto({ ...projeto, marcaId });
      setAviso(salva ? "Marca atualizada. Os próximos vídeos dela já saem assim." : "Marca salva. Escolha ela ao criar os próximos vídeos.");
      recarregar();
    } catch (e) {
      setAviso((e as Error).message);
    }
  };

  // A logo vai para public/marca (nome com "logo"); o resto para public/telas.
  const enviar = async (arquivos: FileList | null, troca?: { n: string; pasta: string }) => {
    if (!arquivos) return;
    let r = { telas: projeto.telas, logos: projeto.logos };
    const tipos: NonNullable<Projeto["marca"]["tipos"]> = {};
    try {
      for (const f of Array.from(arquivos).slice(0, troca ? 1 : undefined)) {
        setEnviando(`Enviando ${f.name}…`);
        const url = URL.createObjectURL(f);
        const lida = await lerImagem(url).catch(() => undefined);
        URL.revokeObjectURL(url);
        const tipo = tipoProvavel({ nome: f.name, largura: lida?.largura ?? 1, altura: lida?.altura ?? 1, transparente: !!lida?.transparente }, r.logos.length > 0);
        const pasta = troca?.pasta ?? (tipo === "logo" ? "marca" : "telas");
        const antes = r;
        r = await api(`/projetos/${projeto.id}/arquivos`, "POST", { pasta, nome: f.name, troca: troca?.n, dados: await emBase64(f) });
        const novo = r.telas.find((n) => !antes.telas.includes(n));
        if (novo) tipos[novo] = (troca && m.tipos?.[troca.n]) || (tipo === "logo" ? "foto" : tipo);
      }
      setEnviando("");
    } catch (e) {
      setEnviando((e as Error).message);
    }
    setVersao(Date.now());
    juntar(r, tipos);
    // Ninguém escolheu cor ainda: a paleta já sai das imagens.
    if (mesmasCores(vivo.current.projeto.marca.cores, CORES_INICIAIS)) await tirarCores(r, tipos);
  };
  /** Varinha: tira a paleta das imagens (paleta.ts). Clicar de novo mostra a próxima combinação. */
  const tirarCores = async (r: { telas: string[]; logos: string[] } = projeto, novos: Projeto["marca"]["tipos"] = {}, vez = 0) => {
    const antes = vivo.current.projeto.marca.cores;
    setPaleta({ aviso: "Lendo as cores…", vez, lendo: true });
    const tipos = { ...vivo.current.projeto.marca.tipos, ...novos };
    const lidas = await Promise.all([...r.logos.map((n) => ({ caminho: `marca/${encodeURIComponent(n)}`, tipo: "logo" as const })), ...r.telas.map((n) => ({ caminho: `telas/${encodeURIComponent(n)}`, tipo: tipos[n] ?? ("foto" as const) }))]
      .map(async (a) => ({ tipo: a.tipo, pixels: (await lerImagem(`/api/projetos/${projeto.id}/arquivos/${a.caminho}`).catch(() => undefined))?.pixels })));
    const opcoes = paletasDasImagens(lidas.flatMap((l) => (l.pixels ? [{ tipo: l.tipo, pixels: l.pixels }] : [])));
    if (!opcoes.length) return setPaleta({ aviso: r.logos.length + r.telas.length ? "Não deu para ler as cores destas imagens. Tente com a logo em PNG." : "", vez: 0 });
    const { cores, origem } = opcoes[vez % opcoes.length];
    juntar(r, novos, cores);
    setPaleta({ aviso: `Cores tiradas ${origem === "logo" ? "da logo" : "das imagens"}. ${opcoes.length > 1 ? `Combinação ${(vez % opcoes.length) + 1} de ${opcoes.length}: clique na varinha para ver outra.` : "Clique em uma cor para ajustar."}`, antes, vez: vez + 1 });
  };
  /** O dono diz o que é o arquivo. Virar logo (ou deixar de ser) muda o arquivo de pasta. */
  const definirTipo = async ({ n, pasta }: { n: string; pasta: string }, tipo: TipoArquivo) => {
    try {
      if ((pasta === "marca") === (tipo === "logo")) return juntar(projeto, tipo === "logo" ? {} : { [n]: tipo });
      if (projeto.cenas.some(Boolean) && !confirm("O vídeo pronto já usa este arquivo e pode perder a imagem até você pedir um ajuste. Mudar mesmo assim?")) return;
      const r = await api<{ nome: string; telas: string[]; logos: string[] }>(`/projetos/${projeto.id}/arquivos/${pasta}/${encodeURIComponent(n)}/mover`, "POST");
      juntar(r, tipo === "logo" ? {} : { [r.nome]: tipo });
    } catch (e) {
      setEnviando((e as Error).message);
    }
  };
  const apagar = async ({ n, pasta }: { n: string; pasta: string }) => {
    if (!confirm(`Apagar ${n}? A IA deixa de usar este arquivo nos próximos vídeos.`)) return;
    try {
      setProjeto({ ...projeto, ...(await api<{ telas: string[]; logos: string[] }>(`/projetos/${projeto.id}/arquivos/${pasta}/${encodeURIComponent(n)}`, "DELETE")) });
    } catch (e) {
      setEnviando((e as Error).message);
    }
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
  // Amostra das fontes do Google: direto do Google (o vídeo usa a cópia baixada).
  const doGoogle = [m.fontes.titulos, m.fontes.textos].filter((f) => !ARQUIVO_FONTE[f]);
  const [escolha, setEscolha] = useState<Partial<Record<"titulos" | "textos", string>>>({});
  const arquivos = [...projeto.logos.map((n) => ({ n, pasta: "marca" })), ...projeto.telas.map((n) => ({ n, pasta: "telas" }))];

  return (
    <>
      <style>{fontesCss}</style>
      {doGoogle.map((f) => <link key={f} rel="stylesheet" href={`https://fonts.googleapis.com/css2?family=${encodeURIComponent(f).replace(/%20/g, "+")}&display=swap`} />)}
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
            <button className="contorno" onClick={() => void guardarMarca()}><Save size={16} /> {salva ? `Atualizar ${salva.nome}` : "Salvar como marca do cliente"}</button>
            {aviso && <small role="status">{aviso}</small>}
          </div>
          <div className="dupla">
            <label className="campo-linha"><span className="oculto">Nome da marca</span><input value={m.nome} placeholder="Nome, exatamente como aparece" onChange={(e) => marca({ nome: e.target.value })} /></label>
            <label className="campo-linha"><span className="oculto">Site</span><input value={m.site} placeholder="Site, ex.: sonic.com.br" onChange={(e) => marca({ site: e.target.value })} /></label>
          </div>
          <label className="sobre-marca"><span>O que a marca faz</span>
            <textarea rows={2} maxLength={1500} value={m.sobre ?? ""} placeholder="Ex.: app de agenda para barbearias. O cliente marca sozinho e recebe lembrete." onChange={(e) => marca({ sobre: e.target.value })} />
          </label>

          <button
            className={`soltar${arrastando ? " arrastando" : ""}`}
            onClick={() => entrada.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setArrastando(true); }}
            onDragLeave={() => setArrastando(false)}
            onDrop={(e) => { e.preventDefault(); setArrastando(false); enviar(e.dataTransfer.files); }}>
            <Upload size={34} aria-hidden="true" />
            <b>Adicionar arquivos</b>
            <span>{enviando || "Logo, telas do app, produtos e fotos"}</span>
          </button>
          <input ref={entrada} type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" className="oculto" tabIndex={-1} onChange={(e) => { void enviar(e.target.files); e.target.value = ""; }} />
          <input ref={trocaEntrada} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="oculto" tabIndex={-1} onChange={(e) => { void enviar(e.target.files, trocando); e.target.value = ""; }} />

          <h2 className="secao"><Folder size={24} aria-hidden="true" /> Arquivos <small>{arquivos.length ? `${arquivos.length} ${arquivos.length === 1 ? "arquivo, que a IA vai" : "arquivos, que a IA vai"} usar no vídeo` : "nenhum ainda: sem logo e imagens, a IA desenha tudo"}</small></h2>
          <div className="arquivos">
            {arquivos.map((a) => (
              <figure key={`${a.pasta}/${a.n}`} className={`arquivo${a.pasta === "marca" ? " logo" : ""}`}>
                <div className="imagem">
                  <img src={`${arquivoPublico(estado, projeto, `${a.pasta}/${a.n}`)}?v=${versao}`} alt="" loading="lazy" />
                  <div className="acoes-arquivo">
                    <button className="icone-btn" aria-label={`Trocar ${a.n}`} title="Trocar por outro arquivo" onClick={() => { setTrocando(a); trocaEntrada.current?.click(); }}><RefreshCw size={16} /></button>
                    <button className="icone-btn" aria-label={`Apagar ${a.n}`} title="Apagar" onClick={() => void apagar(a)}><Trash2 size={16} /></button>
                  </div>
                </div>
                <figcaption title={a.n}>{a.n}</figcaption>
                <select aria-label={`O que é ${a.n}`} value={a.pasta === "marca" ? "logo" : m.tipos?.[a.n] ?? ""} onChange={(e) => void definirTipo(a, e.target.value as TipoArquivo)}>
                  {a.pasta !== "marca" && !m.tipos?.[a.n] && <option value="" disabled>O que é?</option>}
                  {TIPOS.map(([id, nome]) => <option key={id} value={id}>{nome}</option>)}
                </select>
              </figure>
            ))}
            <button className="mais" aria-label="Adicionar arquivo" onClick={() => entrada.current?.click()}><Plus size={30} /></button>
          </div>

          <h2 className="secao"><Droplet size={24} aria-hidden="true" /> Paleta
            <span className="varinha">
              {paleta.antes && !mesmasCores(paleta.antes, m.cores) && <button className="icone-btn" aria-label="Voltar às cores de antes" title="Voltar às cores de antes" onClick={() => { marca({ cores: paleta.antes! }); setPaleta({ aviso: "Cores de antes de volta.", vez: 0 }); }}><Undo2 size={18} /></button>}
              <button className="contorno" disabled={!arquivos.length || paleta.lendo} title={arquivos.length ? "Tirar as cores da logo e das imagens" : "Adicione a logo ou uma imagem primeiro"} onClick={() => void tirarCores(projeto, {}, paleta.vez)}><WandSparkles size={17} /> Cores das imagens</button>
            </span>
          </h2>
          {paleta.aviso && <p className="aviso-paleta" role="status">{paleta.aviso}</p>}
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
                      <input list="fontes-google" className="escolher-fonte" value={escolha[k] ?? f} placeholder="Buscar fonte"
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => {
                          const v = e.target.value;
                          setEscolha({ ...escolha, [k]: v });
                          if (estado.fontes.includes(v)) marca({ fontes: { ...m.fontes, [k]: v } });
                        }}
                        onBlur={() => setEscolha({ ...escolha, [k]: undefined })} />
                    </label>
                  </div>
                  <div className="amostra" style={{ fontFamily: `"${f} marca", "${f}"`, textTransform: k === "titulos" ? "uppercase" : undefined }}>{f}</div>
                  <div className="alfabeto" style={{ fontFamily: `"${f} marca", "${f}"` }}>ABCDEFGHIJKLMNOPQRSTUVWXYZ {k === "textos" && "abcdefghijklmnopqrstuvwxyz "}0123456789</div>
                </div>
              );
            })}
          </div>
          <datalist id="fontes-google">{estado.fontes.map((n) => <option key={n} value={n} />)}</datalist>
          <p className="sub" style={{ fontSize: 14 }}>{estado.fontes.length} fontes sem serifa do Google Fonts. Regras da marca: {m.regras || "nenhuma"}</p>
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
