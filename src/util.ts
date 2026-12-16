// Ajudantes copiados do Fuseco (gestao-login.ts e sessoes.ts), para os motores funcionarem iguais.
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { delimiter, dirname, join } from "node:path";

/** CLAUDE_EXECUTAVEL, senão `claude` no PATH, senão o claude.exe que vem com o SDK. */
export function acharClaude(env: NodeJS.ProcessEnv = process.env): string | undefined {
  if (env.CLAUDE_EXECUTAVEL && existsSync(env.CLAUDE_EXECUTAVEL)) return env.CLAUDE_EXECUTAVEL;
  for (const dir of (env.PATH ?? env.Path ?? "").split(delimiter)) {
    if (!dir) continue;
    for (const nome of ["claude.exe", "claude.cmd"]) {
      const arquivo = join(dir.replace(/"/g, ""), nome);
      if (existsSync(arquivo)) return arquivo;
    }
  }
  try {
    const exe = join(dirname(createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk-win32-x64/package.json")), "claude.exe");
    if (existsSync(exe)) return exe;
  } catch {
    // pacote ausente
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
