/**
 * Election-night results system: the simulation and the statistics.
 *
 * Everything here is pure and seeded, so the same night can be replayed and the
 * projection can be evaluated offline over many simulated nights. The UI in
 * components/ElectionNight.tsx only moves messages through the stages and draws
 * what these functions return.
 *
 * The country, districts and parties are fictional.
 */

/* ------------------------------------------------------------------ random */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normal(rand: () => number) {
  const u = Math.max(rand(), 1e-12);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const logit = (p: number) => Math.log(p / (1 - p));
const expit = (x: number) => 1 / (1 + Math.exp(-x));

/* ------------------------------------------------------------------ world */

export const NIGHT_HOURS = 10; // 19:00 to 05:00
export const INVALID_RATE = 0.015;
const REGIONS = ["North", "Coast", "Central", "East"] as const;
const REGION_EFFECT = [0.18, 0.06, -0.08, -0.22];

export interface District {
  id: number;
  name: string;
  region: string;
  urban: number; // 0 rural to 1 urban
  registered: number;
  /** Known before the night: the previous election. */
  prevShareA: number;
  prevTurnout: number;
  /** Unknown until the district reports. */
  trueShareA: number;
  trueTurnout: number;
  reportAt: number; // hours after 19:00
}

export function makeWorld(seed: number): District[] {
  const rand = mulberry32(seed);
  const nationalSwing = 0.22 * normal(rand);
  const urbanSwing = 0.25 * normal(rand);
  const out: District[] = [];
  for (let i = 0; i < 40; i++) {
    const r = i % 4;
    const urban = Math.pow(rand(), 1.4);
    const registered = Math.round(Math.exp(10.4 + 1.3 * urban + 0.45 * normal(rand)));
    const prevLogit = -0.1 + 1.5 * (urban - 0.4) + REGION_EFFECT[r] + 0.25 * normal(rand);
    const trueLogit = prevLogit + nationalSwing + urbanSwing * (urban - 0.5) + 0.12 * normal(rand);
    const prevTurnout = 0.55 + 0.17 * rand();
    const trueTurnout = Math.min(0.92, Math.max(0.35, prevTurnout + 0.04 * normal(rand)));
    const reportAt = Math.min(
      NIGHT_HOURS - 0.4,
      Math.max(0.25, 0.4 + 7.2 * Math.pow(1 - urban, 1.2) + 0.9 * normal(rand))
    );
    out.push({
      id: i + 1,
      name: `D${String(i + 1).padStart(2, "0")}`,
      region: REGIONS[r],
      urban,
      registered,
      prevShareA: expit(prevLogit),
      prevTurnout,
      trueShareA: expit(trueLogit),
      trueTurnout,
      reportAt
    });
  }
  return out;
}

export function trueResult(world: District[]) {
  let a = 0;
  let b = 0;
  for (const d of world) {
    const valid = Math.round(d.registered * d.trueTurnout) * (1 - INVALID_RATE);
    a += valid * d.trueShareA;
    b += valid * (1 - d.trueShareA);
  }
  return a / (a + b);
}

/* ------------------------------------------------------------------ messages */

export interface Report {
  uid: number;
  district: number;
  version: number;
  registered: number;
  cast: number;
  a: number;
  b: number;
  invalid: number;
  sentAt: number; // hours
  note?: string; // what the simulation deliberately did to this message
}

function honestCounts(d: District) {
  const cast = Math.round(d.registered * d.trueTurnout);
  const invalid = Math.round(cast * INVALID_RATE);
  const a = Math.round((cast - invalid) * d.trueShareA);
  return { cast, invalid, a, b: cast - invalid - a };
}

/**
 * The night's message stream. Most districts send one clean report. A few are
 * deliberately awkward, as real nights are: one is sent twice, one is sent with
 * a transcription error and corrected later, and one arrives with more votes
 * than registered voters and is resubmitted.
 */
export function makeReports(world: District[], seed: number): Report[] {
  const rand = mulberry32(seed ^ 0x9e3779b9);
  const pick = () => world[Math.floor(rand() * world.length)].id;
  const dup = pick();
  let fix = pick();
  while (fix === dup) fix = pick();
  let bad = pick();
  while (bad === dup || bad === fix) bad = pick();

  let uid = 1;
  const out: Report[] = [];
  for (const d of world) {
    const c = honestCounts(d);
    const base = { district: d.id, registered: d.registered, ...c };
    if (d.id === fix) {
      const slip = Math.round(c.a * 0.08);
      out.push({ ...base, uid: uid++, version: 1, a: c.a - slip, b: c.b + slip, sentAt: d.reportAt, note: "transcription error" });
      out.push({ ...base, uid: uid++, version: 2, sentAt: Math.min(NIGHT_HOURS - 0.1, d.reportAt + 0.7), note: "correction" });
    } else if (d.id === bad) {
      const extra = Math.round(d.registered * 0.12);
      out.push({
        ...base,
        uid: uid++,
        version: 1,
        cast: d.registered + extra,
        a: c.a + extra,
        sentAt: d.reportAt,
        note: "turnout above 100%"
      });
      out.push({ ...base, uid: uid++, version: 2, sentAt: Math.min(NIGHT_HOURS - 0.1, d.reportAt + 0.9), note: "resubmitted" });
    } else {
      out.push({ ...base, uid: uid++, version: 1, sentAt: d.reportAt });
      if (d.id === dup) {
        out.push({ ...base, uid: uid++, version: 1, sentAt: d.reportAt + 0.15, note: "sent twice" });
      }
    }
  }
  return out.sort((x, y) => x.sentAt - y.sentAt);
}

/** A report that fails the arithmetic check, for the "send a faulty report" button. */
export function faultyReport(world: District[], uid: number, at: number, rand: () => number): Report {
  const d = world[Math.floor(rand() * world.length)];
  const c = honestCounts(d);
  return {
    uid,
    district: d.id,
    version: 9,
    registered: d.registered,
    ...c,
    a: c.a + 1500,
    sentAt: at,
    note: "injected by you"
  };
}

/* ------------------------------------------------------------------ checks */

export type Verdict =
  | { ok: true; kind: "new" | "correction" }
  | { ok: false; kind: "held" | "dropped"; reason: string };

/**
 * The check stage. Holds anything that cannot be right, drops anything that
 * would be counted twice, and lets a later version replace an earlier one.
 */
export function check(r: Report, accepted: Map<number, Report>): Verdict {
  if (r.cast > r.registered) return { ok: false, kind: "held", reason: "turnout above 100%" };
  if (r.a + r.b + r.invalid !== r.cast) return { ok: false, kind: "held", reason: "totals do not add up" };
  if (r.a < 0 || r.b < 0) return { ok: false, kind: "held", reason: "negative count" };
  const prev = accepted.get(r.district);
  if (prev && r.version === prev.version) return { ok: false, kind: "dropped", reason: "duplicate" };
  if (prev && r.version < prev.version) return { ok: false, kind: "dropped", reason: "older than accepted version" };
  return { ok: true, kind: prev ? "correction" : "new" };
}

/* ------------------------------------------------------------------ projection */

export interface Projection {
  reported: number;
  rawShareA: number; // share of counted valid votes
  countedFraction: number; // counted votes / expected total
  mean: number;
  lo90: number;
  hi90: number;
  lo99: number;
  hi99: number;
  pA: number;
}

const DRAWS = 600;

/**
 * Projects the final share for Party A from the districts counted so far.
 *
 * The raw count is biased early in the night because the districts that report
 * first are not typical (urban ones count faster). So the projection does not
 * extrapolate the raw count. It models the change since the previous election
 * (on the logit scale) as a function of how urban a district is, fits that on
 * the districts that have reported, and applies it to the ones that have not,
 * weighted by their expected turnout. Uncertainty comes from simulation: the
 * swing coefficients are drawn from their posterior, and each missing district
 * gets its own residual noise.
 *
 * Priors keep it sensible when few districts have reported: coefficients are
 * shrunk towards zero (sd 0.35), and the residual sd is pooled with a prior of
 * 0.18 worth three districts.
 */
export function project(world: District[], accepted: Map<number, Report>, seed: number): Projection {
  const rand = mulberry32(seed);
  let countedA = 0;
  let countedB = 0;
  let expectedTotal = 0;

  const xs: number[] = [];
  const ds: number[] = [];
  let castSum = 0;
  let expectedCastSum = 0;

  for (const d of world) {
    expectedTotal += d.registered * d.prevTurnout * (1 - INVALID_RATE);
    const r = accepted.get(d.id);
    if (!r) continue;
    countedA += r.a;
    countedB += r.b;
    castSum += r.cast;
    expectedCastSum += d.registered * d.prevTurnout;
    const s = Math.min(0.995, Math.max(0.005, r.a / (r.a + r.b)));
    xs.push(d.urban - 0.5);
    ds.push(logit(s) - logit(d.prevShareA));
  }

  const n = xs.length;
  const turnoutRatio = n ? castSum / expectedCastSum : 1;

  // Bayesian linear regression d = b0 + b1 x, prior N(0, 0.35^2 I), with sigma
  // estimated from residuals pooled with a prior.
  const tau2 = 0.35 * 0.35;
  let sigma = 0.18;
  let b0 = 0;
  let b1 = 0;
  let c00 = tau2;
  let c01 = 0;
  let c11 = tau2;
  for (let iter = 0; iter < 2; iter++) {
    const s2 = sigma * sigma;
    let a00 = 1 / tau2;
    let a01 = 0;
    let a11 = 1 / tau2;
    let r0 = 0;
    let r1 = 0;
    for (let i = 0; i < n; i++) {
      a00 += 1 / s2;
      a01 += xs[i] / s2;
      a11 += (xs[i] * xs[i]) / s2;
      r0 += ds[i] / s2;
      r1 += (xs[i] * ds[i]) / s2;
    }
    const det = a00 * a11 - a01 * a01;
    c00 = a11 / det;
    c01 = -a01 / det;
    c11 = a00 / det;
    b0 = c00 * r0 + c01 * r1;
    b1 = c01 * r0 + c11 * r1;
    let sse = 0;
    for (let i = 0; i < n; i++) sse += (ds[i] - b0 - b1 * xs[i]) ** 2;
    sigma = Math.sqrt((sse + 3 * 0.18 * 0.18) / (n + 3));
  }
  // Cholesky of the 2x2 posterior covariance.
  const l00 = Math.sqrt(c00);
  const l10 = c01 / l00;
  const l11 = Math.sqrt(Math.max(1e-12, c11 - l10 * l10));

  const missing = world.filter((d) => !accepted.has(d.id));
  const shares = new Float64Array(DRAWS);
  for (let k = 0; k < DRAWS; k++) {
    const z0 = normal(rand);
    const z1 = normal(rand);
    const g0 = b0 + l00 * z0;
    const g1 = b1 + l10 * z0 + l11 * z1;
    let A = countedA;
    let B = countedB;
    for (const d of missing) {
      const valid = d.registered * d.prevTurnout * turnoutRatio * (1 - INVALID_RATE);
      const p = expit(logit(d.prevShareA) + g0 + g1 * (d.urban - 0.5) + sigma * normal(rand));
      A += valid * p;
      B += valid * (1 - p);
    }
    shares[k] = A / (A + B);
  }
  const sorted = Array.from(shares).sort((x, y) => x - y);
  const q = (p: number) => sorted[Math.min(DRAWS - 1, Math.max(0, Math.round(p * (DRAWS - 1))))];
  let above = 0;
  let sum = 0;
  for (const v of sorted) {
    sum += v;
    if (v > 0.5) above++;
  }

  return {
    reported: n,
    rawShareA: countedA + countedB > 0 ? countedA / (countedA + countedB) : NaN,
    countedFraction: Math.min(1, (countedA + countedB) / expectedTotal),
    mean: sum / DRAWS,
    lo90: q(0.05),
    hi90: q(0.95),
    lo99: q(0.005),
    hi99: q(0.995),
    pA: above / DRAWS
  };
}

/** The declaration rule: call it only when the 99% range excludes a tie. */
export function call(p: Projection): "A" | "B" | null {
  if (p.reported === 0) return null;
  if (p.lo99 > 0.5) return "A";
  if (p.hi99 < 0.5) return "B";
  return null;
}
