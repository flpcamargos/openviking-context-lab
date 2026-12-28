import assert from "node:assert/strict";
import { test } from "node:test";
import { claudeArgs, parseTranscript, sumUsage } from "../lib/claude.mjs";

const lines = (...events) => events.map((e) => JSON.stringify(e)).join("\n");
const use = (id, command) => ({ type: "assistant", message: { content: [{ type: "tool_use", id, name: "Bash", input: { command } }] } });
const reply = (id, content, is_error = false) => ({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: id, content, is_error }] } });

test("quando ler o transcript, deve contar chamadas e testes que falharam", () => {
  const parsed = parseTranscript(lines(
    use("1", "./gradlew test"), reply("1", "BUILD FAILED in 3s"),
    use("2", "./gradlew test"), reply("2", "BUILD SUCCESSFUL"),
    use("3", "cat build.gradle"), reply("3", "não existe", true),
    { type: "result", subtype: "success", is_error: false, total_cost_usd: 0.5, num_turns: 4 },
  ));
  assert.equal(parsed.toolCalls, 3);
  assert.equal(parsed.failedTestRuns, 1);
  assert.equal(parsed.costUsd, 0.5);
  assert.equal(parsed.sawEvaluation, false);
  assert.equal(parsed.limitReached, false);
});

test("dado o limite do plano, quando ler o transcript, deve avisar para parar", () => {
  assert.equal(parseTranscript(lines({ type: "result", subtype: "success", is_error: true, result: "You've hit your session limit · resets 9pm" })).limitReached, true);
});

test("dado o login vencido, quando ler o transcript, deve parar sem confundir com o limite do plano", () => {
  for (const result of ["Failed to authenticate: this login reached its time limit and cannot be renewed.", "Not logged in · Please run /login"]) {
    const parsed = parseTranscript(lines({ type: "result", subtype: "success", is_error: true, result }));
    assert.equal(parsed.loginExpired, true);
    assert.equal(parsed.limitReached, false);
  }
});

test("dado o teto de gasto da rodada, quando ler o transcript, não deve confundir com o limite do plano", () => {
  assert.equal(parseTranscript(lines({ type: "result", subtype: "error_max_budget_usd", is_error: true, result: "budget limit" })).limitReached, false);
});

test("dado acesso à avaliação, quando ler o transcript, deve marcar a rodada", () => {
  assert.equal(parseTranscript(lines(use("1", "cat D:\\componentes\\openviking-context-lab\\avaliacao\\x"))).sawEvaluation, true);
});

test("dado um transcript sem resultado, quando ler, deve dizer que não terminou", () => {
  assert.equal(parseTranscript(lines(use("1", "ls"))).finished, false);
});

test("dada uma sessão retomada, quando ler o transcript, deve descontar o que já tinha sido contado", () => {
  const result = (cost, output) => lines({ type: "result", subtype: "success", total_cost_usd: cost, modelUsage: { m: { outputTokens: output } } });
  const first = parseTranscript(result(0.5, 100));
  const second = parseTranscript(result(0.75, 130), first.cumulative);
  assert.equal(second.costUsd, 0.25);
  assert.equal(second.usage.output, 30);
  const timedOut = parseTranscript("", second.cumulative);
  assert.equal(timedOut.costUsd, 0);
  assert.equal(timedOut.usage.total, 0);
});

test("quando somar o uso, deve juntar os modelos e separar o cache", () => {
  assert.deepEqual(sumUsage({
    a: { inputTokens: 1, cacheCreationInputTokens: 10, cacheReadInputTokens: 100, outputTokens: 1000 },
    b: { inputTokens: 2, outputTokens: 3 },
  }), { input: 3, cacheWrite: 10, cacheRead: 100, output: 1003, total: 1116 });
});

test("só o cenário C recebe o plugin e o MCP do OpenViking", () => {
  for (const scenario of ["A", "B", "C", "D"]) {
    const args = claudeArgs({ scenario, sessionId: "x" }).join(" ");
    assert.equal(args.includes("openviking-plugin"), scenario === "C");
    assert.equal(args.includes("mcp-proxy"), scenario === "C");
  }
});
