import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, ChevronDown, ChevronUp, Code, Copy, FolderOpen, LoaderCircle, Radio, Square, Video, X } from "lucide-react";
import { api, type Agente, type Estado, type Evento, type Projeto } from "./api";
import { Agentes, NOME as NOME_IA, PRINCIPAL, type ProvedorIa } from "./Agentes";
import { IconeIa } from "./IconeIa";
import { emPalavras } from "./leitura";
import { LinhaDoTempo } from "./LinhaDoTempo";
import { Mesa, rotuloDa, tipoDa, type Feito } from "./Mesa";
import { Microfone } from "./Microfone";
import { Previa, usePrevia } from "./Previa";

type Status = "aguardando" | "trabalhando" | "feito" | "erro";
type CenaViva = { pronta: boolean; ativa: boolean };
type Item = Extract<Evento, { tipo: "mensagem" | "etapa" | "log" }>;
// "ia" acompanha o que a IA está fazendo; número = o dono escolheu ver esta cena.
type Vista = "ia" | "video" | number;

const NOME: Record<Agente, string> = { roteiro: "Roteiro", voz: "Narração", autor: "Animação", imagens: "Imagens", clipes: "Clipes", revisor: "Revisão", render: "Vídeo final" };
// Quanto cada etapa pesa no percentual.
const PESO = { voz: 10, autor: 60, revisor: 15, render: 15 } as const;
const CONTINUAR = "Continue de onde parou: termine as cenas que ainda estão em rascunho.";
/** A IA escreve em Markdown e às vezes cita arquivos: vira texto corrido, sem caminhos. */
const limpo = (t: string) => t.replace(/`?(?:src\/|public\/)?[\w./-]*?([\w-]+\.(?:tsx?|json|png|jpe?g|webp|svg|wav|mp3))`?/g, (_, a: string) => emPalavras(a)).replace(/\*\*|`|^#+\s*/gm, "").trim();

/** Passo 4: a prévia do que a IA está criando e a conversa com ela. A linha do tempo abre por um botão. */
export function Estudio({ estado, projeto, recarregar, abrirContas }: { estado: Estado; projeto: Projeto; recarregar: () => void; abrirContas: () => void }) {
  const ponte = usePrevia();
  const { info, quadro, ir } = ponte;
  const [etapas, setEtapas] = useState<Partial<Record<Agente, { status: Status; frase: string }>>>({});
  const [cenas, setCenas] = useState<CenaViva[]>(projeto.cenas.map((pronta) => ({ pronta, ativa: false })));
  const [itens, setItens] = useState<Item[]>([]);
  const [parcial, setParcial] = useState("");
  const [codigo, setCodigo] = useState<{ arquivo: string; texto: string }>();
  const [pedidos, setPedidos] = useState<Extract<Evento, { tipo: "permissao" }>[]>([]);
  const [render, setRender] = useState<{ quadro: number; total: number }>();
  const [ocupado, setOcupado] = useState(projeto.trabalhando);
  const [parando, setParando] = useState(false);
  const [falha, setFalha] = useState("");
  const [vista, setVista] = useState<Vista>("ia");
  const [linha, setLinha] = useState(false);
  const [salvo, setSalvo] = useState(0);
  const [detalhes, setDetalhes] = useState(false);
  const [texto, setTexto] = useState("");
  const [cenaDoPedido, setCenaDoPedido] = useState<number>();
  const [erro, setErro] = useState("");
  // Cenas gravadas, na ordem em que saíram: o cursor monta uma por vez, mesmo com a IA já adiantada na próxima.
  const [prontasAgora, setProntasAgora] = useState<number[]>([]);
  const [noPalco, setNoPalco] = useState(0);
  const [montando, setMontando] = useState(false);
  const [plano, setPlano] = useState<string[]>([]); // o que vem em cada cena
  const [legenda, setLegenda] = useState(projeto.legenda ?? "");
  const [foco, setFoco] = useState<number>(); // cena pronta que a IA está mudando agora (pedido do dono ou revisão): a prévia vai até ela
  const [feitos, setFeitos] = useState<Feito[]>([]);
  const [geracao, setGeracao] = useState(1); // muda a cada vídeo gerado do zero: a prévia esquece as peças montadas
  const rolagem = useRef<HTMLDivElement>(null);
  const noFim = useRef(true);

  useEffect(() => {
    let aoVivo = false;
    const fonte = new EventSource(`/api/projetos/${projeto.id}/eventos`);
    // A cada conexão o servidor repete a conversa inteira.
    fonte.onopen = () => {
      aoVivo = false;
      setItens([]);
      setPedidos([]);
    };
    fonte.onmessage = (m) => {
      const e = JSON.parse(m.data) as Evento;
      if (e.tipo === "mensagem" || e.tipo === "etapa" || e.tipo === "log") setItens((l) => [...l.slice(-600), e]);
      if (e.tipo === "mensagem") setParcial("");
      else if (e.tipo === "parcial") setParcial(e.texto);
      else if (e.tipo === "codigo") setCodigo(e);
      else if (e.tipo === "plano") setPlano(e.cenas);
      else if (e.tipo === "legenda") setLegenda(e.texto);
      else if (e.tipo === "cena" && aoVivo && e.pronta) {
        setSalvo((n) => n + 1);
        setProntasAgora((l) => (l.at(-1) === e.n ? l : [...l, e.n]));
      }
      // Cena que já existia e voltou a ser mexida: é a que aparece. Começou uma cena nova: volta a fila da criação.
      if (e.tipo === "cena" && aoVivo && e.ativa) setFoco(e.pronta ? e.n : undefined);
      if (e.tipo === "cena") setCenas((l) => l.map((c, i) => (i + 1 === e.n ? { pronta: e.pronta, ativa: e.ativa } : e.ativa ? { ...c, ativa: false } : c)));
      else if (e.tipo === "permissao") setPedidos((p) => [...p, e]);
      else if (e.tipo === "permissaoRespondida") setPedidos((p) => p.filter((x) => x.id !== e.id));
      else if (e.tipo === "render") setRender({ quadro: e.quadro, total: e.total });
      else if (e.tipo === "etapa") {
        setEtapas((a) => ({ ...(e.agente === "voz" && e.status === "trabalhando" ? {} : a), [e.agente]: { status: e.status, frase: e.frase } }));
        setCodigo(undefined);
        setParcial("");
        if (e.status === "trabalhando") {
          setOcupado(true);
          setFalha("");
          setRender(undefined);
          if (e.agente === "voz") {
            setCenas(projeto.roteiro.falas.map(() => ({ pronta: false, ativa: false })));
            setFeitos([]);
            setProntasAgora([]);
            setPlano([]);
            setNoPalco(0);
            setFoco(undefined);
            setMontando(false);
            setGeracao(Date.now());
          }
        }
      } else if (e.tipo === "aoVivo") {
        aoVivo = true;
        setOcupado(e.trabalhando);
      } else if (e.tipo === "fim") {
        setOcupado(false);
        setParando(false);
        setPedidos([]);
        setFalha(e.ok ? "" : e.erro ?? "A IA parou.");
        setCenas((l) => l.map((c) => ({ ...c, ativa: false })));
        if (aoVivo) {
          setVista("ia");
          recarregar();
        }
      }
    };
    return () => fonte.close();
  }, [projeto.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (noFim.current) rolagem.current?.scrollTo({ top: rolagem.current.scrollHeight });
  }, [itens, parcial, codigo, ocupado]);

  const agir = async (caminho: string, corpo?: unknown) => {
    try {
      setErro("");
      await api(`/projetos/${projeto.id}/${caminho}`, "POST", corpo ?? {});
      return true;
    } catch (e) {
      setErro((e as Error).message);
      return false;
    }
  };
  const enviar = async () => {
    const t = texto.trim();
    if (!t) return;
    noFim.current = true;
    if (await agir("gerar", { ajuste: cenaDoPedido ? `Na cena ${cenaDoPedido}: ${t}` : t })) {
      setVista("ia");
      if (cenaDoPedido) setFoco(cenaDoPedido);
      setProntasAgora([]); // a fila da criação já passou: não volta a mostrar a última cena criada
      setNoPalco(0);
      setTexto("");
      setCenaDoPedido(undefined);
    }
  };

  const trabalhando = (Object.keys(etapas) as Agente[]).find((a) => etapas[a]?.status === "trabalhando");
  const ativa = cenas.findIndex((c) => c.ativa) + 1 || undefined;
  const prontas = cenas.filter((c) => c.pronta).length;
  const gerado = cenas.length > 0 || !!projeto.video || itens.length > 0;
  const incompleto = cenas.length > 0 && prontas < cenas.length;

  // O que a prévia mostra: a cena em criação, a que o dono escolheu ou o vídeo inteiro.
  // A IA terminou mas os cursores ainda montam a última mudança: a prévia fica na cena até eles acabarem.
  const criando = (ocupado && trabalhando !== "render" && trabalhando !== "roteiro") || (!ocupado && (montando || !!foco));
  useEffect(() => {
    if (ocupado || montando) return;
    const t = setTimeout(() => setFoco(undefined), 4000); // a última gravação ainda pode chegar na prévia e abrir a montagem
    return () => clearTimeout(t);
  }, [ocupado, montando]);
  // Antes do primeiro arquivo a IA já trabalha na cena 1.
  const daIa = ativa ?? (trabalhando === "autor" && cenas.length > 0 && !prontas ? 1 : undefined);
  const cena = typeof vista === "number" ? vista : vista === "ia" && criando ? foco ?? prontasAgora[noPalco] ?? daIa : undefined;
  // Passa para a próxima cena pronta quando a do palco terminou de ser montada e tocou um pouco.
  const temOutra = noPalco < prontasAgora.length - 1;
  useEffect(() => {
    if (!criando || montando || !temOutra) return;
    const t = setTimeout(() => setNoPalco((i) => i + 1), 5000);
    return () => clearTimeout(t);
  }, [criando, montando, temOutra, noPalco]);
  const esperando = vista === "ia" && criando && !daIa && cenas.length > 0 && !prontas;
  const semVersao = cena !== undefined && !cenas[cena - 1]?.pronta;
  const frente = esperando || semVersao ? (
    <Criando projeto={projeto} cena={cena} plano={cena ? plano[cena - 1] : undefined} exemplo={`${estado.galeria}/${projeto.estilo}.mp4`} estilo={estado.estilos.find((e) => e.id === projeto.estilo)?.nome ?? ""}
      titulo={cena ? (cena === daIa ? `Criando a cena ${cena}` : `Cena ${cena} na fila`) : trabalhando === "voz" ? etapas.voz?.frase ?? "" : "Preparando as cenas…"} />
  ) : undefined;
  const inteiro = !cena && !frente;

  const percentual = trabalhando === "render" ? Math.round(render ? (render.quadro / render.total) * 100 : 0) : Math.round(
    (Object.keys(PESO) as (keyof typeof PESO)[]).reduce((soma, a) => {
      const s = etapas[a]?.status;
      if (s === "feito") return soma + PESO[a];
      if (s !== "trabalhando") return soma;
      const parte = a === "autor" ? prontas / Math.max(1, cenas.length) : a === "render" && render ? render.quadro / render.total : 0.3;
      return soma + PESO[a] * Math.min(0.95, parte);
    }, 0),
  );

  const nomeCena = (i: number) => {
    const n = info?.cenas.length === cenas.length || !cenas.length ? info?.cenas[i]?.nome : undefined;
    return n ?? projeto.roteiro.falas[i] ?? `Cena ${i + 1}`;
  };
  const lista = cenas.length ? cenas : (info?.cenas ?? []).map(() => ({ pronta: true, ativa: false }));
  const tocandoCena = inteiro && info ? info.cenas.findIndex((c) => quadro >= c.inicio && quadro < c.inicio + c.dur) + 1 : cena;
  const escolher = (n: number) => {
    setCenaDoPedido(n);
    if (cenas.length && (ocupado || !inteiro || !cenas[n - 1].pronta)) setVista(n);
    else if (info?.cenas[n - 1]) ir(info.cenas[n - 1].inicio);
  };

  const contaDe = (a: Agente | "dono") => (a === "roteiro" || a === "autor" || a === "revisor" || a === "imagens" ? estado.contas.find((c) => c.id === (projeto.equipe[a] ?? projeto.equipe.autor)) : undefined);
  const quemAgora = trabalhando === "autor" || trabalhando === "revisor" || trabalhando === "imagens" ? { conta: contaDe(trabalhando), papel: trabalhando === "revisor" ? "revisão" : trabalhando === "imagens" ? "imagens" : "animação" } : undefined;
  const ultimoQuem = useRef(quemAgora);
  if (quemAgora?.conta) ultimoQuem.current = quemAgora;
  const { conta: quemCria, papel } = (quemAgora ?? (montando || foco ? ultimoQuem.current : undefined)) ?? {};
  const cursores = (ocupado || montando || !!foco) && quemCria && papel && vista === "ia" && (
    <Agentes provedor={(quemCria.provedor as ProvedorIa) ?? "claude"} papel={papel} salvo={salvo} elementos={ponte.elementos} mandar={ponte.mandar} aoMontar={setMontando} />
  );

  // O que entra na mesa de trabalho: cada elemento que a prévia viu nascer e cada movimento novo no que a IA escreve.
  const provedorIa: ProvedorIa = quemCria && quemCria.provedor in PRINCIPAL ? (quemCria.provedor as ProvedorIa) : "claude";
  const anotar = (novos: Omit<Feito, "cena" | "quem" | "tom" | "n">[]) => cena && setFeitos((l) => [...l, ...novos.map((f, i) => ({ ...f, cena, quem: NOME_IA[provedorIa], tom: PRINCIPAL[provedorIa][1], n: Date.now() + i }))].slice(-300));
  useEffect(() => {
    // O fundo muda de tom enquanto anima: na mesa conta uma vez por cena.
    const temFundo = feitos.some((f) => f.cena === cena && f.tipo === "fundo");
    if (criando && ponte.elementos) anotar(ponte.elementos.caixas.map((c) => ({ tipo: tipoDa(c), rotulo: rotuloDa(c), cor: c.cor })).filter((f, i, l) => f.tipo !== "fundo" || (!temFundo && l.findIndex((x) => x.tipo === "fundo") === i)));
  }, [ponte.elementos]); // eslint-disable-line react-hooks/exhaustive-deps
  const montava = useRef(false);
  useEffect(() => {
    if (criando && montava.current && !montando) anotar([{ tipo: "movimento", rotulo: "a cena" }]);
    montava.current = montando;
  }, [montando]); // eslint-disable-line react-hooks/exhaustive-deps

  const ultimaEtapa = itens.findLastIndex((i) => i.tipo === "etapa" && i.status === "trabalhando");

  return (
    <main className="estudio">
      <section className="cartao palco-estudio" aria-label="Prévia">
        <div className="barra-previa">
          <span className="o-que-e">{criando && !inteiro ? <Radio size={18} color="var(--lima)" aria-hidden="true" /> : <Video size={18} aria-hidden="true" />}
            <b>{cena ? `Cena ${cena}` : inteiro ? (gerado ? "Vídeo inteiro" : "Exemplo do estilo") : "Ao vivo"}</b>
            {cena && <small>{semVersao ? (cena === daIa ? "criando agora" : "na fila") : criando && daIa && daIa !== cena ? `${nomeCena(cena - 1)} · a IA já está na cena ${daIa}` : nomeCena(cena - 1)}</small>}
          </span>
          {(criando || typeof vista === "number") && (
            <span className="segmentos" role="group" aria-label="O que ver">
              {criando && <button aria-pressed={vista === "ia"} onClick={() => setVista("ia")}>Ao vivo</button>}
              <button aria-pressed={vista === "video" || (inteiro && !criando)} onClick={() => setVista("video")}>Vídeo inteiro</button>
            </span>
          )}
          {!ocupado && gerado && !incompleto && (
            <span className="botoes">
              {projeto.video && <button className="contorno" onClick={() => agir("abrir-pasta")}><FolderOpen size={16} /> Abrir MP4</button>}
              <button className={projeto.video ? "contorno" : "lima pequeno"} onClick={() => agir("render")}>{projeto.video ? "Exportar de novo" : "Exportar MP4"}</button>
            </span>
          )}
        </div>
        <div className="miolo-previa">
          <nav className="trilho-cenas" aria-label="Cenas">
            {lista.map((c, i) => (
              <button key={i} aria-current={tocandoCena === i + 1} title={nomeCena(i)} onClick={() => escolher(i + 1)}>
                <span className={`sinal ${c.ativa ? "trabalhando" : c.pronta ? "feito" : ""}`}>{c.pronta && !c.ativa ? <Check size={12} strokeWidth={3.5} /> : null}</span>
                <span className="n">{i + 1}</span>
                <span className="nome">{nomeCena(i)}</span>
              </button>
            ))}
          </nav>
          <div className="centro-previa">
            <Previa estado={estado} projeto={projeto} ponte={ponte} cena={cena} frente={frente} sobre={cursores} montar={cursores ? geracao : undefined}
              acoes={inteiro && <button className="link" aria-expanded={linha} onClick={() => setLinha(!linha)}>Linha do tempo {linha ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>} />
          </div>
        </div>
        {criando && vista === "ia" && cenas.length > 0 && <Mesa feitos={feitos} cenas={cenas.length} ativa={cena} />}
        {linha && inteiro && info && <LinhaDoTempo estado={estado} projeto={projeto} info={info} quadro={quadro} ir={ir} />}
      </section>

      <section className="cartao chat" aria-label="Conversa com a IA">
        <div className="chat-cab">
          <div>
            <b>{ocupado ? (trabalhando ? etapas[trabalhando]?.frase || "Trabalhando…" : "Trabalhando…") : falha ? "Parou antes do fim" : gerado ? "Conversa com a IA" : "Pronto para criar"}</b>
            {ocupado && <span className="pct">{percentual}%</span>}
            {ocupado ? <button className="contorno" disabled={parando} onClick={() => { setParando(true); void agir("parar"); }}><Square size={12} fill="currentColor" /> {parando ? "Parando…" : "Parar"}</button>
              : itens.length > 0 && <button className="icone-btn" aria-pressed={detalhes} aria-label="Detalhes do trabalho" title="Detalhes do trabalho" onClick={() => setDetalhes(!detalhes)}><Code size={18} /></button>}
          </div>
          {ocupado && <div className="progresso" role="progressbar" aria-valuenow={percentual} aria-valuemin={0} aria-valuemax={100} aria-label="Progresso do vídeo"><i style={{ width: `${percentual}%` }} /></div>}
          {ocupado && trabalhando !== "roteiro" && (
            <ol className="etapas" aria-label="Etapas do vídeo">
              {(["voz", "autor", ...(projeto.equipe.imagens ? ["imagens" as const] : []), ...(estado.chaves.higgsfield ? ["clipes" as const] : []), "revisor", "render"] as Agente[]).map((a) => {
                const s = etapas[a]?.status ?? "aguardando";
                return (
                  <li key={a} className={s}>
                    {s === "feito" ? <Check size={12} strokeWidth={3} /> : s === "trabalhando" ? <LoaderCircle size={12} className="girando" /> : s === "erro" ? <X size={12} /> : <i />}
                    <IconeIa provedor={contaDe(a)?.provedor} tamanho={13} />
                    {NOME[a]}
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <div className="chat-miolo" ref={rolagem} aria-live="polite" onScroll={(e) => { const r = e.currentTarget; noFim.current = r.scrollHeight - r.scrollTop - r.clientHeight < 60; }}>
          {!gerado && !ocupado && (
            <div className="chat-vazio">
              <p>A IA vai criar {projeto.roteiro.falas.length} {projeto.roteiro.falas.length === 1 ? "cena" : "cenas"} para {projeto.marca.nome || projeto.nome}. Cada tela aparece na prévia enquanto ela trabalha.</p>
              {projeto.equipe.autor ? <button className="lima pequeno" onClick={() => agir("gerar")}>Gerar vídeo</button> : <button className="lima pequeno" onClick={abrirContas}>Escolher a IA</button>}
            </div>
          )}
          {itens.map((e, i) => {
            if (e.tipo === "log") return detalhes ? <code key={i}>{e.texto}</code> : null;
            if (e.tipo === "etapa") {
              if (e.status === "trabalhando" && !(ocupado && i === ultimaEtapa)) return null;
              return <p key={i} className={`passo ${e.status}`}>{e.status === "feito" ? <Check size={15} strokeWidth={3} /> : e.status === "erro" ? <X size={15} strokeWidth={3} /> : <LoaderCircle size={15} className="girando" />}<span><b>{NOME[e.agente]}</b> {e.frase}</span></p>;
            }
            if (e.agente === "dono") return <div key={i} className="balao dono">{e.texto}{e.naFila && <small>Entra na fila desta geração</small>}</div>;
            return <div key={i} className="balao"><small><IconeIa provedor={contaDe(e.agente)?.provedor} tamanho={14} /> {NOME[e.agente]}</small>{limpo(e.texto)}</div>;
          })}
          {ocupado && parcial && <div className="balao">{limpo(parcial)}</div>}
          {ocupado && trabalhando === "render" && render && <p className="sub">Quadro {render.quadro} de {render.total}</p>}
          {ocupado && codigo && <p className="passo"><LoaderCircle size={15} className="girando" /><span>Montando {emPalavras(codigo.arquivo)}…</span></p>}
          {ocupado && !codigo && trabalhando !== "render" && <Agora key={itens.length} item={itens.at(-1)} />}
          {!ocupado && legenda && <Legenda texto={legenda} mudar={(t) => { setLegenda(t); void api(`/projetos/${projeto.id}`, "PUT", { legenda: t }).catch((e) => setErro((e as Error).message)); }} />}
          {!ocupado && falha && (
            <div className="parou" role="alert">
              <p>{falha}</p>
              {/login|conta/i.test(falha) && <button className="contorno" onClick={abrirContas}>Contas e equipe</button>}
              {cenas.length > 0 && incompleto && <button className="lima pequeno" onClick={() => agir("gerar", { ajuste: CONTINUAR })}>Continuar de onde parou</button>}
              {!cenas.length && !projeto.video && <button className="lima pequeno" onClick={() => agir("gerar")}>Gerar de novo</button>}
            </div>
          )}
        </div>

        {pedidos.map((p) => (
          <div key={p.id} role="alertdialog" aria-label="Pedido de permissão" className="pedido-permissao">
            <b>A IA precisa da sua permissão para usar {p.ferramenta}</b>
            <code>{p.resumo}</code>
            <div className="botoes">
              <button className="contorno" onClick={() => agir(`permissao/${p.id}`, { permitir: false })}>Negar</button>
              <button className="contorno" onClick={() => agir(`permissao/${p.id}`, { permitir: true, todos: true })}>Permitir tudo</button>
              <button className="lima pequeno" onClick={() => agir(`permissao/${p.id}`, { permitir: true })}>Permitir</button>
            </div>
          </div>
        ))}
        {erro && <p className="erro chat-erro" role="alert">{erro}</p>}
        <form className="chat-entrada" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
          {cenaDoPedido && <button type="button" className="etiqueta" aria-label={`Tirar a cena ${cenaDoPedido} do pedido`} onClick={() => setCenaDoPedido(undefined)}>Cena {cenaDoPedido} <X size={13} /></button>}
          <label className="oculto" htmlFor="pedido">Pedido para a IA</label>
          <textarea id="pedido" rows={2} value={texto} disabled={!gerado} onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void enviar(); } }}
            placeholder={gerado ? "Peça uma mudança, ex.: deixe o fundo mais escuro" : "Gere o vídeo para conversar com a IA"} />
          <Microfone aoTexto={(t) => setTexto((x) => (x.trim() ? `${x.trim()} ${t}` : t))} marca={projeto.marca.nome} desligado={!gerado} />
          <button className="lima enviar" aria-label="Enviar pedido" disabled={!texto.trim()}><ArrowUp size={20} /></button>
        </form>
      </section>
    </main>
  );
}

/** A legenda do post: a mesma para todas as redes, até 280 caracteres (o limite do X; emoji conta 2). */
function Legenda({ texto, mudar }: { texto: string; mudar: (t: string) => void }) {
  const [copiado, setCopiado] = useState(false);
  const [rascunho, setRascunho] = useState(texto);
  useEffect(() => setRascunho(texto), [texto]);
  const tamanho = [...rascunho].reduce((n, c) => n + (c.codePointAt(0)! > 0xffff ? 2 : 1), 0);
  return (
    <div className="legenda">
      <div className="legenda-cab">
        <b>Legenda para as redes</b>
        <small className={tamanho > 280 ? "passou" : ""}>{tamanho}/280</small>
        <button className="contorno" onClick={() => { void navigator.clipboard.writeText(rascunho); setCopiado(true); setTimeout(() => setCopiado(false), 1800); }}>
          {copiado ? <Check size={14} /> : <Copy size={14} />} {copiado ? "Copiada" : "Copiar"}
        </button>
      </div>
      <label className="oculto" htmlFor="legenda">Legenda do post</label>
      <textarea id="legenda" rows={5} value={rascunho} onChange={(e) => setRascunho(e.target.value)} onBlur={() => rascunho !== texto && mudar(rascunho)} />
      <small>Serve para Instagram, TikTok, Reels, Shorts, Facebook, LinkedIn e X. Para outra, peça no chat.</small>
    </div>
  );
}

/** O que a IA faz neste instante, pela última ação dela, e há quanto tempo. */
function Agora({ item }: { item?: Item }) {
  const [seg, setSeg] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeg((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  const texto = item?.tipo !== "log" ? "Pensando no próximo passo" : /write|edit|patch/i.test(item.texto.split(" · ")[0]) ? `Atualizou ${emPalavras(item.arquivo ?? "")}, seguindo` : /tsc/.test(item.texto) ? "Conferindo se está tudo certo" : item.arquivo ? `Olhando ${emPalavras(item.arquivo)}` : "Estudando o projeto";
  return <p className="passo"><LoaderCircle size={15} className="girando" /><span>{texto}… {seg > 4 && `${seg} s`}</span></p>;
}

/** Enquanto a cena não tem a primeira versão: o vídeo de exemplo do estilo, que é o que a IA está estudando, e a fala da cena. */
function Criando({ projeto, cena, titulo, exemplo, estilo, plano }: { projeto: Projeto; plano?: string; cena?: number; titulo: string; exemplo: string; estilo: string }) {
  const { cores } = projeto.marca;
  return (
    <div className="criando" style={{ background: `radial-gradient(circle at 50% 30%, ${cores.escura}, ${cores.fundo} 75%)` }}>
      <video src={exemplo} autoPlay muted loop playsInline aria-hidden="true" onError={(e) => e.currentTarget.remove()} />
      <div className="sobre-exemplo">
        <span className="titulo-criando"><LoaderCircle size={16} className="girando" aria-hidden="true" /> {titulo}</span>
        {cena && <p>{plano || projeto.roteiro.falas[cena - 1]}</p>}
        {estilo && <small>Ao fundo, um exemplo do estilo {estilo}</small>}
      </div>
    </div>
  );
}
