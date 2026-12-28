import assert from "node:assert/strict";
import { test } from "node:test";
import { hashFiles } from "../lib/freeze.mjs";
import { ROOT } from "../lib/config.mjs";
import { agentsMdFor } from "../lib/workspace.mjs";

test("A e C ficam sem AGENTS.md, B leva o contexto inteiro e D o enxuto", () => {
  assert.equal(agentsMdFor("A"), null);
  assert.equal(agentsMdFor("C"), null);
  for (const heading of ["# Arquitetura", "# Convenções de código", "# Glossário", "# Padrão de erro", "# Métricas", "# Testes", "# ADR 0005"]) {
    assert.ok(agentsMdFor("B").includes(heading), heading);
  }
  assert.ok(agentsMdFor("D").length < agentsMdFor("B").length / 4);
});

test("quando repetir o hash, deve dar o mesmo valor", () => {
  assert.equal(hashFiles(ROOT, ["contexto"]), hashFiles(ROOT, ["contexto"]));
});
