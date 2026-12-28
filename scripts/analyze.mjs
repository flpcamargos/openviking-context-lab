// Gera docs/results/<agente>/analise.md e comparativo.svg a partir dos round.json. Uso: node scripts/analyze.mjs [--phase principal]
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { byScenario, compare, describe, METRICS, number, percent } from "./lib/analysis.mjs";
import { LABELS, RESULTS, ROOT, SCENARIOS, STAGE } from "./lib/config.mjs";
import { dotPlot } from "./lib/dotplot.mjs";
import { writeAtomic } from "./lib/proc.mjs";
import { readRounds, writeSummaryCsv } from "./lib/summary.mjs";

const { values: { phase } } = parseArgs({ options: { phase: { type: "string", default: "principal" } } });
const NAMES = { claude: "Claude Code", codex: "Codex" };
const table = (head, rows) => [head, head.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");

writeSummaryCsv();
// A etapa 3 só tem o cenário F: os outros vêm da etapa 2, com o mesmo contexto, as mesmas versões e a mesma tarefa
const all = [...readRounds(), ...(STAGE === "3" ? readRounds(path.join(ROOT, "docs", "results", "etapa-2")) : [])];
for (const agent of ["claude", "codex"]) {
  const rounds = all.filter((r) => r.agent === agent && r.phase === phase);
  if (!rounds.some((r) => r.scenario in SCENARIOS)) continue;
  const groups = byScenario(rounds);
  const keys = Object.keys(groups);
  const metrics = Object.entries(METRICS).filter(([, m]) => rounds.every((r) => m.get(r) != null));
  const stats = Object.fromEntries(metrics.map(([id, m]) => [id, Object.fromEntries(keys.map((k) => [k, describe(groups[k].map(m.get))]))]));
  const count = (k, test) => `${groups[k].filter(test).length} de ${groups[k].length}`;
  const pairs = [["B", "A"], ["C", "A"], ["D", "A"], ["C", "B"], ["D", "B"], ["E", "B"], ["E", "C"], ["E", "D"], ["F", "B"], ["F", "C"], ["F", "D"], ["F", "E"]].filter((pair) => pair.every((k) => groups[k]));
  const firstFile = path.join(RESULTS, agent, "primeira-entrega.json");
  const first = phase === "principal" && existsSync(firstFile) ? JSON.parse(readFileSync(firstFile, "utf8")).rounds : [];
  const missed = Object.entries(rounds.flatMap((r) => r.evaluations.at(-1).failedConventions.map((c) => [c, r.scenario]))
    .reduce((all, [c, s]) => ({ ...all, [c]: { ...all[c], [s]: (all[c]?.[s] ?? 0) + 1 } }), {})).sort(([a], [b]) => a.localeCompare(b));

  const text = `<!-- Gerado por scripts/analyze.mjs: não edite à mão -->
# ${NAMES[agent]}: ${rounds.length} rodadas, ${rounds[0].model}, versão ${rounds[0].agentVersion}

## Resultado por cenário

Mediana, com o mínimo e o máximo entre parênteses.

${table(["", ...keys.map((k) => `${k}: ${LABELS[k]}`)], [
    ["Rodadas com sucesso", ...keys.map((k) => count(k, (r) => r.success))],
    ["Sucesso sem correção", ...keys.map((k) => count(k, (r) => r.firstTry))],
    ...metrics.map(([id, m]) => [m.label, ...keys.map((k) => {
      const s = stats[id][k];
      return `${number(s.median, m.digits)} (${number(s.min, m.digits)}–${number(s.max, m.digits)})`;
    })]),
  ])}

## Diferença entre cenários

Diferença entre as medianas. "Faixas separadas" quer dizer que toda rodada de um cenário ficou acima (ou abaixo) de todas as do outro; "faixas se tocam", que há rodadas dos dois na mesma região, e a diferença pode ser só variação entre repetições.

${table(["", ...pairs.map(([a, b]) => `${a} sobre ${b}`)], metrics.filter(([id]) => ["cost", "firstCost", "total", "firstTotal", "fresh", "output", "tools"].includes(id)).map(([id, m]) =>
    [m.label, ...pairs.map(([a, b]) => {
      const c = compare(stats[id][a], stats[id][b]);
      return `${percent(c.percent)}, faixas ${c.overlap ? "se tocam" : "separadas"}`;
    })]))}
${first.length ? `
## A primeira entrega das rodadas corrigidas

Avaliada de novo sem o \`ServiceOrderServiceTest\` original (scripts/first-delivery.mjs), para separar comportamento errado de suíte existente quebrada.

${table(["Rodada", "Aceitação", "Convenções", "Suíte do agente"], first.map((r) => [r.id, ...[r.acceptance, r.conventions, r.projectSuite].map((c) => `${c.passed}/${c.total}`)]))}
` : ""}
## Convenções não seguidas

${missed.length ? table(["Regra", ...keys], missed.map(([rule, by]) => [`\`${rule}\``, ...keys.map((k) => by[k] ? `${by[k]} de ${groups[k].length}` : "0")])) : "Nenhuma."}
${groups.C ? `
## O que o OpenViking entregou (${groups.E ? "cenários C e E" : "cenário C"})

${table(["Rodada", "Prompts", "Tokens injetados pelo hook", "Chamadas às ferramentas do OpenViking"], [...groups.C, ...(groups.E ?? [])].map((r) => [r.id, r.openviking?.prompts.length ?? "—", r.openviking?.tokens ?? "—", r.openviking?.mcpCalls ?? "—"]))}
` : ""}`;
  writeAtomic(path.join(RESULTS, agent, "analise.md"), text);
  const panel = (id) => ({ label: METRICS[id].label, digits: METRICS[id].digits, values: Object.fromEntries(keys.map((k) => [k, stats[id][k].values])) });
  writeAtomic(path.join(RESULTS, agent, "comparativo.svg"), dotPlot({
    title: `${NAMES[agent]}: o que cada contexto custou e entregou`,
    subtitle: `Um ponto por rodada, ${groups[keys[0]].length} por cenário. O traço e o número à direita são a mediana.`,
    rows: keys.map((key) => ({ key, label: LABELS[key] })),
    panels: [...(stats.cost ? [panel("cost")] : []), panel("total"), { ...panel("conventions"), ticks: [0, 5, 10, 15] }],
  }));
  console.log(`${agent}: ${rounds.length} rodadas em ${path.relative(process.cwd(), path.join(RESULTS, agent, "analise.md"))} e comparativo.svg`);
}
