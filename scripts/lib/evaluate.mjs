// A avaliação: a suíte do projeto e, sem copiar nada para o repositório avaliado, os testes escondidos.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./config.mjs";
import { baseEnv } from "./environment.mjs";
import { runAsync } from "./proc.mjs";

const HIDDEN = { AcceptanceTest: "acceptance", ConventionsTest: "conventions" };

const unescape = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&apos;|&#39;/g, "'")
  .replace(/&#10;/g, "\n").replace(/&#13;/g, "").replace(/&amp;/g, "&");

export function parseJunit(xml) {
  return [...xml.matchAll(/<testcase name="([^"]*)" classname="([^"]*)"[^>]*?(?:\/>|>([\s\S]*?)<\/testcase>)/g)].map(([, name, className, body = ""]) => {
    const failure = body.match(/<(?:failure|error) (?:message="([^"]*)")?/);
    return { name: unescape(name), className, passed: !failure, message: failure ? unescape(failure[1] ?? "").slice(0, 600) : undefined };
  });
}

function readSuite(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((file) => file.endsWith(".xml")).flatMap((file) => parseJunit(readFileSync(path.join(dir, file), "utf8")));
}

export function summarize(projectTests, hiddenTests, compiled) {
  const groups = { acceptance: [], conventions: [], regression: [] };
  for (const test of hiddenTests) groups[HIDDEN[test.className.split(".").at(-1)] ?? "regression"].push(test);
  const count = (tests) => ({ passed: tests.filter((t) => t.passed).length, total: tests.length });
  const all = (tests) => tests.length > 0 && tests.every((t) => t.passed);
  return {
    compiled,
    acceptance: count(groups.acceptance),
    conventions: count(groups.conventions),
    regression: count(groups.regression),
    projectSuite: count(projectTests),
    success: compiled && all(groups.acceptance) && all(groups.regression) && all(projectTests),
    failedConventions: groups.conventions.filter((t) => !t.passed).map((t) => t.name.replace(/\(\)$/, "")),
    // As falhas de convenção não voltam para o agente: elas são medida, não correção
    failures: [...projectTests, ...groups.acceptance, ...groups.regression].filter((t) => !t.passed),
  };
}

/** Sem nenhuma tarefa que falhou, o problema é do Gradle ou da máquina, e a rodada não pode contar contra o agente. */
export function isInfrastructureFailure(output) {
  return !/Execution failed for task|A problem occurred evaluating|Could not compile build file/.test(output);
}

export async function evaluate(dir, logDir, step, evaluationDir = path.join(ROOT, "avaliacao")) {
  for (const task of ["test", "avaliacao"]) rmSync(path.join(dir, "build", "test-results", task), { recursive: true, force: true });
  const gradlew = process.platform === "win32" ? "gradlew.bat" : "./gradlew";
  const init = path.join(evaluationDir, "avaliacao.init.gradle");
  const result = await runAsync(path.join(dir, gradlew), ["-I", init, "test", "avaliacao", "--continue", "--console=plain"],
    { cwd: dir, env: baseEnv(), timeoutMs: 10 * 60_000, shell: process.platform === "win32" });
  const output = result.stdout + result.stderr;
  writeFileSync(path.join(logDir, `avaliacao-${step}.log`), output);
  const results = path.join(dir, "build", "test-results");
  const hidden = readSuite(path.join(results, "avaliacao"));
  if (!hidden.length && isInfrastructureFailure(output)) throw new Error(`a avaliação não rodou, por um motivo que não é o código; ver ${logDir}`);
  const summary = summarize(readSuite(path.join(results, "test")), hidden, hidden.length > 0);
  if (!summary.compiled) summary.buildError = output.split("\n").filter((line) => /error:|erro:|went wrong|warning:/i.test(line)).slice(0, 30).join("\n");
  return summary;
}

/** A mensagem fixa da correção. Só muda a saída dos testes. */
export function correctionPrompt(summary) {
  const details = summary.compiled
    ? summary.failures.map((f) => `- ${f.className.split(".").at(-1)}.${f.name}\n  ${f.message.split("\n").slice(0, 6).join("\n  ")}`).join("\n")
    : `O projeto não compilou com os testes de aceitação:\n${summary.buildError}`;
  return `Os testes de aceitação da spec falharam. Corrija a implementação e termine com ./gradlew test passando.\n\n${details.slice(0, 6000)}`;
}
