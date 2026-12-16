import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize, Pause, Play, SkipBack, SkipForward, StepBack, StepForward } from "lucide-react";
import type { Estado, Projeto } from "./api";

export interface Cena { nome: string; inicio: number; dur: number }
export interface InfoVideo { total: number; fps: number; cenas: Cena[]; efeitos: number[] }

/** Liga a tela à prévia (molde/previa.tsx) por postMessage: cenas, quadro atual, tocar e pular. */
export function usePrevia() {
  const ref = useRef<HTMLIFrameElement>(null);
  const [info, setInfo] = useState<InfoVideo>();
  const [quadro, setQuadro] = useState(0);
  const [tocando, setTocando] = useState(true);
  useEffect(() => {
    const aoReceber = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow || !e.data?.fusemotion) return;
      const d = e.data;
      if (d.tipo === "info") setInfo({ total: d.total, fps: d.fps, cenas: Array.isArray(d.cenas) ? d.cenas : [], efeitos: Array.isArray(d.efeitos) ? d.efeitos : [] });
      else if (d.tipo === "quadro") setQuadro(d.quadro);
      else if (d.tipo === "tocando") setTocando(d.tocando);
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
  return { ref, info, quadro, tocando, ir, tocar };
}
export type Ponte = ReturnType<typeof usePrevia>;

const doisDigitos = (n: number) => String(Math.floor(n)).padStart(2, "0");
/** Quadro em 00:00:12:16 (h:m:s:quadro), como no desenho. */
export const timecode = (q: number, fps: number) => {
  const s = q / fps;
  return `${doisDigitos(s / 3600)}:${doisDigitos((s / 60) % 60)}:${doisDigitos(s % 60)}:${doisDigitos(q % fps)}`;
};
export const mmssQ = (q: number, fps: number) => `${doisDigitos(q / fps / 60)}:${doisDigitos((q / fps) % 60)}`;

/** O vídeo 9:16 rodando no Vite da oficina. Recarrega sozinho a cada arquivo que a IA salva. */
export function Previa({ estado, projeto, ponte, controles, children }: { estado: Estado; projeto: Projeto; ponte: Ponte; controles: "simples" | "estudio"; children?: ReactNode }) {
  const { info, quadro, tocando, ir, tocar } = ponte;
  const fps = info?.fps ?? 30;
  const total = info?.total ?? 0;
  const cenaAtual = info ? info.cenas.findIndex((c) => quadro >= c.inicio && quadro < c.inicio + c.dur) : -1;
  const telaCheia = () => ponte.ref.current?.requestFullscreen();
  const pularCena = (passo: number) => {
    const c = info?.cenas[Math.max(0, Math.min(info.cenas.length - 1, cenaAtual + passo))];
    if (c) ir(c.inicio);
  };
  return (
    <>
      <div className="quadro-area">
        <div className="quadro">
          {estado.oficina === "pronta" ? (
            <iframe ref={ponte.ref} title="Prévia do vídeo" src={`${estado.previa}/${projeto.id}/previa.html?sem-controles`} allow="autoplay; fullscreen" />
          ) : (
            <div className="vazio">{estado.oficina === "erro" ? "O motor de vídeo não instalou." : "Instalando o motor de vídeo. Na primeira vez leva alguns minutos."}</div>
          )}
          {children}
        </div>
      </div>
      {controles === "simples" ? (
        <div className="controles">
          <button className="icone-btn" aria-label={tocando ? "Pausar" : "Tocar"} onClick={() => tocar(!tocando)}>{tocando ? <Pause size={24} /> : <Play size={24} />}</button>
          <span className="tempo">{timecode(quadro, fps)}</span>
          <input type="range" aria-label="Posição do vídeo" min={0} max={Math.max(0, total - 1)} value={quadro} onChange={(e) => ir(Number(e.target.value))} />
          <span className="tempo">{timecode(total, fps)}</span>
          <button className="icone-btn" aria-label="Tela cheia" onClick={telaCheia}><Maximize size={22} /></button>
        </div>
      ) : (
        <div className="controles" style={{ justifyContent: "center" }}>
          <span className="contorno mono" style={{ borderRadius: 10, marginRight: "auto" }}>9:16</span>
          <button className="icone-btn" aria-label="Início" onClick={() => ir(0)}><SkipBack size={20} /></button>
          <button className="icone-btn" aria-label="Cena anterior" onClick={() => pularCena(-1)}><StepBack size={20} /></button>
          <button className="icone-btn" aria-label={tocando ? "Pausar" : "Tocar"} onClick={() => tocar(!tocando)}>{tocando ? <Pause size={24} /> : <Play size={24} />}</button>
          <button className="icone-btn" aria-label="Próxima cena" onClick={() => pularCena(1)}><StepForward size={20} /></button>
          <button className="icone-btn" aria-label="Fim" onClick={() => ir(total - 1)}><SkipForward size={20} /></button>
          <span className="tempo" style={{ margin: "0 auto 0 12px" }}>{mmssQ(quadro, fps)} / {mmssQ(total, fps)}</span>
          <button className="icone-btn" aria-label="Tela cheia" onClick={telaCheia}><Maximize size={20} /></button>
        </div>
      )}
    </>
  );
}
