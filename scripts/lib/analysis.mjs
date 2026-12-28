// Contas da análise: só descrição do que foi medido, sem teste estatístico (são poucas rodadas por cenário).
export const METRICS = {
  cost: { label: "Custo por rodada (US$)", get: (r) => r.costUsd, digits: 2 },
  firstCost: { label: "Custo até a primeira entrega (US$)", get: (r) => r.sessions[0].costUsd, digits: 2 },
  total: { label: "Tokens, com cache lido (mil)", get: (r) => r.tokens.total / 1000, digits: 0 },
  firstTotal: { label: "Tokens até a primeira entrega (mil)", get: (r) => r.sessions[0].usage.total / 1000, digits: 0 },
  fresh: { label: "Tokens sem o cache lido (mil)", get: (r) => (r.tokens.total - r.tokens.cacheRead) / 1000, digits: 1 },
  output: { label: "Tokens de saída (mil)", get: (r) => r.tokens.output / 1000, digits: 1 },
  tools: { label: "Chamadas de ferramenta", get: (r) => r.toolCalls, digits: 0 },
  failed: { label: "Execuções de teste que falharam", get: (r) => r.failedTestRuns, digits: 0 },
  conventions: { label: "Convenções seguidas (de 15)", get: (r) => r.evaluations.at(-1).conventions.passed, digits: 0 },
  seconds: { label: "Tempo da sessão (s)", get: (r) => r.seconds, digits: 0 },
};

export function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = sorted.length >> 1;
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

export function describe(values) {
  return { values, median: median(values), min: Math.min(...values), max: Math.max(...values) };
}

/** Compara dois cenários: a diferença das medianas em %, e se as faixas de mínimo a máximo se tocam. */
export function compare(a, base) {
  return { percent: (a.median / base.median - 1) * 100, overlap: a.min <= base.max && base.min <= a.max };
}

export function byScenario(rounds) {
  return Object.fromEntries(["A", "B", "C", "D", "E", "F"].map((s) => [s, rounds.filter((r) => r.scenario === s)]).filter(([, list]) => list.length));
}

export const number = (value, digits) => value.toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
export const percent = (value) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${number(Math.abs(value), 0)}%`;
