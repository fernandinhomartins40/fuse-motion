/** Marca do Fusemotion: duas faixas inclinadas em verde-limão e o nome em itálico. */
export function Marca({ tamanho = 38 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={(tamanho * 36) / 50} viewBox="0 0 50 36" aria-hidden="true">
      <path d="M16 2h33l-7 12H9z" fill="var(--lima)" />
      <path d="M9 18h22l-7 15H2z" fill="var(--lima)" />
    </svg>
  );
}

export function Logo({ aoClicar }: { aoClicar?: () => void }) {
  return (
    <button type="button" className="logo" onClick={aoClicar} aria-label="Fusemotion, início">
      <Marca />
      <b>Fusemotion</b>
    </button>
  );
}
