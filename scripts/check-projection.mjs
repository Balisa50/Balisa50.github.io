// Compares lib/projection.ts with answers from the Python model (scripts/projection-reference.json).
// Run: node --experimental-strip-types scripts/check-projection.mjs
import { readFileSync } from "node:fs";
import { chance, CENTRAL, DRAWS, project } from "../lib/projection.ts";

const refs = JSON.parse(readFileSync(new URL("./projection-reference.json", import.meta.url), "utf8"));
let worst = 0;
for (const { a: [start, births, health, moving], out } of refs) {
  project({ start, births, health, moving }).forEach((y, i) =>
    [y.total, y.young, y.old, y.life].forEach((v, j) => { worst = Math.max(worst, Math.abs(v / out[i][j] - 1)); }));
}
const t = performance.now(), z = chance(1000);
const end = Array.from({ length: 1000 }, (_, i) => project(CENTRAL, z, i * DRAWS).at(-1).total).sort((a, b) => a - b);
console.log(`largest difference from the Python: ${worst.toExponential(1)}`);
console.log(`1,000 futures in ${Math.round(performance.now() - t)} ms: middle ${(end[499] / 1e6).toFixed(3)}, 95% ${(end[24] / 1e6).toFixed(3)} to ${(end[974] / 1e6).toFixed(3)} million`);
if (!(worst < 1e-6)) process.exit(1);
