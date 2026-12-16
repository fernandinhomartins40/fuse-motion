import assert from "node:assert/strict";
import { test } from "node:test";
import { escritaParcial } from "./motores/claude.js";
import { comandoLivre } from "./permissao.js";

const P = "C:\\dados\\oficina\\sonic";
const PS = `"C:\\\\WINDOWS\\\\System32\\\\WindowsPowerShell\\\\v1.0\\\\powershell.exe" -Command `;

test("libera leitura dentro do projeto e o tsc", () => {
  for (const c of [
    PS + "'Get-ChildItem -Name; rg --files src public; rg --files -g AGENTS.md'",
    PS + "'Get-Content src/Video.tsx,src/ui.tsx | Select-Object -First 80'",
    PS + `"rg -n 'a|b' src"`,
    "node ../node_modules/typescript/bin/tsc --noEmit -p .",
    "Get-Content C:\\dados\\oficina\\sonic\\src\\tema.ts",
    "cat src/tema.ts 2>/dev/null && ls src",
    "cat ../node_modules/remotion/package.json",
    'rg "https?://x" src',
  ])
    assert.equal(comandoLivre(P, c), true, c);
});

test("pergunta em todo o resto", () => {
  for (const c of [
    "Remove-Item src -Recurse",
    "cat src/a.ts; del src/a.ts",
    "cat ../outro/src/marca.json",
    "cat ../../contas/claude-1/.credentials.json",
    "Get-Content C:\\Users\\x\\.codex\\auth.json",
    "Get-Content ~/.ssh/id_rsa",
    "Get-Content \\\\servidor\\pasta",
    "Get-Content env:PATH",
    "cat $HOME/.x",
    'cat "$(whoami)"',
    "cat a > b",
    "rg --pre calc x src",
    "rg --files ../../..",
    "Select-String -Path ../../x -Pattern a",
    `cat "a\\"; calc"`,
    "cat “a”; calc",
    "node ../node_modules/typescript/bin/tsc -p .",
    "node script.js",
    "npm install x",
    `"C:\\\\dados\\\\oficina\\\\sonic\\\\powershell.exe" -Command 'ls'`,
    PS + "'ls' ; calc'",
    "",
  ])
    assert.equal(comandoLivre(P, c), false, c);
  assert.equal(comandoLivre(P, "ls", "C:\\Users"), false);
});

test("escritaParcial lê o arquivo e o texto de um JSON incompleto", () => {
  assert.equal(escritaParcial('{"file_pa'), undefined);
  assert.deepEqual(escritaParcial('{"file_path":"C:\\\\a\\\\cena-2.tsx","content":"oi\\nx\\'), { arquivo: "C:\\a\\cena-2.tsx", texto: "oi\nx" });
});
