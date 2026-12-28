// Servidor do OpenViking no WSL, com os modelos no Ollama do Windows. Todos os comandos podem ser repetidos.
// Uso: node scripts/openviking.mjs up | load | status | down
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CONTEXT, LOGS, OV_RESOURCE, OV_RESOURCES, OV_URL, PINS, RESULTS, ROOT, RUNS } from "./lib/config.mjs";
import { hashFiles } from "./lib/freeze.mjs";
import { killTree, run, writeAtomic } from "./lib/proc.mjs";

const DISTRO = process.env.OV_DISTRO ?? "Ubuntu";
const OLLAMA_PORT = 11435;
const PIDS = path.join(RUNS, "openviking-pids.json");
const REPORT = path.join(RESULTS, "ingestao-openviking.json");
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function wsl(script, options) {
  return run("wsl", ["-d", DISTRO, "--", "bash", "-s"], { input: `export PATH=$HOME/.local/bin:$PATH OPENVIKING_CLI_CONFIG_FILE=$HOME/ov-lab/ovcli.conf\n${script}\n`, ...options });
}

async function responds(url) {
  try {
    return (await fetch(url, { signal: AbortSignal.timeout(2000) })).ok;
  } catch {
    return false;
  }
}

async function waitFor(url, seconds, what) {
  for (let i = 0; i < seconds * 2; i++) {
    if (await responds(url)) return;
    await sleep(500);
  }
  throw new Error(`${what} não respondeu em ${seconds} s; ver ${LOGS}`);
}

function background(command, args, log, options = {}) {
  mkdirSync(LOGS, { recursive: true });
  const out = openSync(path.join(LOGS, log), "a");
  const child = spawn(command, args, { detached: true, windowsHide: true, stdio: ["ignore", out, out], ...options });
  child.unref();
  return child.pid;
}

async function up() {
  if (await responds(`${OV_URL}/health`)) return console.log(`OpenViking já está no ar em ${OV_URL}`);
  mkdirSync(RUNS, { recursive: true });
  const pids = {};
  // O WSL não enxerga o loopback do Windows. Uma instância própria do Ollama atende só na interface do WSL, fora da rede local
  const gateway = wsl("ip route | awk '/default/{print $3; exit}'").stdout.trim();
  const ollama = `${gateway}:${OLLAMA_PORT}`;
  if (!(await responds(`http://${ollama}/api/version`))) {
    pids.ollama = background("ollama", ["serve"], "ollama.log", { env: { ...process.env, OLLAMA_HOST: ollama, OLLAMA_KEEP_ALIVE: "30m" } });
    await waitFor(`http://${ollama}/api/version`, 30, "o Ollama");
  }
  const template = readFileSync(path.join(ROOT, "openviking", "ov.conf.template"), "utf8").replaceAll("@OLLAMA@", ollama);
  wsl(`mkdir -p ~/ov-lab/data && sed "s#@DATA@#$HOME/ov-lab/data#" > ~/ov-lab/ov.conf <<'CONF'\n${template}\nCONF`);
  pids.server = background("wsl", ["-d", DISTRO, "--", "bash", "-lc",
    "exec ~/.local/bin/openviking-server --config ~/ov-lab/ov.conf"], "openviking-server.log");
  writeAtomic(PIDS, JSON.stringify(pids));
  await waitFor(`${OV_URL}/health`, 60, "o OpenViking");
  // O CLI se recusa a rodar sem um idioma e sem o endereço do servidor
  wsl(`echo '{"url": "${OV_URL}"}' > ~/ov-lab/ovcli.conf; ov language en >/dev/null`);
  // O primeiro uso carrega os modelos na GPU e pode estourar o tempo de uma busca
  await fetch(`http://${ollama}/api/embed`, { method: "POST", body: JSON.stringify({ model: PINS.models.embedding, input: "ok" }) });
  console.log(`OpenViking no ar em ${OV_URL}, com o Ollama em ${ollama}`);
}

async function load() {
  // Sem esta trava, a limpeza abaixo apagaria o contexto das outras etapas
  if (!OV_RESOURCE) throw new Error("a etapa 3 não usa o OpenViking");
  await up();
  const contentHash = hashFiles(ROOT, [path.relative(ROOT, CONTEXT)]);
  const loaded = existsSync(REPORT) && JSON.parse(readFileSync(REPORT, "utf8"));
  // A busca olha tudo que está no servidor: o contexto da outra etapa não pode ficar junto
  for (const other of Object.values(OV_RESOURCES).filter((uri) => uri !== OV_RESOURCE)) wsl(`ov ls ${other} >/dev/null 2>&1 && ov rm -r ${other}`, { allowFailure: true });
  const present = wsl(`ov ls ${OV_RESOURCE} >/dev/null 2>&1 && echo sim`, { allowFailure: true }).stdout.includes("sim");
  // Sem os tokens medidos, a ingestão é refeita: ela é um dos números do estudo
  if (present && loaded?.contentHash === contentHash && Object.keys(loaded.tokens).length) return console.log("contexto já carregado");
  if (present) wsl(`ov rm -r ${OV_RESOURCE}`);
  const before = await modelTokens();
  const start = Date.now();
  const source = wsl(`wslpath '${CONTEXT.replaceAll("\\", "/")}'`).stdout.trim();
  // Uma cópia com nome neutro: o caminho de origem não aparece no que o agente recebe
  const copy = `~/ov-lab/${OV_RESOURCE.split("/").at(-1)}`;
  wsl(`rm -rf ${copy} && cp -r '${source}' ${copy} && ov add-resource ${copy} --to ${OV_RESOURCE} --wait`, { timeout: 60 * 60_000 });
  const tree = wsl(`ov ls -r -a ${OV_RESOURCE} 2>/dev/null || ov tree ${OV_RESOURCE} -L 3`).stdout;
  const after = await modelTokens();
  mkdirSync(path.dirname(REPORT), { recursive: true });
  writeAtomic(REPORT, JSON.stringify({
    contentHash,
    seconds: Math.round((Date.now() - start) / 1000),
    tokens: Object.fromEntries(Object.keys(after).map((key) => [key, after[key] - (before[key] ?? 0)])),
    models: PINS.models,
    openviking: PINS.openviking,
  }, null, 2) + "\n");
  console.log(tree);
}

/** Tokens de modelo que o servidor já gastou, por modelo e tipo (embedding e VLM). */
async function modelTokens() {
  const text = await (await fetch(`${OV_URL}/metrics`)).text();
  return Object.fromEntries(text.split("\n").filter((line) => line.startsWith("openviking_model_tokens_total{"))
    .map((line) => [`${line.match(/model_name="([^"]*)"/)[1]} ${line.match(/token_type="([^"]*)"/)[1]}`, Number(line.slice(line.lastIndexOf(" ") + 1))]));
}

function down() {
  if (!existsSync(PIDS)) return console.log("nada que este script tenha ligado");
  const pids = JSON.parse(readFileSync(PIDS, "utf8"));
  wsl("pkill -f 'openviking-server --config .*/ov-lab/ov.conf' || true");
  if (pids.ollama) killTree(pids.ollama);
  rmSync(PIDS);
  console.log("OpenViking desligado");
}

const commands = { up, load, down, status: async () => console.log((await responds(`${OV_URL}/health`)) ? "no ar" : "desligado") };
const command = commands[process.argv[2]];
if (!command) {
  console.error("uso: node scripts/openviking.mjs up | load | status | down");
  process.exit(1);
}
await command();
