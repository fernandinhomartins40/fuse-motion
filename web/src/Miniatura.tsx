import aplicativos from "./assets/galeria-aplicativos.jpg";
import campanhas from "./assets/galeria-campanhas.jpg";
import produto from "./assets/galeria-produto.jpg";

// Capa de cada estilo da galeria: as fotos de Fusemotion-Assets-4K/Galeria nos estilos que elas mostram,
// e um desenho em CSS nos outros. shortcut: capas fixas; a Fase 2 usa o vídeo de prévia de cada estilo do repositório.
const FOTOS: Record<string, string> = { "lancamento-app": aplicativos, "showreel-moldura": produto, "tipografia-cinetica": campanhas, "render-3d": produto };

const DESENHOS: Record<string, React.CSSProperties> = {
  "liquid-motion": { background: "radial-gradient(40% 60% at 30% 60%, #d9dde3, transparent 60%), radial-gradient(30% 50% at 70% 35%, #8d939c, transparent 60%), linear-gradient(135deg, #0c0d0f, #2b2e33)", filter: "contrast(1.3)" },
  "aurora-vidro": { background: "radial-gradient(70% 40% at 50% 70%, rgba(255,106,31,.85), transparent 70%), repeating-linear-gradient(170deg, rgba(255,255,255,.18) 0 1px, transparent 1px 6px), #0b0c10" },
  isometrico: { background: "linear-gradient(150deg, transparent 40%, #ff5a1f 40% 55%, transparent 55%), linear-gradient(30deg, #2a2d33 30%, #4a4f57 30% 50%, #1a1c20 50%)" },
  "hud-cyber": { background: "repeating-linear-gradient(0deg, rgba(255,90,31,.5) 0 2px, transparent 2px 14px), repeating-linear-gradient(90deg, rgba(255,90,31,.35) 0 2px, transparent 2px 18px), radial-gradient(circle at 50% 60%, #ff5a1f55, #050505 70%)" },
  bauhaus: { background: "radial-gradient(circle at 70% 100%, #121212 0 32%, transparent 32.5%), linear-gradient(90deg, #fff5e8 0 25%, #121212 25% 40%, #ff5a1f 40%)" },
  colagem: { background: "linear-gradient(170deg, #ededed 0 35%, transparent 35%), linear-gradient(15deg, #ff5a1f 0 30%, transparent 30%), linear-gradient(120deg, #2b2b2b 0 55%, #d8d8d8 55%)" },
};

export function Miniatura({ id }: { id: string }) {
  return FOTOS[id] ? (
    <img src={FOTOS[id]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  ) : (
    <div style={{ width: "100%", height: "100%", ...DESENHOS[id] }} />
  );
}
