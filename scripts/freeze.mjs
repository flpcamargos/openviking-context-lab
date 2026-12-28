// Congela contexto/, spec, cenários, avaliação e versões. Uso: node scripts/freeze.mjs [--force]
import { writeFileSync } from "node:fs";
import { FROZEN } from "./lib/config.mjs";
import { currentInputs, fingerprint, readFrozen } from "./lib/freeze.mjs";

const inputs = currentInputs();
const id = fingerprint(inputs);
const frozen = readFrozen();
if (frozen?.fingerprint === id) {
  console.log(`já congelado: ${id} (${frozen.frozenAt})`);
} else if (frozen && !process.argv.includes("--force")) {
  console.error(`já existe um congelamento diferente (${frozen.fingerprint}). Com --force, as rodadas feitas com ele deixam de valer.`);
  process.exit(1);
} else {
  writeFileSync(FROZEN, JSON.stringify({ fingerprint: id, frozenAt: new Date().toISOString(), inputs }, null, 2) + "\n");
  console.log(`congelado: ${id}`);
}
