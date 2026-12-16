import logo from "./assets/logo.png";

/** A logo oficial do Fusemotion (recorte do PNG do dono). Nunca redesenhar. */
export function Logo({ aoClicar }: { aoClicar?: () => void }) {
  return (
    <button type="button" className="logo" onClick={aoClicar} aria-label="Fusemotion, início">
      <img src={logo} alt="" />
    </button>
  );
}
