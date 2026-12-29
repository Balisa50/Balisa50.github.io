import feed from "@/public/data/gambia-2026.json";
import { round2021, round2026 } from "./electionRounds";
import type { Feed } from "./gambia2026";

/** Barrow's share by constituency, from the same reconciled data the dashboard uses. */
export function swingRows() {
  const now = round2026(feed as unknown as Feed);
  const then = new Map(round2021().seats.map((s) => [s.name, s.votes!]));
  const share = (v: number[]) => v[0] / v.reduce((a, b) => a + b, 0);
  const rows = now.seats.flatMap((s) => {
    const before = then.get(s.name);
    return s.votes && before ? [{ name: s.name, region: s.region, a: share(before), b: share(s.votes) }] : [];
  });
  return { rows, regions: now.regions };
}
