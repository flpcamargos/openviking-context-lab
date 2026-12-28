// O congelamento: o hash de tudo que define o experimento. Uma rodada só vale para as entradas com que foi feita.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { CLAUDE, CODEX, CODEX_DOC_BYTES, FROZEN, MAX_CORRECTIONS, PINS, ROOT, STAGE } from "./config.mjs";

const SHARED = ["cenarios", "docs/specs", "avaliacao", "openviking"];
const INPUTS = [...{
  1: ["contexto"],
  2: ["etapa-2/contexto", "etapa-2/agents-openviking.md"],
  3: ["etapa-2/contexto", "etapa-3/agents-docs.md"],
}[STAGE], ...SHARED];

export function listFiles(dir) {
  if (statSync(dir).isFile()) return [dir];
  return readdirSync(dir).sort().flatMap((name) => listFiles(path.join(dir, name)));
}

/** Hash do conteúdo e do caminho relativo, com fim de linha normalizado: o mesmo valor no Windows e no Linux. */
export function hashFiles(root, inputs) {
  const hash = createHash("sha256");
  for (const file of inputs.flatMap((input) => listFiles(path.join(root, input)))) {
    hash.update(path.relative(root, file).replaceAll("\\", "/") + "\0");
    hash.update(readFileSync(file, "utf8").replaceAll("\r\n", "\n") + "\0");
  }
  return hash.digest("hex");
}

export function currentInputs() {
  return {
    files: Object.fromEntries(INPUTS.map((input) => [input, hashFiles(ROOT, [input])])),
    pins: PINS,
    claude: CLAUDE,
    maxCorrections: MAX_CORRECTIONS,
    // A etapa 1 foi congelada sem estes campos, e acrescentá-los mudaria a impressão digital dela
    ...(STAGE !== "1" && { codex: CODEX, codexDocBytes: CODEX_DOC_BYTES }),
  };
}

export function fingerprint(inputs) {
  return createHash("sha256").update(JSON.stringify(inputs)).digest("hex").slice(0, 12);
}

export function readFrozen() {
  return existsSync(FROZEN) ? JSON.parse(readFileSync(FROZEN, "utf8")) : null;
}

/** A impressão digital congelada, ou um erro que diz o que mudou desde o congelamento. */
export function requireFrozen() {
  const frozen = readFrozen();
  if (!frozen) throw new Error("as entradas ainda não foram congeladas: revise contexto/ e docs/specs/ e rode node scripts/freeze.mjs");
  const now = currentInputs();
  if (fingerprint(now) !== frozen.fingerprint) {
    const changed = INPUTS.filter((input) => now.files[input] !== frozen.inputs.files[input]);
    throw new Error(`as entradas mudaram desde o congelamento (${changed.join(", ") || "versões ou parâmetros"}). `
      + "Desfaça a mudança, ou congele de novo com node scripts/freeze.mjs --force e refaça as rodadas");
  }
  return frozen;
}
