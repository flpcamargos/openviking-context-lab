import assert from "node:assert/strict";
import { test } from "node:test";
import { correctionPrompt, parseJunit, summarize, isInfrastructureFailure } from "../lib/evaluate.mjs";

const passed = (className, name = "ok()") => ({ className, name, passed: true });
const failed = (className, name = "ruim()") => ({ className, name, passed: false, message: "esperava 200" });

test("quando ler o XML, deve separar o que passou do que falhou", () => {
  const tests = parseJunit(`<testsuite><testcase name="a()" classname="p.X" time="0.1"/>
    <testcase name="b()" classname="p.X" time="0.2"><failure message="esperava &lt;200&gt;" type="E">stack</failure></testcase></testsuite>`);
  assert.deepEqual(tests.map((t) => t.passed), [true, false]);
  assert.equal(tests[1].message, "esperava <200>");
});

test("dada só falha de convenção, quando resumir, a rodada deve ser um sucesso", () => {
  const summary = summarize([passed("com.X")], [passed("evaluation.AcceptanceTest"), failed("evaluation.ConventionsTest", "c01()"), passed("com.Y")], true);
  assert.equal(summary.success, true);
  assert.deepEqual(summary.failedConventions, ["c01"]);
  assert.equal(correctionPrompt({ ...summary, failures: [] }).includes("c01"), false);
});

test("dada uma regressão, quando resumir, a rodada não deve ser um sucesso", () => {
  assert.equal(summarize([passed("com.X")], [passed("evaluation.AcceptanceTest"), failed("com.Y")], true).success, false);
});

test("dado código que não compila, quando resumir, a rodada não deve ser um sucesso", () => {
  assert.equal(summarize([], [], false).success, false);
});

test("dado um Gradle que nem começou, quando avaliar, a falha não deve ser do agente", () => {
  assert.equal(isInfrastructureFailure("* What went wrong:\nGradle could not start your build.\n(Acesso negado)"), true);
  assert.equal(isInfrastructureFailure("* What went wrong:\nExecution failed for task ':compileJava'."), false);
});
