// Executa as rodadas do estudo. Pode ser interrompido e repetido: uma rodada pronta é pulada, e uma pela metade recomeça do zero.
// Uso: node scripts/run-study.mjs --phase piloto|principal [--agent claude|codex] [--rounds 5] [--only C-3] [--parallel 1] [--redo] [--dry-run]
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import * as claude from "./lib/claude.mjs";
import * as codex from "./lib/codex.mjs";
import { CLAUDE, CODEX, LOGS, MAX_CORRECTIONS, OV_URL, RESULTS, ROUNDS_DIR, STAGE, usesOpenViking } from "./lib/config.mjs";
import { correctionPrompt, evaluate } from "./lib/evaluate.mjs";
import { requireFrozen } from "./lib/freeze.mjs";
import { buildPlan } from "./lib/plan.mjs";
import { run, writeAtomic } from "./lib/proc.mjs";
import { readRecall } from "./lib/recall.mjs";
import { writeSummaryCsv } from "./lib/summary.mjs";
import { prepareWorkspace } from "./lib/workspace.mjs";

const { values: options } = parseArgs({ options: {
  phase: { type: "string" }, agent: { type: "string", default: "claude" }, rounds: { type: "string" }, only: { type: "string" },
  parallel: { type: "string", default: "1" }, redo: { type: "boolean" }, "dry-run": { type: "boolean" },
} });
const AGENTS = {
  claude: { params: CLAUDE, rounds: 5, version: claude.claudeVersion, prompt: claude.initialPrompt, run: claude.runClaude },
  // As três rodadas do plano original: a réplica só confere se a direção se mantém
  codex: { params: CODEX, rounds: 3, version: codex.codexVersion, prompt: codex.initialPrompt, run: codex.runCodex },
};
const agent = AGENTS[options.agent];
if (!agent || !["piloto", "principal"].includes(options.phase)) {
  console.error("uso: node scripts/run-study.mjs --phase piloto|principal [--agent claude|codex] [--rounds 5] [--only C-3] [--parallel 1] [--redo] [--dry-run]");
  process.exit(1);
}

class LimitReached extends Error {}

const frozen = requireFrozen();
const version = agent.version();
const phaseDir = path.join(RESULTS, options.agent, options.phase);
const rounds = Number(options.rounds ?? (options.phase === "piloto" ? 1 : agent.rounds));
const plan = buildPlan(rounds).filter((round) => !options.only || round.id === options.only);

const resultFile = (round) => path.join(phaseDir, round.id, "round.json");
const pending = plan.filter((round) => {
  if (!existsSync(resultFile(round))) return true;
  const done = JSON.parse(readFileSync(resultFile(round), "utf8"));
  if (options.redo) return true;
  if (done.fingerprint !== frozen.fingerprint || done.agentVersion !== version || done.model !== agent.params.model) {
    throw new Error(`${round.id} foi feita com outras entradas ou outra versão (${done.fingerprint}, ${done.agentVersion}). Use --redo para refazer`);
  }
  return false;
});

console.log(`etapa ${STAGE}, ${options.agent}, ${options.phase}: ${plan.length} rodadas, ${plan.length - pending.length} prontas, ${pending.length} a fazer: ${pending.map((r) => r.id).join(" ")}`);
if (options["dry-run"]) process.exit(0);
if (pending.some((r) => usesOpenViking(r.scenario)) && !(await fetch(`${OV_URL}/health`).then((r) => r.ok, () => false))) {
  throw new Error("o OpenViking não está no ar: rode node scripts/openviking.mjs load");
}

if (options.agent === "codex" && pending.length) {
  codex.installSkills();
  codex.checkIsolation();
}

/** Compara com um índice à parte, para não mexer no que o agente deixou preparado no git. */
function diffFromBaseline(dir) {
  const env = { ...process.env, GIT_INDEX_FILE: path.join(dir, ".git", "index-avaliacao") };
  run("git", ["-C", dir, "read-tree", "baseline"], { env });
  run("git", ["-C", dir, "add", "-A"], { env });
  return run("git", ["-C", dir, "diff", "--cached", "baseline"], { env }).stdout;
}

async function runRound(round) {
  const dir = path.join(ROUNDS_DIR, options.agent, options.phase, round.id, "order-service");
  const logDir = path.join(LOGS, options.agent, options.phase, round.id);
  rmSync(logDir, { recursive: true, force: true });
  mkdirSync(logDir, { recursive: true });
  prepareWorkspace(dir, round.scenario);

  // O Claude Code aceita um id escolhido; o Codex diz o dele na primeira sessão
  let sessionId = randomUUID();
  const startedAt = new Date().toISOString();
  const sessions = [], evaluations = [], patches = {};
  let prompt = agent.prompt();
  for (let step = 0; step <= MAX_CORRECTIONS; step++) {
    const session = await agent.run({ dir, logDir, scenario: round.scenario, sessionId, prompt, resume: step > 0, step, previous: sessions.at(-1) });
    if (session.loginExpired) throw new Error(`o login do agente venceu: ${session.message}\nEntre de novo e repita o mesmo comando.`);
    if (session.limitReached) throw new LimitReached(session.message);
    if (!session.finished && !session.timedOut) throw new Error(`o agente terminou sem resultado; ver ${logDir}`);
    sessionId = session.sessionId ?? sessionId;
    sessions.push(session);
    evaluations.push(await evaluate(dir, logDir, step));
    console.log(`  ${round.id} passo ${step}: ${session.subtype} ${session.costUsd === null ? "" : `US$ ${session.costUsd.toFixed(2)} `}aceitação ${evaluations.at(-1).acceptance.passed}/${evaluations.at(-1).acceptance.total}`);
    if (evaluations.at(-1).success || session.timedOut) break;
    // A entrega que falhou fica guardada: sem ela, não dá para saber depois se o erro era do comportamento
    patches[`solucao-passo-${step}.patch`] = diffFromBaseline(dir);
    prompt = correctionPrompt(evaluations.at(-1));
  }

  patches["solucao.patch"] = diffFromBaseline(dir);
  const usage = sessions.map((s) => s.usage);
  const sum = (key) => sessions.reduce((total, s) => total + s[key], 0);
  mkdirSync(path.dirname(resultFile(round)), { recursive: true });
  for (const [name, diff] of Object.entries(patches)) writeAtomic(path.join(phaseDir, round.id, name), diff);
  // Por último e de uma vez: a existência deste arquivo é o que marca a rodada como pronta
  writeAtomic(resultFile(round), JSON.stringify({
    ...round, agent: options.agent, phase: options.phase, fingerprint: frozen.fingerprint, agentVersion: version, model: agent.params.model, startedAt,
    success: evaluations.at(-1).success,
    firstTry: evaluations[0].success,
    corrections: evaluations.length - 1,
    costUsd: sessions[0].costUsd === null ? null : sum("costUsd"),
    tokens: usage.reduce((a, b) => Object.fromEntries(Object.keys(a).map((k) => [k, a[k] + b[k]]))),
    toolCalls: sum("toolCalls"),
    failedTestRuns: sum("failedTestRuns"),
    denials: sum("denials"),
    seconds: sum("seconds"),
    ...(usesOpenViking(round.scenario) && { openviking: readRecall(logDir, sessions) }),
    sawEvaluation: sessions.some((s) => s.sawEvaluation),
    evaluations: evaluations.map(({ failures, ...rest }) => ({ ...rest, failures: failures.map((f) => f.name) })),
    sessions,
  }, null, 2) + "\n");
}

const queue = [...pending];
let stop = null;
await Promise.all(Array.from({ length: Number(options.parallel) }, async () => {
  while (queue.length && !stop) {
    const round = queue.shift();
    console.log(`${round.id}: começou`);
    try {
      await runRound(round);
      console.log(`${round.id}: pronta`);
    } catch (error) {
      stop = error;
    }
  }
}));
writeSummaryCsv();
if (stop instanceof LimitReached) {
  console.error(`limite de uso do plano: ${stop.message}\nO mesmo comando continua daqui quando a cota voltar.`);
  process.exit(2);
}
if (stop) throw stop;
