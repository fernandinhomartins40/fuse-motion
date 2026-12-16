import { useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, Square } from "lucide-react";
import { iniciarGravacao, TAXA } from "./gravador";

type Modelo = { estado: "ausente" | "baixando" | "pronto" | "erro"; progresso: number; erro?: string; nuvem: boolean };
const LIMITE_MS = 59_000; // o servidor aceita até 60 s

/** Botão de ditado: clica, fala, clica de novo; o texto entra no campo. Mesmo gravador do Fuseco. */
export function Microfone({ aoTexto, marca, desligado }: { aoTexto: (t: string) => void; marca?: string; desligado?: boolean }) {
  const [fase, setFase] = useState<"parado" | "ouvindo" | "entendendo">("parado");
  const [aviso, setAviso] = useState<{ texto: string; baixar?: boolean }>();
  const [modelo, setModelo] = useState<Modelo>();
  const gravacao = useRef<Promise<() => Promise<Float32Array>>>(undefined);
  const limite = useRef<ReturnType<typeof setTimeout>>(undefined);

  const verModelo = () => fetch("/api/ditado").then((r) => r.json()).then(setModelo).catch(() => {});
  useEffect(() => void verModelo(), []);
  useEffect(() => {
    if (modelo?.estado !== "baixando") return;
    const t = setInterval(verModelo, 1500);
    return () => clearInterval(t);
  }, [modelo?.estado]);
  useEffect(() => {
    if (!aviso || aviso.baixar) return;
    const t = setTimeout(() => setAviso(undefined), 6000);
    return () => clearTimeout(t);
  }, [aviso]);

  const parar = async () => {
    const g = gravacao.current;
    if (!g) return;
    gravacao.current = undefined;
    clearTimeout(limite.current);
    let amostras: Float32Array;
    try {
      amostras = await (await g)();
    } catch {
      return setFase("parado");
    }
    if (amostras.length < TAXA * 0.3 || amostras.every((v) => Math.abs(v) < 0.01)) {
      setFase("parado");
      return setAviso({ texto: "Não ouvi nada. Confira o microfone do Windows e fale perto dele." });
    }
    setFase("entendendo");
    try {
      const r = await fetch(`/api/ditado?marca=${encodeURIComponent(marca ?? "")}`, { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: amostras as Float32Array<ArrayBuffer> });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) setAviso({ texto: d.erro ?? "Falha ao entender o áudio.", baixar: d.baixar });
      else if (d.texto) aoTexto(d.texto);
      else setAviso({ texto: "Não entendi. Fale de novo, um pouco mais devagar." });
    } catch {
      setAviso({ texto: "Sem conexão com o Fusemotion." });
    }
    setFase("parado");
  };

  const iniciar = () => {
    if (modelo && !modelo.nuvem && modelo.estado !== "pronto") return setAviso({ texto: "Para ditar, baixe uma vez o modelo de voz (640 MB). Ele roda no seu PC, sem internet.", baixar: true });
    setAviso(undefined);
    void fetch("/api/ditado/aquecer", { method: "POST" }).catch(() => {});
    const g = iniciarGravacao();
    gravacao.current = g;
    setFase("ouvindo");
    limite.current = setTimeout(() => void parar(), LIMITE_MS);
    g.catch(() => {
      gravacao.current = undefined;
      clearTimeout(limite.current);
      setFase("parado");
      setAviso({ texto: "Sem acesso ao microfone. Libere o microfone nas configurações de privacidade do Windows." });
    });
  };

  const baixar = async () => {
    await fetch("/api/ditado/baixar", { method: "POST" });
    void verModelo();
  };

  const baixando = modelo?.estado === "baixando";
  return (
    <span className="microfone">
      <button type="button" className={`icone-btn${fase === "ouvindo" ? " ouvindo" : ""}`} disabled={desligado || fase === "entendendo"}
        aria-label={fase === "ouvindo" ? "Parar e escrever o que falei" : "Falar em vez de digitar"} title={fase === "ouvindo" ? "Clique para parar" : "Falar em vez de digitar"}
        onClick={() => (fase === "ouvindo" ? void parar() : iniciar())}>
        {fase === "entendendo" ? <LoaderCircle size={19} className="girando" /> : fase === "ouvindo" ? <Square size={15} fill="currentColor" /> : <Mic size={19} />}
      </button>
      {(aviso || baixando) && (
        <span className="aviso-mic" role="status">
          {baixando ? `Baixando o modelo de voz… ${modelo?.progresso ?? 0}%` : aviso?.texto}
          {aviso?.baixar && !baixando && <button type="button" className="link" onClick={baixar}>Baixar agora</button>}
          {modelo?.estado === "erro" && <small>{modelo.erro}</small>}
        </span>
      )}
    </span>
  );
}
