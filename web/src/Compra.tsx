import { useEffect, useState } from "react";
import { Check, Copy, Crown, LoaderCircle } from "lucide-react";
import { api, type Pacote } from "./api";

type Pedido = { pago: boolean; pix?: string; qr?: string; valor?: number };

/** Compra de um pacote de estilos premium com Pix, sem sair do app. Libera sozinho quando o Pix cai. */
export function Compra({ pacote, liberar }: { pacote: Pacote; liberar: () => void }) {
  const [aberta, setAberta] = useState(false);
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [pedido, setPedido] = useState<string>();
  const [dados, setDados] = useState<Pedido>();
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [copiado, setCopiado] = useState(false);

  // Confere o pagamento a cada 4 s enquanto o QR Code está na tela.
  useEffect(() => {
    if (!pedido || dados?.pago) return;
    let vivo = true;
    const ver = async () => {
      const d = await api<Pedido>(`/pacotes/pedido?id=${pedido}`).catch(() => undefined);
      if (!vivo) return;
      if (d) setDados(d);
      if (d?.pago) liberar();
    };
    void ver();
    const t = setInterval(ver, 4000);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, [pedido, dados?.pago, liberar]);

  const comprar = async () => {
    setErro("");
    setEnviando(true);
    try {
      setPedido((await api<{ pedido: string }>("/pacotes/comprar", "POST", { pacote: pacote.id, nome, cpfCnpj: cpf })).pedido);
    } catch (e) {
      setErro((e as Error).message);
    }
    setEnviando(false);
  };

  if (dados?.pago) return <div className="compra feita" role="status"><Check size={18} /> Pacote {pacote.nome} liberado. Os estilos já podem ser usados.</div>;
  return (
    <div className="compra">
      <div className="compra-cab">
        <Crown size={20} aria-hidden="true" />
        <span><b>Pacote {pacote.nome}</b><small>{pacote.resumo}</small></span>
        {!aberta && <button className="lima pequeno" onClick={() => setAberta(true)}>Liberar por R$ {pacote.preco}</button>}
      </div>
      {aberta && !pedido && (
        <form onSubmit={(e) => { e.preventDefault(); void comprar(); }}>
          <input aria-label="Nome completo" placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
          <input aria-label="CPF ou CNPJ" placeholder="CPF ou CNPJ" value={cpf} inputMode="numeric" onChange={(e) => setCpf(e.target.value)} />
          <button className="lima pequeno" disabled={enviando || nome.trim().length < 3 || cpf.replace(/\D/g, "").length < 11}>{enviando ? <LoaderCircle size={16} className="girando" /> : `Pagar R$ ${pacote.preco} com Pix`}</button>
          <small>Pagamento único. Vale enquanto a sua licença estiver ativa.</small>
        </form>
      )}
      {pedido && dados?.qr && (
        <div className="pix">
          <img src={`data:image/png;base64,${dados.qr}`} alt="QR Code do Pix" width={168} height={168} />
          <div>
            <p>Abra o app do banco e pague com o QR Code ou com o Pix copia e cola. O pacote libera aqui sozinho.</p>
            <button className="contorno" onClick={() => { void navigator.clipboard.writeText(dados.pix ?? ""); setCopiado(true); }}>{copiado ? <><Check size={15} /> Copiado</> : <><Copy size={15} /> Copiar o Pix</>}</button>
            <small><LoaderCircle size={13} className="girando" /> Esperando o pagamento…</small>
          </div>
        </div>
      )}
      {pedido && !dados?.qr && <p><LoaderCircle size={15} className="girando" /> Gerando o Pix…</p>}
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
