// Versões, caminhos e padrões do experimento. Tudo que muda o resultado entra na impressão digital (freeze.mjs).
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const TOOLS = path.join(ROOT, ".tools");

// ETAPA=2 troca o contexto pequeno pelo grande, e guarda tudo à parte: a etapa 1 continua congelada como está
export const STAGE = process.env.ETAPA ?? "1";
if (!["1", "2"].includes(STAGE)) throw new Error(`ETAPA deve ser 1 ou 2, e veio ${STAGE}`);
const second = STAGE === "2";
const stageDir = (...parts) => path.join(...parts, ...(second ? ["etapa-2"] : []));
export const RESULTS = stageDir(ROOT, "docs", "results");
export const LOGS = stageDir(ROOT, "docs", "logs");
export const SUMMARY = path.join(ROOT, "docs", second ? "results-summary-etapa-2.csv" : "results-summary.csv");
export const FROZEN = second ? path.join(ROOT, "etapa-2", "congelado.json") : path.join(ROOT, "congelado.json");
export const CONTEXT = second ? path.join(ROOT, "etapa-2", "contexto") : path.join(ROOT, "contexto");

// Fora do lab: o Claude Code e o Codex leem o AGENTS.md das pastas acima, e o deste lab contaminaria as rodadas
export const RUNS = process.env.RUNS_DIR ?? (process.platform === "win32" ? "D:/ov-runs" : path.join(process.env.HOME, "ov-runs"));
export const ROUNDS_DIR = stageDir(RUNS);

export const PINS = {
  orderService: { url: "https://github.com/fCamargosRibeiro/order-service.git", commit: "dc6da11" },
  openvikingPlugin: {
    url: "https://github.com/volcengine/OpenViking.git",
    commit: "a5b735a42162cab72f94c22707ffca692018f30f",
    path: "examples/agent-hook-plugin",
  },
  skills: { url: "https://github.com/mattpocock/skills.git", version: "1.3.1" },
  openviking: "0.6.0",
  models: { embedding: "qwen3-embedding:0.6b", vlm: "qwen3.5:9b" },
};

export const SCENARIOS = {
  // A não muda com o tamanho do contexto, então a etapa 2 não o repete
  ...(!second && { A: "sem contexto" }),
  B: "AGENTS.md completo",
  C: "OpenViking",
  D: "AGENTS.md enxuto",
  ...(second && { E: "OpenViking + instrução" }),
};
export const usesOpenViking = (scenario) => ["C", "E"].includes(scenario);

// Na etapa 2, só carregar o contexto em B custa mais de US$ 1: o teto da etapa 1 cortaria as rodadas dele
export const CLAUDE = { model: "claude-sonnet-5-6", budgetUsd: second ? 6 : 2 };
// O Codex corta o AGENTS.md em 32 KiB sem avisar. Na etapa 2 o limite sobe, para o cenário B receber tudo
export const CODEX_DOC_BYTES = second ? 1024 * 1024 : 32 * 1024;
export const CODEX = { version: "0.180.0", model: "gpt-6-luna", effort: "medium" };
export const MAX_CORRECTIONS = 2;
export const ROUND_TIMEOUT_MS = 45 * 60_000;
export const SEED = 42;

export const OV_URL = "http://127.0.0.1:1933";
export const OV_RESOURCES = { 1: "viking://resources/order-service", 2: "viking://resources/projetos" };
export const OV_RESOURCE = OV_RESOURCES[STAGE];
