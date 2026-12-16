import type { ReactNode } from "react";
import type { Estado, Projeto } from "./api";

/** A prévia 9:16: o Player do Remotion rodando no Vite da oficina. Recarrega sozinha a cada arquivo salvo. */
export function Previa({ estado, projeto, children }: { estado: Estado; projeto: Projeto; children?: ReactNode }) {
  return (
    <section aria-label="Prévia do vídeo" className="previa vidro">
      {estado.oficina === "pronta" ? (
        <iframe title="Prévia do vídeo" src={`${estado.previa}/${projeto.id}/previa.html`} allow="autoplay" />
      ) : (
        <div className="vazio">{estado.oficina === "erro" ? "O motor de vídeo não instalou." : "Instalando o motor de vídeo. Na primeira vez leva alguns minutos."}</div>
      )}
      {children}
    </section>
  );
}
