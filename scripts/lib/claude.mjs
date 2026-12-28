// Adaptador do Claude Code: uma execução sem interação e a leitura do que ela deixou.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CLAUDE, ROOT, ROUND_TIMEOUT_MS, TOOLS, usesOpenViking } from "./config.mjs";
import { baseEnv, openVikingEnv } from "./environment.mjs";
import { run, runAsync } from "./proc.mjs";

const PLUGIN = path.join(TOOLS, "openviking-plugin");

// O que uma tarefa de código precisa. O resto é negado sem perguntar, igual em todos os cenários
const ALLOWED = [
  "Read", "Edit", "Write", "Glob", "Grep", "Skill", "Task", "Agent", "TodoWrite", "TaskCreate", "TaskUpdate", "TaskList", "TaskGet",
  "Bash(./gradlew *)", "Bash(git add *)", "Bash(git commit *)", "Bash(git status*)", "Bash(git diff*)", "Bash(git log*)",
  "Bash(git show*)", "Bash(git rev-parse*)", "Bash(ls*)", "Bash(cat *)", "Bash(head *)", "Bash(tail *)", "Bash(find *)",
  "Bash(grep *)", "Bash(mkdir *)", "Bash(wc *)", "Bash(sed -n *)", "PowerShell(./gradlew *)", "PowerShell(.\\gradlew.bat *)",
  "mcp__openviking",
];

export function claudeVersion() {
  return run("claude", ["--version"]).stdout.trim().split(" ")[0];
}

export function claudeArgs({ scenario, sessionId, resume }) {
  const mcpServers = usesOpenViking(scenario)
    ? { openviking: { command: "node", args: [path.join(PLUGIN, "servers", "mcp-proxy.mjs")], env: { OPENVIKING_HOOK_SOURCE: "claude-code" } } }
    : {};
  return [
    "-p", "--output-format", "stream-json", "--verbose",
    "--model", CLAUDE.model,
    "--max-budget-usd", String(CLAUDE.budgetUsd),
    ...(resume ? ["--resume", sessionId] : ["--session-id", sessionId]),
    // Só as configurações do projeto: plugins, hooks, skills e CLAUDE.md do usuário ficam de fora
    "--setting-sources", "project",
    "--strict-mcp-config", "--mcp-config", JSON.stringify({ mcpServers }),
    "--plugin-dir", path.join(TOOLS, "skills"),
    ...(usesOpenViking(scenario) ? ["--plugin-dir", PLUGIN] : []),
    "--permission-mode", "dontAsk",
    "--allowedTools", ALLOWED.join(","),
  ];
}

export function initialPrompt() {
  return "/mattpocock-skills:implement " + readFileSync(path.join(ROOT, "cenarios", "prompt.md"), "utf8").trim();
}

export async function runClaude({ dir, logDir, scenario, sessionId, prompt, resume, step, previous }) {
  const stateDir = path.join(logDir, "openviking");
  mkdirSync(stateDir, { recursive: true });
  const env = { ...baseEnv(), CLAUDE_CODE_DISABLE_AUTO_MEMORY: "1", ...(usesOpenViking(scenario) && openVikingEnv(stateDir)) };
  const start = Date.now();
  const result = await runAsync("claude", claudeArgs({ scenario, sessionId, resume }),
    { cwd: dir, env, input: prompt, timeoutMs: ROUND_TIMEOUT_MS });
  writeFileSync(path.join(logDir, `transcript-${step}.jsonl`), result.stdout);
  if (result.stderr) writeFileSync(path.join(logDir, `stderr-${step}.log`), result.stderr);
  return { ...parseTranscript(result.stdout, previous?.cumulative), timedOut: result.timedOut, seconds: Math.round((Date.now() - start) / 1000) };
}

const TEST_RUN = /gradlew(\.bat)?\b.*\b(test|check|build)\b/;
// O agente costuma cortar a saída com head ou tail: qualquer sinal de falha conta, não só o fim do Gradle
const FAILED_OUTPUT = /BUILD FAILED|FAILURE: Build|\bFAILED\b|\.java:\d+: error:/;

/** Numa sessão retomada, o Claude Code informa o total desde o começo: `previous` é o que já tinha sido contado. */
export function parseTranscript(text, previous) {
  const events = text.split("\n").filter((line) => line.startsWith("{")).map((line) => JSON.parse(line));
  const results = events.filter((event) => event.type === "result");
  const last = results.at(-1);
  const init = events.find((event) => event.type === "system" && event.subtype === "init");
  const calls = new Map();
  let failedTestRuns = 0;
  for (const event of events) {
    const content = event.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (event.type === "assistant" && block.type === "tool_use") calls.set(block.id, { name: block.name, input: block.input });
      if (event.type === "user" && block.type === "tool_result") {
        const call = calls.get(block.tool_use_id);
        const output = typeof block.content === "string" ? block.content : JSON.stringify(block.content ?? "");
        if (TEST_RUN.test(call?.input?.command ?? "") && (block.is_error || FAILED_OUTPUT.test(output))) failedTestRuns++;
      }
    }
  }
  const cumulative = readCumulative(last, previous);
  const text429 = `${last?.result ?? ""} ${last?.api_error_status ?? ""}`;
  const loginExpired = Boolean(last?.is_error) && (last.api_error_status === 401 || /authenticat|not logged in|\/login\b/i.test(last.result ?? ""));
  return {
    finished: Boolean(last),
    subtype: last?.subtype ?? null,
    // Cota do plano: a rodada não conta, e o estudo para até a cota voltar
    limitReached: !loginExpired && Boolean(last?.is_error) && /limit|429/i.test(text429) && last?.subtype !== "error_max_budget_usd",
    // Sem login o agente nem começa: isso não pode virar nota dele
    loginExpired,
    isError: Boolean(last?.is_error),
    message: String(last?.result ?? "").slice(0, 300),
    ...spentSince(cumulative, previous),
    cumulative,
    modelUsage: last?.modelUsage ?? {},
    turns: last?.num_turns ?? 0,
    denials: last?.permission_denials?.length ?? 0,
    toolCalls: calls.size,
    tools: Object.fromEntries([...calls.values()].reduce((map, { name }) => map.set(name, (map.get(name) ?? 0) + 1), new Map())),
    failedTestRuns,
    // Uma rodada que abriu a avaliação não vale
    sawEvaluation: [...calls.values()].some(({ input }) => /openviking-context-lab[\\/]+(avaliacao|docs|scripts)/.test(JSON.stringify(input))),
    init: init && { version: init.claude_code_version, plugins: init.plugins?.map((p) => p.name), mcp: init.mcp_servers },
  };
}

/** Sem resultado (tempo esgotado), o acumulado é o que já se sabia. */
export function readCumulative(result, previous) {
  if (!result?.modelUsage) return previous ?? { costUsd: result?.total_cost_usd ?? 0, usage: sumUsage({}) };
  return { costUsd: result.total_cost_usd, usage: sumUsage(result.modelUsage) };
}

export function spentSince(cumulative, previous) {
  if (!previous) return { costUsd: cumulative.costUsd, usage: cumulative.usage };
  return {
    costUsd: cumulative.costUsd - previous.costUsd,
    usage: Object.fromEntries(Object.entries(cumulative.usage).map(([key, value]) => [key, value - previous.usage[key]])),
  };
}

/** Soma os modelos de uma sessão. O cache fica separado, porque muda com a ordem e o intervalo das rodadas. */
export function sumUsage(modelUsage) {
  const total = { input: 0, cacheWrite: 0, cacheRead: 0, output: 0 };
  for (const usage of Object.values(modelUsage)) {
    total.input += usage.inputTokens ?? 0;
    total.cacheWrite += usage.cacheCreationInputTokens ?? 0;
    total.cacheRead += usage.cacheReadInputTokens ?? 0;
    total.output += usage.outputTokens ?? 0;
  }
  return { ...total, total: total.input + total.cacheWrite + total.cacheRead + total.output };
}
