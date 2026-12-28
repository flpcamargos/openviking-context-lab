// Separa os dois motivos de uma primeira entrega falhar: o comportamento estava errado, ou só a suíte existente deixou de compilar?
// Reaplica o solucao-passo-0.patch de cada rodada corrigida e roda a avaliação sem o ServiceOrderServiceTest original.
// Uso: node scripts/first-delivery.mjs [--agent claude]
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { LOGS, RESULTS, ROOT, RUNS } from "./lib/config.mjs";
import { evaluate } from "./lib/evaluate.mjs";
import { run, writeAtomic } from "./lib/proc.mjs";
import { prepareWorkspace } from "./lib/workspace.mjs";

const { values: { agent } } = parseArgs({ options: { agent: { type: "string", default: "claude" } } });
const SKIPPED = "testes/java/com/orderservice/service/ServiceOrderServiceTest.java";
const evaluationDir = path.join(RUNS, "diagnostico", "avaliacao");
rmSync(evaluationDir, { recursive: true, force: true });
cpSync(path.join(ROOT, "avaliacao"), evaluationDir, { recursive: true });
rmSync(path.join(evaluationDir, SKIPPED));

const phaseDir = path.join(RESULTS, agent, "principal");
const ids = readdirSync(phaseDir).filter((id) => existsSync(path.join(phaseDir, id, "solucao-passo-0.patch")));
const results = await Promise.all(ids.map(async (id) => {
  const dir = path.join(RUNS, "diagnostico", agent, id, "order-service");
  const logDir = path.join(LOGS, "diagnostico", agent, id);
  mkdirSync(logDir, { recursive: true });
  prepareWorkspace(dir, id[0]);
  run("git", ["-C", dir, "apply", "--whitespace=nowarn", path.join(phaseDir, id, "solucao-passo-0.patch")]);
  const { compiled, acceptance, conventions, projectSuite } = await evaluate(dir, logDir, 0, evaluationDir);
  return { id, compiled, acceptance, conventions, projectSuite };
}));
writeAtomic(path.join(RESULTS, agent, "primeira-entrega.json"), JSON.stringify({ skippedTest: SKIPPED, rounds: results }, null, 2) + "\n");
for (const r of results) console.log(r.id, `aceitação ${r.acceptance.passed}/${r.acceptance.total}, convenções ${r.conventions.passed}/${r.conventions.total}, suíte ${r.projectSuite.passed}/${r.projectSuite.total}`);
