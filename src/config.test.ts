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
