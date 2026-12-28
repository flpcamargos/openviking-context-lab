// Prova que a avaliação mede o que diz: roda os testes escondidos na linha de base e nas duas soluções de controle.
// Uso: node scripts/validate-evaluation.mjs
import { cpSync, mkdirSync } from "node:fs";
import path from "node:path";
import { LOGS, ROOT, RUNS } from "./lib/config.mjs";
import { evaluate } from "./lib/evaluate.mjs";
import { prepareWorkspace } from "./lib/workspace.mjs";

const EXPECTED = {
  baseline: { success: false, acceptance: "0/18", conventions: "0/15" },
  referencia: { success: true, acceptance: "18/18", conventions: "15/15" },
  "em-camadas": { success: true, acceptance: "18/18", conventions: "0/15" },
};

const results = await Promise.all(Object.entries(EXPECTED).map(async ([name, expected], index) => {
  const dir = path.join(RUNS, "validacao", name, "order-service");
  const logDir = path.join(LOGS, "validacao", name);
  mkdirSync(logDir, { recursive: true });
  prepareWorkspace(dir, "A");
  if (name !== "baseline") cpSync(path.join(ROOT, "avaliacao", "solucoes", name), dir, { recursive: true });
  const summary = await evaluate(dir, logDir, index);
  const ratio = ({ passed, total }) => `${passed}/${total}`;
  const actual = { success: summary.success, acceptance: ratio(summary.acceptance), conventions: ratio(summary.conventions) };
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "ok   " : "FALHA"} ${name}: ${JSON.stringify(actual)}, regressão ${ratio(summary.regression)}, suíte ${ratio(summary.projectSuite)}`);
  return ok;
}));
process.exit(results.every(Boolean) ? 0 : 1);
