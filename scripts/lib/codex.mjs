// Adaptador do Codex: uma execução sem interação e a leitura do que ela deixou.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { CODEX, CODEX_DOC_BYTES, ROOT, ROUND_TIMEOUT_MS, RUNS, SCENARIOS, TOOLS, usesOpenViking } from "./config.mjs";
import { baseEnv, openVikingEnv } from "./environment.mjs";
import { run, runAsync } from "./proc.mjs";

// Separada do Codex de quem roda: login, configuração, skills e plugin são só do estudo
export const CODEX_HOME = path.join(RUNS, "codex-home");
const ACCOUNT_FEATURES = ["apps", "remote_plugin", "plugin_sharing"];
const BIN = path.join(TOOLS, "codex", "node_modules", "@openai", "codex", "bin", "codex.js");

export function codexEnv() {
  // Um daemon criado dentro do sandbox de uma rodada não consegue escrever na pasta da outra
  const env = baseEnv({ gradleDaemon: false });
  const pathKey = Object.keys(env).find((key) => key.toUpperCase() === "PATH");
  // O sandbox do Windows não consegue abrir o pwsh da Microsoft Store; sem ele, o Codex usa o PowerShell do sistema
  const dirs = env[pathKey].split(path.delimiter).filter((dir) => !/WindowsApps/i.test(dir));
  return { ...env, [pathKey]: dirs.join(path.delimiter), CODEX_HOME };
}

export function codexVersion() {
  return run(process.execPath, [BIN, "--version"], { env: codexEnv() }).stdout.trim().split(" ").at(-1);
}

/** As mesmas skills do Claude Code, na pasta em que o Codex as procura. */
export function installSkills() {
  const target = path.join(CODEX_HOME, "skills");
  const { skills } = JSON.parse(readFileSync(path.join(TOOLS, "skills", ".claude-plugin", "plugin.json"), "utf8"));
  for (const skill of skills) {
    const dir = path.join(target, path.basename(skill));
    rmSync(dir, { recursive: true, force: true });
    cpSync(path.join(TOOLS, "skills", skill), dir, { recursive: true });
  }
}

/** Os plugins que o Codex sincronizou da conta do ChatGPT. Eles entram mesmo com remote_plugin desligado, então cada um é desligado pelo nome. */
function accountPlugins() {
  const cache = path.join(CODEX_HOME, "plugins", "cache");
  if (!existsSync(cache)) return [];
  return readdirSync(cache).filter((source) => source !== "openviking")
    .flatMap((source) => readdirSync(path.join(cache, source)).map((name) => `${name}@${source}`));
}

export function pluginsConfig(scenario, others = accountPlugins()) {
  const states = { "openviking-memory@openviking": usesOpenViking(scenario), ...Object.fromEntries(others.map((id) => [id, false])) };
  return `{${Object.entries(states).map(([id, enabled]) => `"${id}"={enabled=${enabled}}`).join(",")}}`;
}

export function codexArgs({ scenario, sessionId, resume }) {
  const roots = [path.join(homedir(), ".gradle"), path.join(RUNS, "tmp")];
  const config = {
    approval_policy: '"never"',
    project_doc_max_bytes: String(CODEX_DOC_BYTES),
    sandbox_mode: '"workspace-write"',
    "sandbox_workspace_write.network_access": "true",
    "sandbox_workspace_write.writable_roots": JSON.stringify(roots),
    ...(process.platform === "win32" && { "windows.sandbox": '"unelevated"' }),
    // Uma tabela inteira: com o caminho plugins."nome@origem".enabled, o Codex ignora a opção sem avisar
    plugins: pluginsConfig(scenario),
  };
  return [
    BIN, "exec", ...(resume ? ["resume"] : []), "--json", "-m", CODEX.model, "--effort", CODEX.effort,
    "--web-search", "disabled",
    // Sem os conectores e plugins da conta do ChatGPT: eles mudariam de uma pessoa para outra
    ...ACCOUNT_FEATURES.flatMap((feature) => ["--disable", feature]),
    ...Object.entries(config).flatMap(([key, value]) => ["-c", `${key}=${value}`]),
    ...(resume ? [sessionId] : []), "-",
  ];
}

/** Mostra, sem gastar cota, o que o modelo receberia: só C e E podem ver o OpenViking. */
export function checkIsolation() {
  for (const scenario of Object.keys(SCENARIOS)) {
    const args = codexArgs({ scenario });
    const overrides = args.flatMap((arg, i) => ["-c", "--disable"].includes(arg) ? [arg, args[i + 1]] : []);
    const { stdout } = run(process.execPath, [BIN, "debug", "prompt-input", ...overrides, "teste"], { env: codexEnv(), cwd: RUNS });
    if (stdout.includes("mcp__openviking") !== usesOpenViking(scenario)) throw new Error(`o cenário ${scenario} está com o plugin do OpenViking errado`);
  }
}

export function initialPrompt() {
  return "$implement " + readFileSync(path.join(ROOT, "cenarios", "prompt.md"), "utf8").trim();
}

export async function runCodex({ dir, logDir, scenario, sessionId, prompt, resume, step, previous }) {
  if (!existsSync(path.join(CODEX_HOME, "auth.json"))) throw new Error(`o Codex está sem login em ${CODEX_HOME}`);
  const stateDir = path.join(logDir, "openviking");
  mkdirSync(stateDir, { recursive: true });
  const env = { ...codexEnv(), ...(usesOpenViking(scenario) && openVikingEnv(stateDir)) };
  const start = Date.now();
  const result = await runAsync(process.execPath, codexArgs({ scenario, sessionId, resume }), { cwd: dir, env, input: prompt, timeoutMs: ROUND_TIMEOUT_MS });
  writeFileSync(path.join(logDir, `transcript-${step}.jsonl`), result.stdout);
  if (result.stderr) writeFileSync(path.join(logDir, `stderr-${step}.log`), result.stderr);
  return { ...parseEvents(result.stdout, previous?.cumulative), timedOut: result.timedOut, seconds: Math.round((Date.now() - start) / 1000) };
}

const TEST_RUN = /gradlew(\.bat)?\b.*\b(test|check|build)\b/;
const NOT_TOOLS = new Set(["agent_message", "reasoning", "todo_list", "error", "tool_call"]);

/** O uso de turn.completed é o acumulado da sessão, também depois de um resume: a sessão anterior é descontada. */
export function parseEvents(text, previous = {}) {
  const events = text.split("\n").filter((line) => line.startsWith("{")).map((line) => JSON.parse(line));
  const last = events.findLast((event) => event.type === "turn.completed" || event.type === "turn.failed");
  const items = events.filter((event) => event.type === "item.completed" && !NOT_TOOLS.has(event.item.type)).map((event) => event.item);
  const cumulative = { ...previous, ...last?.usage };
  const spent = (key) => (cumulative[key] ?? 0) - (previous[key] ?? 0);
  const message = String(last?.error?.message ?? events.findLast((event) => event.type === "error")?.message ?? "").slice(0, 300);
  const failed = last?.type === "turn.failed" || !last;
  return {
    sessionId: events.find((event) => event.type === "thread.started")?.thread_id,
    finished: last?.type === "turn.completed",
    subtype: last?.type ?? null,
    limitReached: failed && /usage limit|rate limit|quota|429/i.test(message),
    isError: failed,
    message,
    costUsd: null,
    cumulative,
    usage: {
      input: spent("input_tokens") - spent("cached_input_tokens") - spent("cache_write_input_tokens"),
      cacheWrite: spent("cache_write_input_tokens"),
      cacheRead: spent("cached_input_tokens"),
      output: spent("output_tokens"),
      total: spent("input_tokens") + spent("output_tokens"),
    },
    denials: items.filter((item) => item.type === "command_execution" && item.exit_code === null).length,
    toolCalls: items.length,
    tools: items.reduce((all, item) => {
      const name = item.type === "mcp_tool_call" ? `mcp__${item.server}__${item.tool}` : item.type;
      return { ...all, [name]: (all[name] ?? 0) + 1 };
    }, {}),
    failedTestRuns: items.filter((item) => TEST_RUN.test(item.command ?? "") && item.exit_code !== 0).length,
    sawEvaluation: items.some((item) => /openviking-context-lab[\\/]+(avaliacao|docs|scripts)/.test(JSON.stringify(item))),
  };
}
