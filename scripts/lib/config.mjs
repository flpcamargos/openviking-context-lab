// Versões, caminhos e padrões do experimento. Tudo que muda o resultado entra na impressão digital (freeze.mjs).
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const TOOLS = path.join(ROOT, ".tools");

// ETAPA=2 troca o contexto pequeno pelo grande; ETAPA=3 põe o contexto grande numa pasta comum do repositório.
// Cada uma guarda tudo à parte: as anteriores continuam congeladas como estão
export const STAGE = process.env.ETAPA ?? "1";
if (!["1", "2", "3"].includes(STAGE)) throw new Error(`ETAPA deve ser 1, 2 ou 3, e veio ${STAGE}`);
const first = STAGE === "1";
const stageDir = (...parts) => path.join(...parts, ...(first ? [] : [`etapa-${STAGE}`]));
export const RESULTS = stageDir(ROOT, "docs", "results");
export const LOGS = stageDir(ROOT, "docs", "logs");
export const SUMMARY = path.join(ROOT, "docs", first ? "results-summary.csv" : `results-summary-etapa-${STAGE}.csv`);
export const FROZEN = path.join(stageDir(ROOT), "congelado.json");
export const CONTEXT = first ? path.join(ROOT, "contexto") : path.join(ROOT, "etapa-2", "contexto");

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

export const LABELS = {
  A: "sem contexto",
  B: "AGENTS.md completo",
  C: "OpenViking",
  D: "AGENTS.md enxuto",
  E: "OpenViking + instrução",
  F: "docs/ + instrução",
};
// A não muda com o tamanho do contexto, então a etapa 2 não o repete. A etapa 3 só roda F, e compara com a 2
const KEYS = { 1: ["A", "B", "C", "D"], 2: ["B", "C", "D", "E"], 3: ["F"] };
export const SCENARIOS = Object.fromEntries(KEYS[STAGE].map((key) => [key, LABELS[key]]));
export const usesOpenViking = (scenario) => ["C", "E"].includes(scenario);

// Com o contexto grande, só carregá-lo em B custa mais de US$ 1: o teto da etapa 1 cortaria as rodadas dele
export const CLAUDE = { model: "claude-sonnet-5-6", budgetUsd: first ? 2 : 6 };
// O Codex corta o AGENTS.md em 32 KiB sem avisar. Na etapa 2 o limite sobe, para o cenário B receber tudo
export const CODEX_DOC_BYTES = first ? 32 * 1024 : 1024 * 1024;
export const CODEX = { version: "0.180.0", model: "gpt-6-luna", effort: "medium" };
export const MAX_CORRECTIONS = 2;
export const ROUND_TIMEOUT_MS = 45 * 60_000;
export const SEED = 42;

export const OV_URL = "http://127.0.0.1:1933";
export const OV_RESOURCES = { 1: "viking://resources/order-service", 2: "viking://resources/projetos" };
export const OV_RESOURCE = OV_RESOURCES[STAGE];
