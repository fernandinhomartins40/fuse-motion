import assert from "node:assert/strict";
import test from "node:test";
import { filtrarCatalogo } from "./fontes.js";

test("catálogo do Google: só sem serifa, com alfabeto latino, pesos certos", () => {
  const f = (family: string, category: string, stroke: string | null, extra = {}) => ({ family, category, stroke, subsets: ["latin"], popularity: 1, fonts: { "400": {}, "700": {}, "400i": {} }, axes: [], ...extra });
  const r = filtrarCatalogo([
    f("Montserrat", "Sans Serif", "Sans Serif", { axes: [{ tag: "wght", min: 100, max: 900 }], popularity: 2 }),
    f("Bebas Neue", "Display", "Sans Serif", { popularity: 1 }),
    f("Playfair", "Serif", "Serif"),
    f("Abril", "Display", "Serif"),
    f("Caveat", "Handwriting", "Sans Serif"),
    f("Courier Prime", "Monospace", "Serif"),
    f("Space Mono", "Monospace", null, { popularity: 3 }),
    f("Noto Sans Thai", "Sans Serif", "Sans Serif", { isNoto: true }),
    f("Cirilica", "Sans Serif", "Sans Serif", { subsets: ["cyrillic"] }),
  ]);
  assert.deepEqual(r, [{ nome: "Bebas Neue", pesos: "400;700" }, { nome: "Montserrat", pesos: "100..900" }, { nome: "Space Mono", pesos: "400;700" }]);
});
