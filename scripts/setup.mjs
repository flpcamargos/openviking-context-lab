// Baixa as ferramentas do estudo nas versões fixas. Pode ser repetido: o que já está no lugar é pulado.
// Uso: node scripts/setup.mjs claude | openviking | codex
// O Claude Code, o JDK 25, o Git, o Ollama e o WSL com Ubuntu precisam já estar instalados.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { codexEnv, CODEX_HOME } from "./lib/codex.mjs";
import { CODEX, PINS, RUNS, TOOLS } from "./lib/config.mjs";
import { run } from "./lib/proc.mjs";

const DISTRO = process.env.OV_DISTRO ?? "Ubuntu";
// As rodadas usaram este commit, que se identifica como 1.3.1 mas é posterior à tag v1.3.1 e tem outro texto nas skills
const SKILLS_COMMIT = "49dd158d1076134a641b33efb035946536778336";
const PLUGIN = path.join(TOOLS, "openviking-plugin");

/** Copia uma pasta de um repositório git numa referência fixa. */
function fetchFolder(url, ref, folder, target) {
  if (existsSync(target)) return console.log(`já existe: ${target}`);
  const tmp = path.join(RUNS, "tmp", "setup");
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp, { recursive: true });
  run("git", ["init", "--quiet", tmp]);
  run("git", ["-C", tmp, "fetch", "--quiet", "--depth", "1", url, ref]);
  run("git", ["-C", tmp, "-c", "core.longpaths=true", "checkout", "--quiet", "FETCH_HEAD", "--", folder]);
  cpSync(path.join(tmp, folder), target, { recursive: true, filter: (source) => path.basename(source) !== ".git" });
  rmSync(tmp, { recursive: true, force: true });
  console.log(`pronto: ${target}`);
}

function claude() {
  fetchFolder(PINS.skills.url, SKILLS_COMMIT, ".", path.join(TOOLS, "skills"));
  fetchFolder(PINS.openvikingPlugin.url, PINS.openvikingPlugin.commit, PINS.openvikingPlugin.path, PLUGIN);
}

function openviking() {
  for (const model of Object.values(PINS.models)) run("ollama", ["pull", model], { stdio: "inherit" });
  run("wsl", ["-d", DISTRO, "--", "bash", "-s"], { stdio: ["pipe", "inherit", "inherit"], input: `set -e
export PATH=$HOME/.local/bin:$PATH
command -v uv >/dev/null || curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install --quiet "openviking==${PINS.openviking}"
` });
}

function codex() {
  claude();
  const prefix = path.join(TOOLS, "codex");
  const bin = path.join(prefix, "node_modules", "@openai", "codex", "bin", "codex.js");
  if (!existsSync(bin)) run("npm", ["install", "--prefix", `"${prefix}"`, `@openai/codex@${CODEX.version}`], { shell: true, stdio: "inherit" });
  mkdirSync(CODEX_HOME, { recursive: true });
  // Um marketplace local que aponta para o plugin já baixado: nada é atualizado sozinho
  const catalog = path.join(TOOLS, ".agents", "plugins");
  mkdirSync(catalog, { recursive: true });
  writeFileSync(path.join(catalog, "marketplace.json"), JSON.stringify({
    name: "openviking",
    plugins: [{
      name: "openviking-memory", source: { source: "local", path: "./openviking-plugin" },
      policy: { installation: "AVAILABLE", authentication: "ON_USE" }, category: "Productivity",
    }],
  }, null, 2) + "\n");
  const options = { env: codexEnv(), stdio: "inherit" };
  run(process.execPath, [bin, "plugin", "marketplace", "add", TOOLS], options);
  run(process.execPath, [bin, "plugin", "add", "openviking-memory@openviking"], options);
  console.log(`Falta o que só você pode fazer, com CODEX_HOME=${CODEX_HOME}: codex login, e aprovar os hooks do plugin em /hooks`);
}

const steps = { claude, openviking, codex };
const step = steps[process.argv[2]];
if (!step) {
  console.error("uso: node scripts/setup.mjs claude | openviking | codex");
  process.exit(1);
}
step();
