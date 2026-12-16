import assert from "node:assert/strict";
import { test } from "node:test";
import { masterizar } from "./render.js";

test("masterizar sobe o volume e nunca passa do teto", () => {
  const a = new Float64Array(48000).map((_, i) => 0.05 * Math.sin(i / 10));
  a[100] = 0.9; // pico
  masterizar(a);
  const rms = Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);
  assert.ok(Math.abs(20 * Math.log10(rms) + 16) < 1.5, `rms ${20 * Math.log10(rms)}`);
  assert.ok(Math.max(...a.map(Math.abs)) <= 0.89);
});
