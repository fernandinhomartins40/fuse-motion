import claude from "./assets/claude.svg";
import gemini from "./assets/gemini.svg";
import openai from "./assets/openai.svg";

/** Logo da IA da conta: Claude (LobeHub Icons), OpenAI/Codex e Gemini/Antigravity (Simple Icons). Créditos em assets/CREDITOS.txt. */
export function IconeIa({ provedor, tamanho = 22 }: { provedor?: "claude" | "codex" | "antigravity"; tamanho?: number }) {
  if (!provedor) return null;
  return <img src={provedor === "codex" ? openai : provedor === "antigravity" ? gemini : claude} width={tamanho} height={tamanho} alt="" style={{ flex: "none" }} />;
}
