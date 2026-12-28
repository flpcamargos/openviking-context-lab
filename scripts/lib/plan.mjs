// A ordem das rodadas: blocos com um de cada cenário, embaralhados com semente fixa. A mesma semente dá sempre a mesma ordem.
import { SCENARIOS, SEED } from "./config.mjs";

function mulberry32(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildPlan(rounds, scenarios = Object.keys(SCENARIOS), seed = SEED) {
  const random = mulberry32(seed);
  return Array.from({ length: rounds }, (_, index) => {
    const block = [...scenarios];
    for (let i = block.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [block[i], block[j]] = [block[j], block[i]];
    }
    return block.map((scenario) => ({ scenario, repetition: index + 1, id: `${scenario}-${index + 1}` }));
  }).flat();
}
