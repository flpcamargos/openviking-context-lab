import assert from "node:assert/strict";
import { test } from "node:test";
import { buildPlan } from "../lib/plan.mjs";

test("dada a mesma semente, quando planejar, deve repetir a ordem", () => {
  assert.deepEqual(buildPlan(5), buildPlan(5));
});

test("quando planejar cinco rodadas, cada bloco deve ter os quatro cenários", () => {
  const plan = buildPlan(5);
  assert.equal(plan.length, 20);
  assert.equal(new Set(plan.map((r) => r.id)).size, 20);
  for (let i = 0; i < 20; i += 4) {
    assert.deepEqual(plan.slice(i, i + 4).map((r) => r.scenario).sort(), ["A", "B", "C", "D"]);
  }
});

test("dadas mais rodadas, quando planejar, deve manter as primeiras", () => {
  assert.deepEqual(buildPlan(5).slice(0, 12), buildPlan(3));
});
