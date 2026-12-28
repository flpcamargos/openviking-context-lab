// docs/results-summary.csv: uma linha por rodada, refeita inteira a partir dos round.json.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { RESULTS, SUMMARY } from "./config.mjs";
import { writeAtomic } from "./proc.mjs";

export function readRounds(root = RESULTS) {
  return ["claude", "codex"].flatMap((agent) => ["piloto", "principal"].flatMap((phase) => {
    const dir = path.join(root, agent, phase);
    if (!existsSync(dir)) return [];
    return readdirSync(dir).sort().map((id) => path.join(dir, id, "round.json")).filter(existsSync)
      .map((file) => JSON.parse(readFileSync(file, "utf8")));
  }));
}

const COLUMNS = {
  agent: (r) => r.agent, phase: (r) => r.phase, scenario: (r) => r.scenario, repetition: (r) => r.repetition,
  success: (r) => r.success, first_try: (r) => r.firstTry, corrections: (r) => r.corrections,
  acceptance: (r) => `${r.evaluations.at(-1).acceptance.passed}/${r.evaluations.at(-1).acceptance.total}`,
  conventions_passed: (r) => r.evaluations.at(-1).conventions.passed, conventions_total: (r) => r.evaluations.at(-1).conventions.total,
  cost_usd: (r) => r.costUsd?.toFixed(4) ?? "", tokens_total: (r) => r.tokens.total, tokens_input: (r) => r.tokens.input,
  tokens_cache_write: (r) => r.tokens.cacheWrite, tokens_cache_read: (r) => r.tokens.cacheRead, tokens_output: (r) => r.tokens.output,
  openviking_recall_tokens: (r) => r.openviking?.tokens ?? "", openviking_mcp_calls: (r) => r.openviking?.mcpCalls ?? "",
  tool_calls: (r) => r.toolCalls, failed_test_runs: (r) => r.failedTestRuns, denials: (r) => r.denials, seconds: (r) => r.seconds,
  saw_evaluation: (r) => r.sawEvaluation, model: (r) => r.model, agent_version: (r) => r.agentVersion, fingerprint: (r) => r.fingerprint,
};

export function toCsv(rounds) {
  return [Object.keys(COLUMNS).join(","), ...rounds.map((r) => Object.values(COLUMNS).map((get) => get(r)).join(","))].join("\n") + "\n";
}

export function writeSummaryCsv() {
  writeAtomic(SUMMARY, toCsv(readRounds()));
}
