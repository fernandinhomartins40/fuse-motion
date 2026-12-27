import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ehAtalho, ligarAtalho } from "./config.js";

test("ligarAtalho cria a junction e refaz quando o instalador muda de pasta", () => {
  const base = mkdtempSync(join(tmpdir(), "fm-"));
  try {
    for (const p of ["a", "b"]) {
      mkdirSync(join(base, p));
      writeFileSync(join(base, p, `${p}.txt`), p);
    }
    const link = join(base, "node_modules");
    ligarAtalho(join(base, "a"), link);
    assert.ok(ehAtalho(link) && existsSync(join(link, "a.txt")));
    ligarAtalho(join(base, "a"), link); // de novo: nada muda
    ligarAtalho(join(base, "b"), link);
    assert.ok(existsSync(join(link, "b.txt")) && !existsSync(join(link, "a.txt")));
    assert.ok(existsSync(join(base, "a", "a.txt")), "a pasta antiga não pode ser apagada");
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

test("salvar o projeto não falha enquanto outro programa lê o arquivo", async () => {
  const { spawn } = await import("node:child_process");
  const fs = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { gravarJson, lerJson } = await import("./config.js");
  const pasta = fs.mkdtempSync(join(tmpdir(), "fm-gravar-"));
  const arquivo = join(pasta, "p.json");
  gravarJson(arquivo, { i: -1 });
  const leitor = spawn(process.execPath, ["-e", "const fs=require('fs');console.log('lendo');setInterval(()=>{try{fs.readFileSync(process.argv[1])}catch{}},25)", arquivo], { stdio: ["ignore", "pipe", "ignore"] });
  try {
    await new Promise((ok) => leitor.stdout.once("data", ok));
    for (let i = 0; i < 150; i++) gravarJson(arquivo, { i });
    assert.equal(lerJson<{ i: number }>(arquivo).i, 149);
    assert.deepEqual(fs.readdirSync(pasta), ["p.json"]); // nenhum temporário para trás
  } finally {
    leitor.kill();
  }
});
