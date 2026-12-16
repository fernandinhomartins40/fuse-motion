// Ajudantes copiados do Fuseco (gestao-login.ts e sessoes.ts), para os motores funcionarem iguais.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, dirname, join, sep } from "node:path";

/** CLAUDE_EXECUTAVEL, senão o claude.exe que vem com o app (fora do asar, como o codex.exe), senão `claude` no PATH. */
export function acharClaude(env: NodeJS.ProcessEnv = process.env): string | undefined {
  if (env.CLAUDE_EXECUTAVEL && existsSync(env.CLAUDE_EXECUTAVEL)) return env.CLAUDE_EXECUTAVEL;
  try {
    const pkg = createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk-win32-x64/package.json");
    const exe = join(dirname(pkg), "claude.exe").replace(`app.asar${sep}`, `app.asar.unpacked${sep}`);
    if (existsSync(exe)) return exe;
  } catch {
    // pacote ausente
  }
  for (const dir of (env.PATH ?? env.Path ?? "").split(delimiter)) {
    if (!dir) continue;
    for (const nome of ["claude.exe", "claude.cmd"]) {
      const arquivo = join(dir.replace(/"/g, ""), nome);
      if (existsSync(arquivo)) return arquivo;
    }
  }
  return undefined;
}

/** Comando ou caminho de uma ferramenta, curto, para mostrar no log e no pedido de permissão. */
export function resumirEntrada(entrada: unknown): string {
  if (entrada && typeof entrada === "object") {
    const e = entrada as Record<string, unknown>;
    const principal = e.command ?? e.file_path ?? e.path ?? e.pattern ?? e.url ?? e.description;
    if (typeof principal === "string") return principal.slice(0, 200);
  }
  const json = JSON.stringify(entrada) ?? "";
  return json.length > 200 ? json.slice(0, 200) + "..." : json;
}
