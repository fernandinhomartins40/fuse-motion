import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { api, type Licenca } from "./api";
import { Logo } from "./Logo";

/** Login da licença anual. Depois de entrar, o app funciona sem internet por até 14 dias. */
export function Entrar({ licenca, aoEntrar }: { licenca: Licenca; aoEntrar: (l: Licenca) => void }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(licenca.erro ?? "");
  const [indo, setIndo] = useState(false);
  const enviar = async () => {
    setIndo(true);
    setErro("");
    try {
      aoEntrar(await api<Licenca>("/licenca/entrar", "POST", { email, senha }));
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setIndo(false);
    }
  };
  return (
    <main className="entrar">
      <form className="cartao" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
        <Logo />
        <h1>Entre na sua licença</h1>
        <p className="sub">Use o e-mail e a senha que você recebeu na compra do plano anual.</p>
        <label>
          <span>E-mail</span>
          <input type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          <span>Senha</span>
          <input type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
        </label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="lima" disabled={indo || !email || !senha}>{indo ? "Entrando…" : "Entrar"} <ArrowRight size={22} /></button>
        <small>Cada licença vale para 2 computadores. O vídeo é renderizado neste PC.</small>
      </form>
    </main>
  );
}
