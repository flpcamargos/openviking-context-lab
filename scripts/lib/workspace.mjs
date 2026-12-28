// A pasta de cada rodada: um clone novo do order-service no commit fixo, com a spec e só o contexto do cenário.
import { appendFileSync, copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CODEX_DOC_BYTES, CONTEXT, PINS, ROOT, RUNS, STAGE } from "./config.mjs";
import { listFiles } from "./freeze.mjs";
import { run } from "./proc.mjs";

const MIRROR = path.join(RUNS, "cache", "order-service.git");

/** O AGENTS.md do cenário B: a pasta contexto/ inteira, num arquivo só. */
export function fullAgentsMd() {
  // Com vários projetos juntos, o agente precisa saber de qual arquivo vem cada trecho
  const origin = (file) => STAGE === "2" ? `<!-- arquivo: ${path.relative(CONTEXT, file).replaceAll("\\", "/")} -->\n\n` : "";
  const body = listFiles(CONTEXT).map((file) => origin(file) + readFileSync(file, "utf8").trim()).join("\n\n");
  const text = `${body}\n`;
  if (Buffer.byteLength(text) > CODEX_DOC_BYTES) throw new Error("o AGENTS.md completo passou do limite, e o Codex cortaria o arquivo");
  return text;
}

export function agentsMdFor(scenario) {
  if (scenario === "B") return fullAgentsMd();
  if (scenario === "D") return readFileSync(path.join(ROOT, "cenarios", "agents-enxuto.md"), "utf8");
  if (scenario === "E") return readFileSync(path.join(ROOT, "etapa-2", "agents-openviking.md"), "utf8");
  if (scenario === "F") return readFileSync(path.join(ROOT, "etapa-3", "agents-docs.md"), "utf8");
  return null;
}

export function prepareWorkspace(dir, scenario) {
  if (!existsSync(MIRROR)) {
    mkdirSync(path.dirname(MIRROR), { recursive: true });
    run("git", ["clone", "--quiet", "--mirror", PINS.orderService.url, MIRROR]);
  }
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 1000 });
  mkdirSync(path.dirname(dir), { recursive: true });
  run("git", ["clone", "--quiet", "--no-hardlinks", MIRROR, dir]);
  const git = (...args) => run("git", ["-C", dir, ...args]);
  git("checkout", "--quiet", "-B", "main", PINS.orderService.commit);
  // Sem remoto: o agente não tem para onde fazer push
  git("remote", "remove", "origin");
  mkdirSync(path.join(dir, "docs", "specs"), { recursive: true });
  copyFileSync(path.join(ROOT, "docs", "specs", "aprovacao-ordens.md"), path.join(dir, "docs", "specs", "aprovacao-ordens.md"));
  // F tem os mesmos arquivos que C e E buscam no servidor, com os mesmos nomes de pasta
  if (scenario === "F") cpSync(CONTEXT, path.join(dir, "docs", "projetos"), { recursive: true });
  const agentsMd = agentsMdFor(scenario);
  if (agentsMd) writeFileSync(path.join(dir, "AGENTS.md"), agentsMd);
  git("add", "-A");
  git("-c", "user.name=lab", "-c", "user.email=lab@example.invalid", "commit", "--quiet", "-m", "docs: spec da aprovação de ordens");
  git("config", "user.name", "lab");
  git("config", "user.email", "lab@example.invalid");
  git("tag", "baseline");
  appendFileSync(path.join(dir, ".git", "info", "exclude"), "\n.claude/\n");
}
