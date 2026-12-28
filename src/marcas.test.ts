import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

process.env.MOTION_DADOS = mkdtempSync(join(tmpdir(), "fm-marcas-"));
const { criarProjeto, lerProjeto, pastaProjeto } = await import("./config.js");
const { aplicarMarca, criarMarca, gravarMarca, lerMarca, listarMarcas, marcaComNome, salvarMarcaDoProjeto } = await import("./marcas.js");

test("marca do cliente: salva de um vídeo e aplica em outro, com logo e telas", async () => {
  const base = { estilo: "x", roteiro: { falas: ["a"], pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma" as const, vozId: "" }, equipe: { autor: "" } };
  const cores = { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" };
  const a = criarProjeto("Vídeo A", { ...base, marca: { nome: "Padaria Sol", site: "sol.com", cores, regras: "", fontes: { titulos: "Anton", textos: "Inter" } } });
  mkdirSync(join(pastaProjeto(a.id), "public", "marca"), { recursive: true });
  writeFileSync(join(pastaProjeto(a.id), "public", "marca", "logo.png"), "png");
  const id = salvarMarcaDoProjeto(a);
  assert.equal(lerProjeto(a.id)?.marcaId, id);
  assert.deepEqual(listarMarcas([lerProjeto(a.id)!]).map((m) => [m.nome, m.logo, m.videos]), [["Padaria Sol", "logo.png", 1]]);

  const b = criarProjeto("Vídeo B", { ...base, marca: { nome: "Outra", site: "", cores: { ...cores, principal: "#999999" }, regras: "", fontes: { titulos: "Anton", textos: "Inter" } } });
  assert.equal(await aplicarMarca(b, id), true);
  const lido = lerProjeto(b.id)!;
  assert.equal(lido.marca.nome, "Padaria Sol");
  assert.equal(lido.marca.cores.principal, "#111111");
  assert.ok(existsSync(join(pastaProjeto(b.id), "public", "marca", "logo.png")));
  assert.deepEqual(readdirSync(join(pastaProjeto(b.id), "public", "telas")), []); // as telas do molde saem: valem as da marca
  assert.equal(await aplicarMarca(b, "../fora"), false);
});

test("cada cliente tem a sua marca: outra marca não mexe na primeira, e mudar o cadastro não mexe nos vídeos", async () => {
  const cores = { principal: "#111111", clara: "#222222", escura: "#333333", fundo: "#444444" };
  const marca = { nome: "Café Lua", site: "", cores, regras: "", fontes: { titulos: "Anton", textos: "Inter" }, sobre: "Cafeteria", tipos: { "a.png": "produto" as const } };
  const id = criarMarca(marca); // sem vídeo nenhum
  assert.equal(marcaComNome("cafe lua"), id);
  assert.equal(marcaComNome("Café Lua", id), undefined);

  const v = criarProjeto("Vídeo C", { estilo: "x", marca, roteiro: { falas: [], pronuncia: {}, pedido: "" }, voz: { provedor: "nenhuma", vozId: "" }, equipe: { autor: "" } });
  await aplicarMarca(v, id);
  assert.equal(v.marca.sobre, "Cafeteria");
  assert.deepEqual(v.marca.tipos, { "a.png": "produto" });

  v.marca = { ...v.marca, nome: "Outro Cliente" };
  const outra = salvarMarcaDoProjeto(v, true);
  assert.notEqual(outra, id);
  assert.equal(lerMarca(id)?.nome, "Café Lua");
  assert.equal(lerProjeto(v.id)?.marcaId, outra);

  gravarMarca(outra, { ...v.marca, site: "novo.com" });
  assert.equal(lerProjeto(v.id)?.marca.site, "");
});
