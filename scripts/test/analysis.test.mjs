import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, describe, median, percent } from "../lib/analysis.mjs";
import { dotPlot, niceTicks } from "../lib/dotplot.mjs";

test("a mediana não deve depender da ordem nem da paridade", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
});

test("dadas faixas que se tocam, quando comparar, deve dizer que se sobrepõem", () => {
  assert.deepEqual(compare(describe([2, 3, 4]), describe([1, 2, 3])), { percent: 50, overlap: true });
  assert.equal(compare(describe([5, 6]), describe([1, 2])).overlap, false);
  assert.equal(percent(-12.4), "−12%");
});

test("o gráfico deve ter um ponto por rodada e cobrir o maior valor", () => {
  const svg = dotPlot({ title: "t", subtitle: "s", rows: [{ key: "A", label: "a" }], panels: [{ label: "p", digits: 0, values: { A: [5, 5, 7] } }] });
  assert.equal(svg.match(/<circle/g).length, 3);
  assert.ok(niceTicks(0.72).at(-1) >= 0.72);
  assert.ok(niceTicks(1708).at(-1) >= 1708);
});
