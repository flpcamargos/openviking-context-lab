// O que o OpenViking entregou ao agente numa rodada: o que o hook injetou em cada prompt e o que o agente foi buscar.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export function parseHookLog(text) {
  return text.split("\n").filter((line) => line.includes('"recall_context_assembled"')).map((line) => JSON.parse(line).data)
    .map(({ entries, usedTokens }) => ({ entries, tokens: usedTokens }));
}

export function readRecall(logDir, sessions) {
  const file = path.join(logDir, "openviking", "hooks.log");
  const prompts = existsSync(file) ? parseHookLog(readFileSync(file, "utf8")) : [];
  const mcpCalls = sessions.flatMap((s) => Object.entries(s.tools ?? {})).filter(([name]) => name.includes("openviking")).reduce((sum, [, n]) => sum + n, 0);
  return { prompts, tokens: prompts.reduce((sum, p) => sum + p.tokens, 0), mcpCalls };
}
