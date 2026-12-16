import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { clipesQueFaltam, gerarClipe } from "./clipes.js";

test("clipes: lista só os pedidos válidos e baixa o vídeo pronto do Higgsfield", async () => {
  const pasta = mkdtempSync(join(tmpdir(), "fm-clipes-"));
  writeFileSync(join(pasta, "clipes.json"), JSON.stringify([{ arquivo: "cafe.mp4", descricao: "xícara girando", segundos: 40 }, { arquivo: "../fora.mp4", descricao: "x" }, { arquivo: "b.mp4", descricao: "" }]));
  const [c] = clipesQueFaltam(pasta);
  assert.deepEqual(c, { arquivo: "cafe.mp4", descricao: "xícara girando", segundos: 15 });
  const pedidos: { url: string; init?: RequestInit }[] = [];
  let vezes = 0;
  const falso = (async (url: string, init?: RequestInit) => {
    pedidos.push({ url, init });
    if (url.endsWith("/text-to-video")) return Response.json({ status: "queued", request_id: "r1" });
    if (url.endsWith("/requests/r1/status")) return Response.json(++vezes < 2 ? { status: "in_progress" } : { status: "completed", video: { url: "https://cdn.exemplo/v.mp4" } });
    return new Response("MP4");
  }) as typeof fetch;
  await gerarClipe(pasta, c, new AbortController().signal, falso, "id123:segredo456", 1);
  assert.equal(readFileSync(join(pasta, "public", "clipes", "cafe.mp4"), "utf8"), "MP4");
  const corpo = JSON.parse(String(pedidos[0].init?.body));
  assert.deepEqual(corpo, { prompt: "xícara girando", duration: 15, aspect_ratio: "9:16", sound: "off" });
  assert.equal((pedidos[0].init?.headers as Record<string, string>).Authorization, "Key id123:segredo456");
  assert.ok(!pedidos.some((p) => String(p.init?.body ?? "").includes("segredo"))); // a chave só vai no cabeçalho
  assert.deepEqual(clipesQueFaltam(pasta), []);
  await assert.rejects(gerarClipe(pasta, c, new AbortController().signal, falso, undefined, 1), /Falta a chave/);
  assert.ok(existsSync(join(pasta, "clipes.json")));
});
