/**
 * The two elections as analysis inputs (lib/electionAnalysis.ts): 2021 after
 * reconciliation to the IEC totals, and 2026 from whatever the live feed holds.
 */
import { CANDIDATES as C21, CONSTITUENCIES as SEATS21, NATIONAL as N21, REGIONS as R21, reconcile } from "./gambia2021";
import { CANDIDATES_2026, REGIONS_2026, REGISTERED_2026, SEATS_2026, acceptedSheets, type Feed } from "./gambia2026";
import type { Round } from "./electionAnalysis";

let cached: Round | null = null;

export function round2021(): Round {
  if (cached) return cached;
  const fixed = new Map(SEATS21.map((c) => [c.seq, c.a.slice()]));
  for (const k of reconcile(SEATS21, N21.votes).corrections) fixed.get(k.seq)![k.cand] = k.to;
  cached = {
    year: 2021,
    cands: C21.map((c) => ({ key: c.key, short: c.short, name: c.name })),
    seats: SEATS21.map((c) => ({ name: c.name, region: c.region, votes: fixed.get(c.seq)! })),
    regions: [...R21],
    registered: N21.registered
  };
  return cached;
}

export function round2026(feed: Feed | null): Round {
  const acc = feed ? acceptedSheets(feed) : new Map();
  return {
    year: 2026,
    cands: CANDIDATES_2026.map((c) => ({ key: c.key, short: c.short, name: c.name })),
    seats: SEATS_2026.map((s) => {
      const sh = acc.get(s.slug);
      return { name: s.name, region: s.region, votes: sh ? CANDIDATES_2026.map((c) => sh.votes[c.key]) : null };
    }),
    regions: [...REGIONS_2026],
    registered: REGISTERED_2026
  };
}
