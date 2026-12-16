import { AudioLines, Film, Mic, Music } from "lucide-react";
import { arquivoPublico, type Estado, type Projeto } from "./api";
import { Onda } from "./Onda";
import { mmssQ, type InfoVideo } from "./Previa";

const ENTRA_FALA = 4; // quadros depois do corte, como em molde/src/tempos.ts

/** Trilhas do vídeo inteiro. Fica fechada; abre pelo botão da prévia. */
export function LinhaDoTempo({ estado, projeto, info, quadro, ir }: { estado: Estado; projeto: Projeto; info: InfoVideo; quadro: number; ir: (q: number) => void }) {
  const { fps, total, cenas, efeitos } = info;
  const segTotal = total / fps;
  const passo = segTotal > 60 ? 10 : 5;
  const pct = (q: number) => `${(q / total) * 100}%`;
  const clicar = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    ir(((e.clientX - r.left) / r.width) * total);
  };
  return (
    <section className="cartao linha-do-tempo" aria-label="Linha do tempo">
      <div className="rotulo">{mmssQ(quadro, fps)}</div>
      <div className="regua" onClick={clicar}>
        {Array.from({ length: Math.floor(segTotal / passo) + 1 }, (_, i) => i * passo).map((s) => <span key={s} style={{ left: `${(s / segTotal) * 100}%` }}>{mmssQ(s * fps, fps)}</span>)}
        <i className="agulha" style={{ left: pct(quadro) }} />
      </div>
      <div className="rotulo"><Film size={16} aria-hidden="true" /> Vídeo</div>
      <div className="trilha" onClick={clicar}>
        {cenas.map((c, i) => <span key={i} className="bloco" style={{ left: pct(c.inicio), width: pct(c.dur), background: i % 2 ? projeto.marca.cores.escura : projeto.marca.cores.principal }}>{c.nome}</span>)}
      </div>
      <div className="rotulo"><Mic size={16} aria-hidden="true" /> Narração</div>
      <div className="trilha" onClick={clicar}>
        {projeto.voz.provedor !== "nenhuma" && projeto.segundos.map((s, i) => cenas[i] && (
          <Onda key={i} url={arquivoPublico(estado, projeto, `audio/falas/${i}.mp3`)} colunas={Math.max(8, Math.round(s * 6))} style={{ left: pct(cenas[i].inicio + ENTRA_FALA), width: pct(s * fps) }} />
        ))}
      </div>
      <div className="rotulo"><Music size={16} aria-hidden="true" /> Música</div>
      <div className="trilha" onClick={clicar}>
        <Onda url={arquivoPublico(estado, projeto, "audio/trilha.wav")} colunas={260} altura={0.6} ate={segTotal} style={{ left: 0, width: "100%" }} />
      </div>
      <div className="rotulo"><AudioLines size={16} aria-hidden="true" /> Efeitos</div>
      <div className="trilha" onClick={clicar}>{efeitos.map((q, i) => <span key={i} className="efeito" style={{ left: pct(q) }} />)}</div>
    </section>
  );
}
