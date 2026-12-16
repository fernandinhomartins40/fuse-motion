// Prova que release/win-unpacked funciona num PC sem nada instalado: abre, exige licença, sobe a prévia e renderiza.
import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const raiz = resolve(process.argv[2] ?? "release/win-unpacked");
const exe = join(raiz, "Fusemotion.exe");
const dados = mkdtempSync(join(tmpdir(), "fusemotion-"));
const porta = 4878;
const env = { ...process.env, MOTION_DADOS: dados, PORTA: String(porta) };
delete env.ELECTRON_RUN_AS_NODE;
const esperar = async (url) => {
  for (let i = 0; i < 60; i++) {
    const r = await fetch(url, { signal: AbortSignal.timeout(20_000) }).catch(() => undefined);
    if (r) return r;
    await new Promise((ok) => setTimeout(ok, 1000));
  }
  throw new Error(`Sem resposta de ${url}`);
};

// As IAs vêm no instalador: o login precisa funcionar num PC sem Claude Code nem Codex.
const ias = join(raiz, "resources", "app.asar.unpacked", "node_modules");
for (const ia of ["@anthropic-ai/claude-agent-sdk-win32-x64/claude.exe", "@openai/codex-win32-x64/vendor/x86_64-pc-windows-msvc/bin/codex.exe"])
  assert.match(execFileSync(join(ias, ia), ["--version"], { encoding: "utf8" }), /\d+\.\d+/, ia);
// O ditado no PC: o motor nativo da transcrição precisa carregar fora do asar.
const sherpa = spawnSync(exe, ["-e", `console.log(typeof require(${JSON.stringify(join(ias, "sherpa-onnx-node"))}).OfflineRecognizer)`], { env: { ...env, ELECTRON_RUN_AS_NODE: "1" }, encoding: "utf8" });
assert.match(sherpa.stdout, /function/, `transcrição não carregou: ${sherpa.stderr}`);

const app = spawn(exe, [], { env, stdio: "inherit" });
try {
  const licenca = await (await esperar(`http://127.0.0.1:${porta}/api/licenca`)).json();
  assert.equal(licenca.exigida, true, "o app instalado precisa exigir licença");
  assert.equal((await fetch(`http://127.0.0.1:${porta}/api/estado`)).status, licenca.ativa ? 200 : 401);
  assert.match(await (await fetch(`http://127.0.0.1:${porta}/`)).text(), /id="/, "a tela não veio");

  const projeto = join(dados, "oficina", "teste");
  cpSync(join(raiz, "resources", "molde"), projeto, { recursive: true });
  const previa = await esperar(`http://127.0.0.1:${porta + 1}/teste/previa.tsx`);
  assert.equal(previa.status, 200, "a prévia não compilou");

  // Como os agentes fazem: `node` pelo atalho que o app cria.
  execFileSync(`"${join(dados, "bin", "node.cmd")}"`, ["../node_modules/typescript/bin/tsc", "--noEmit", "-p", "."], { cwd: projeto, shell: true, stdio: "inherit" });

  const cli = join(dados, "oficina", "node_modules", "@remotion", "cli", "remotion-cli.js");
  const r = spawnSync(exe, [cli, "still", join(projeto, "src", "index.ts"), "Video", join(projeto, "quadro.png"), "--frame=60", `--public-dir=${join(projeto, "public")}`, "--gl=swangle"], {
    cwd: projeto, env: { ...env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "inherit", timeout: 300_000,
  });
  assert.equal(r.status, 0, "o render falhou");
  assert.ok(statSync(join(projeto, "quadro.png")).size > 20_000, "quadro vazio");
  console.log("App empacotado: licença, tela, prévia, TypeScript e render funcionando.");
} finally {
  if (app.pid) spawnSync("taskkill", ["/pid", String(app.pid), "/T", "/F"]);
}
