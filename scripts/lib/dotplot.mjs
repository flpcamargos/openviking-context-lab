// Gráfico de pontos em SVG: um painel por medida, uma linha por cenário, um ponto por rodada e um traço na mediana.
import { median, number } from "./analysis.mjs";

const INK = "#191919", MUTED = "#666666", GRID = "#e7e7e7", AXIS = "#c2c2c2", DOT = "#257de0";
const WIDTH = 860, LEFT = 170, RIGHT = 70, ROW = 34, HEAD = 40, FOOT = 34;

export function niceTicks(max) {
  const step = [1, 2, 2.5, 5, 10].map((m) => m * 10 ** Math.floor(Math.log10(max / 4))).find((s) => max / s <= 5);
  return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => i * step);
}

export function dotPlot({ title, subtitle, rows, panels }) {
  const panelHeight = HEAD + rows.length * ROW + FOOT;
  const height = 76 + panels.length * panelHeight;
  const parts = [`<rect width="${WIDTH}" height="${height}" fill="#ffffff"/>`,
    `<text x="24" y="34" font-size="18" font-weight="600" fill="${INK}">${title}</text>`,
    `<text x="24" y="56" font-size="13" fill="${MUTED}">${subtitle}</text>`];
  panels.forEach((panel, p) => {
    const top = 76 + p * panelHeight;
    const ticks = panel.ticks ?? niceTicks(Math.max(...Object.values(panel.values).flat()));
    const x = (value) => LEFT + (value / ticks.at(-1)) * (WIDTH - LEFT - RIGHT);
    const bottom = top + HEAD + rows.length * ROW;
    parts.push(`<text x="24" y="${top + 22}" font-size="14" font-weight="600" fill="${INK}">${panel.label}</text>`);
    for (const tick of ticks) {
      parts.push(`<line x1="${x(tick)}" x2="${x(tick)}" y1="${top + HEAD - 6}" y2="${bottom}" stroke="${tick ? GRID : AXIS}"/>`,
        `<text x="${x(tick)}" y="${bottom + 16}" font-size="12" fill="${MUTED}" text-anchor="middle">${number(tick, Number.isInteger(tick) ? 0 : panel.digits)}</text>`);
    }
    rows.forEach(({ key, label }, i) => {
      const y = top + HEAD + i * ROW + ROW / 2 - 3;
      const values = panel.values[key];
      if (!values) return;
      parts.push(`<text x="${LEFT - 12}" y="${y + 4}" font-size="13" fill="${INK}" text-anchor="end">${label}</text>`);
      const seen = new Map();
      for (const value of [...values].sort((a, b) => a - b)) {
        // Rodadas com o mesmo valor ficam empilhadas, para nenhuma sumir atrás da outra
        const place = Math.round(x(value) / 5), n = seen.get(place) ?? 0;
        seen.set(place, n + 1);
        parts.push(`<circle cx="${x(value).toFixed(1)}" cy="${(y + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 5).toFixed(1)}" r="4.5" fill="${DOT}" fill-opacity="0.85" stroke="#ffffff" stroke-width="1.5"/>`);
      }
      const m = median(values);
      parts.push(`<line x1="${x(m).toFixed(1)}" x2="${x(m).toFixed(1)}" y1="${y - 14}" y2="${y + 14}" stroke="${INK}" stroke-width="2"/>`,
        `<text x="${WIDTH - RIGHT + 14}" y="${y + 4}" font-size="13" font-weight="600" fill="${INK}">${number(m, panel.digits)}</text>`);
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" role="img" aria-label="${title}">\n${parts.join("\n")}\n</svg>\n`;
}
