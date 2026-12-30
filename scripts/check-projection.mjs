// Compares lib/projection.ts with answers from the Python model (scripts/projection-reference.json).
// Run: node --experimental-strip-types scripts/check-projection.mjs
import { readFileSync } from "node:fs";
import { project } from "../lib/projection.ts";

const refs = JSON.parse(readFileSync(new URL("./projection-reference.json", import.meta.url), "utf8"));
let worst = 0;
for (const { a: [start, births, health, moving], out } of refs) {
  project({ start, births, health, moving }).forEach((y, i) =>
    [y.total, y.young, y.old, y.life].forEach((v, j) => { worst = Math.max(worst, Math.abs(v / out[i][j] - 1)); }));
}
console.log(`largest difference from the Python: ${worst.toExponential(1)}`);
if (!(worst < 1e-6)) process.exit(1);
