import { useState } from "react";

/** Capa do estilo na galeria; com o mouse em cima, o vídeo. Sem internet fica o fundo escuro. */
export function Miniatura({ base, tocar }: { base: string; tocar: boolean }) {
  const [falhou, setFalhou] = useState(false);
  return (
    <>
      {!falhou && <img src={`${base}.webp`} alt="" loading="lazy" onError={() => setFalhou(true)} />}
      {tocar && !falhou && <video src={`${base}.mp4`} autoPlay muted loop playsInline aria-hidden="true" />}
    </>
  );
}
