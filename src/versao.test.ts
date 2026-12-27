import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.MOTION_DADOS = mkdtempSync(join(tmpdir(), "fm-versao-"));
const { maisNova, procurarVersao, versaoNova } = await import("./versao.js");

test("compara versões por número, não por texto", () => {
  assert.equal(maisNova("v0.10.0", "0.9.2"), true);
  assert.equal(maisNova("v0.8.4", "0.8.4"), false);
  assert.equal(maisNova("v0.8.9", "0.9.0"), false);
  assert.equal(maisNova("sons-v1", "0.8.4"), false);
});

test("avisa a versão nova e não falha sem internet", async () => {
  const para = (tag: string) => (async () => new Response(null, { status: 302, headers: { location: `https://github.com/x/y/releases/tag/${tag}` } })) as typeof fetch;
  await procurarVersao(para("v0.9.0"), "0.8.4", false);
  assert.equal(versaoNova(), undefined); // desenvolvimento não avisa
  await procurarVersao(para("v0.9.0"), "0.8.4", true);
  assert.equal(versaoNova()?.versao, "0.9.0");
  await procurarVersao((async () => { throw new Error("sem internet"); }) as typeof fetch, "0.8.4", true);
  assert.equal(versaoNova()?.versao, "0.9.0");
  await procurarVersao(para("v0.9.0"), "0.9.0", true);
  assert.equal(versaoNova(), undefined);
});
