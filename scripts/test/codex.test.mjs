import assert from "node:assert/strict";
import { test } from "node:test";
import { codexArgs, parseEvents, pluginsConfig } from "../lib/codex.mjs";

const lines = (...events) => events.map((event) => JSON.stringify(event)).join("\n");
const done = (input, cached, output) => ({ type: "turn.completed", usage: { input_tokens: input, cached_input_tokens: cached, cache_write_input_tokens: 0, output_tokens: output } });

test("dada uma sessão retomada, quando ler o uso, deve descontar o acumulado anterior", () => {
  const first = parseEvents(lines({ type: "thread.started", thread_id: "t" }, done(35087, 32406, 287)));
  const second = parseEvents(lines(done(47485, 44271, 292)), first.cumulative);
  assert.equal(first.sessionId, "t");
  assert.deepEqual(first.usage, { input: 2681, cacheWrite: 0, cacheRead: 32406, output: 287, total: 35374 });
  assert.deepEqual(second.usage, { input: 533, cacheWrite: 0, cacheRead: 11865, output: 5, total: 12403 });
});

test("dado o limite do plano, quando ler os eventos, deve parar sem contar a rodada", () => {
  const session = parseEvents(lines({ type: "turn.failed", error: { message: "You've hit your usage limit." } }));
  assert.equal(session.limitReached, true);
  assert.equal(session.finished, false);
});

test("dado um teste que falhou, quando ler os eventos, deve contar a chamada uma vez", () => {
  const item = { type: "command_execution", command: "powershell -Command .\\gradlew.bat test", exit_code: 1 };
  const session = parseEvents(lines({ type: "item.completed", item: { type: "tool_call" } }, { type: "item.completed", item }, done(1, 0, 1)));
  assert.equal(session.toolCalls, 1);
  assert.equal(session.failedTestRuns, 1);
});

test("só o cenário C liga o plugin do OpenViking", () => {
  const enabled = (scenario) => codexArgs({ scenario }).some((arg) => arg.startsWith("plugins={") && arg.includes('"openviking-memory@openviking"={enabled=true}'));
  assert.deepEqual(["A", "B", "C", "D"].map(enabled), [false, false, true, false]);
});

test("quando montar os argumentos, deve dizer ao Codex quanto do AGENTS.md ler", () => {
  assert.ok(codexArgs({ scenario: "B" }).some((arg) => /^project_doc_max_bytes=\d+$/.test(arg)));
});

test("dados plugins da conta, quando montar a configuração, deve desligar todos em qualquer cenário", () => {
  assert.equal(pluginsConfig("C", ["x@conta"]), '{"openviking-memory@openviking"={enabled=true},"x@conta"={enabled=false}}');
  assert.equal(pluginsConfig("A", ["x@conta"]), '{"openviking-memory@openviking"={enabled=false},"x@conta"={enabled=false}}');
});
