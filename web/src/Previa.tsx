import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize, Pause, Play } from "lucide-react";
import type { Estado, Projeto } from "./api";
import type { Caixa } from "./Agentes";

export interface Cena { nome: string; inicio: number; dur: number }
export interface InfoVideo { total: number; fps: number; cenas: Cena[]; efeitos: number[] }

/** Liga a tela à prévia (molde/previa.tsx) por postMessage: cenas, quadro atual, tocar e pular. */
export function usePrevia() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [info, setInfo] = useState<InfoVideo>();
  const [quadro, setQuadro] = useState(0);
  const [tocando, setTocando] = useState(true);
  const [elementos, setElementos] = useState<{ n: number; caixas: Caixa[] }>(); // onde surgiu cada elemento novo
  useEffect(() => {
    const aoReceber = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || !e.data?.fusemotion) return;
      const d = e.data;
      if (d.tipo === "info") setInfo({ total: d.total, fps: d.fps, cenas: Array.isArray(d.cenas) ? d.cenas : [], efeitos: Array.isArray(d.efeitos) ? d.efeitos : [] });
      else if (d.tipo === "quadro") setQuadro(d.quadro);
      else if (d.tipo === "tocando") setTocando(d.tocando);
      else if (d.tipo === "elementos" && Array.isArray(d.caixas)) {
        const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(1.2, Math.max(-0.2, v)) : 0);
        const caixas = d.caixas.slice(0, 10).filter((c: Caixa) => typeof c?.id === "string").map((c: Caixa) => ({ id: c.id.slice(0, 300), x: num(c.x), y: num(c.y), w: num(c.w), h: num(c.h), texto: typeof c.texto === "string" ? c.texto.slice(0, 80) : undefined, cor: typeof c.cor === "string" ? c.cor.slice(0, 40) : undefined, imagem: c.imagem === true || undefined }));
        setElementos({ n: Date.now(), caixas });
      }
    };
    addEventListener("message", aoReceber);
    return () => removeEventListener("message", aoReceber);
  }, []);
  const enviar = (m: object) => ref.current?.contentWindow?.postMessage(m, "*");
  const ir = useCallback((q: number) => {
    enviar({ ir: Math.round(q) });
    setQuadro(Math.round(q));
  }, []);
  const tocar = useCallback((sim: boolean) => {
    enviar({ tocar: sim });
    setTocando(sim);
  }, []);
  /** Monta a peça na prévia (?montar): escrever, estilo ou animar. */
  const mandar = useCallback((acao: "escrever" | "estilo" | "animar", id?: string, ms?: number) => enviar({ fm: { acao, id, ms } }), []);
  return { ref, info, quadro, tocando, ir, tocar, elementos, mandar };
}
export type Ponte = ReturnType<typeof usePrevia>;

const doisDigitos = (n: number) => String(Math.floor(n)).padStart(2, "0");
export const mmssQ = (q: number, fps: number) => `${doisDigitos(q / fps / 60)}:${doisDigitos((q / fps) % 60)}`;

/**
 * O vídeo 9:16 rodando no Vite da oficina. Recarrega sozinho a cada arquivo que a IA salva.
 * cena = só a cena N; montar = número da geração: cada peça nova espera o cursor da IA para surgir; frente = o que aparece no lugar do vídeo; sobre = o que fica por cima (cursores da IA); acoes = botões extras na linha dos controles.
 */
export function Previa({ estado, projeto, ponte, cena, frente, sobre, acoes, montar }: { estado: Estado; projeto: Projeto; ponte: Ponte; cena?: number; frente?: ReactNode; sobre?: ReactNode; acoes?: ReactNode; montar?: number }) {
  const { info, quadro, tocando, ir, tocar } = ponte;
  const fps = info?.fps ?? 30;
  const total = info?.total ?? 0;
  return (
    <>
      <div className="quadro-area">
        <div className="quadro">
          {frente ?? (estado.oficina === "pronta" ? (
            <iframe key={cena ?? 0} ref={ponte.ref} title={cena ? `Prévia da cena ${cena}` : "Prévia do vídeo"} src={`${estado.previa}/${projeto.id}/previa.html?sem-controles${cena ? `&cena=${cena}` : ""}${montar ? `&montar&g=${montar}` : ""}`} allow="autoplay; fullscreen" />
          ) : (
            <div className="vazio">{estado.oficina === "erro" ? "O motor de vídeo não instalou." : "Instalando o motor de vídeo. Na primeira vez leva alguns minutos."}</div>
          ))}
          {sobre}
        </div>
      </div>
      <div className="controles">
        {!frente && (
          <>
            <button className="icone-btn" aria-label={tocando ? "Pausar" : "Tocar"} onClick={() => tocar(!tocando)}>{tocando ? <Pause size={22} /> : <Play size={22} />}</button>
            <input type="range" aria-label="Posição do vídeo" min={0} max={Math.max(0, total - 1)} value={Math.min(quadro, Math.max(0, total - 1))} onChange={(e) => ir(Number(e.target.value))} />
            <span className="tempo">{mmssQ(quadro, fps)} / {mmssQ(total, fps)}</span>
            <button className="icone-btn" aria-label="Tela cheia" onClick={() => ponte.ref.current?.requestFullscreen()}><Maximize size={20} /></button>
          </>
        )}
        {acoes}
      </div>
    </>
  );
}
