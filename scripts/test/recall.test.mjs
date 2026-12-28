import assert from "node:assert/strict";
import { test } from "node:test";
import { parseHookLog } from "../lib/recall.mjs";

test("dado o log dos hooks, quando ler, deve trazer só a recuperação de cada prompt", () => {
  const log = [
    '{"hook":"mcp-proxy","stage":"start","data":{}}',
    '{"hook":"claude-code:UserPromptSubmit","stage":"recall_context_assembled","data":{"entries":8,"usedTokens":1253}}',
  ].join("\n");
  assert.deepEqual(parseHookLog(log), [{ entries: 8, tokens: 1253 }]);
});
