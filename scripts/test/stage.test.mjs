import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { ROOT } from "../lib/config.mjs";

function inStage(stage, code) {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: ROOT, encoding: "utf8", env: { ...process.env, ETAPA: stage } });
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
}

const CODE = `
import { CLAUDE, RESULTS, SCENARIOS } from "./scripts/lib/config.mjs";
import { claudeArgs } from "./scripts/lib/claude.mjs";
import { currentInputs, fingerprint, readFrozen } from "./scripts/lib/freeze.mjs";
import { agentsMdFor } from "./scripts/lib/workspace.mjs";
const scenarios = Object.keys(SCENARIOS);
console.log(JSON.stringify({ scenarios, results: RESULTS.replaceAll("\\\\", "/"), budget: CLAUDE.budgetUsd,
  frozen: readFrozen()?.fingerprint, now: fingerprint(currentInputs()),
  agentsMd: Object.fromEntries(scenarios.map((s) => [s, Buffer.byteLength(agentsMdFor(s) ?? "")])),
  openViking: scenarios.filter((s) => claudeArgs({ scenario: s, sessionId: "x" }).join(" ").includes("openviking-plugin")) }));`;

test("a etapa 1 deve continuar com a impressão digital das rodadas já feitas", () => {
  const stage = inStage("1", CODE);
  assert.equal(stage.now, stage.frozen);
  assert.deepEqual(stage.scenarios, ["A", "B", "C", "D"]);
  assert.deepEqual(stage.openViking, ["C"]);
  assert.equal(stage.budget, 2);
});

test("a etapa 3 deve entregar o contexto da etapa 2 numa pasta comum, sem OpenViking", () => {
  const stage = inStage("3", CODE);
  assert.deepEqual(stage.scenarios, ["F"]);
  assert.deepEqual(stage.openViking, []);
  assert.ok(stage.results.endsWith("docs/results/etapa-3"));
  assert.ok(stage.agentsMd.F > 0 && stage.agentsMd.F < 500);
  const files = inStage("3", `
    import { CONTEXT } from "./scripts/lib/config.mjs";
    import { mkdtempSync, rmSync } from "node:fs";
    import { tmpdir } from "node:os";
    import path from "node:path";
    import { hashFiles } from "./scripts/lib/freeze.mjs";
    import { prepareWorkspace } from "./scripts/lib/workspace.mjs";
    const base = mkdtempSync(path.join(tmpdir(), "etapa-3-"));
    const dir = path.join(base, "order-service");
    prepareWorkspace(dir, "F");
    console.log(JSON.stringify({ copied: hashFiles(path.join(dir, "docs", "projetos"), ["."]), source: hashFiles(CONTEXT, ["."]) }));
    rmSync(base, { recursive: true, force: true });`);
  assert.equal(files.copied, files.source);
});

test("a etapa 2 deve usar o contexto grande e gravar à parte", () => {
  const stage = inStage("2", CODE);
  assert.equal(stage.now, stage.frozen);
  assert.deepEqual(stage.scenarios, ["B", "C", "D", "E"]);
  assert.deepEqual(stage.openViking, ["C", "E"]);
  assert.ok(stage.results.endsWith("docs/results/etapa-2"));
  assert.ok(stage.agentsMd.B > 10 * 13_814);
  assert.equal(stage.agentsMd.C, 0);
  assert.ok(stage.agentsMd.E > 0 && stage.agentsMd.E < 500);
});
