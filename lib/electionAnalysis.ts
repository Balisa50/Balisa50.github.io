/**
 * Post-count analysis: what changed between two elections, and a plain
 * reading of it.
 *
 * Everything here is arithmetic on declared constituency totals. Nothing is
 * forecast and nothing is inferred about individual voters. Comparisons with
 * the previous election use only constituencies declared in both, so a
 * half-counted night is compared like with like.
 *
 * Measures
 *   swing          change in a candidate's share, in percentage points,
 *                  vote-weighted over the matched constituencies
 *   uniform swing  OLS of this share on last share across constituencies:
 *                  slope 1 = every seat moved by the same amount; slope < 1 =
 *                  strongholds fell back and weak seats rose (convergence)
 *   ENC            effective number of candidates, 1 / Σ share²
 *                  (Laakso & Taagepera, 1979)
 *   volatility     Pedersen index, ½ Σ |Δ share| over every candidate key in
 *                  either election: the share of the vote that changed hands
 */

export interface RoundCand {
  key: string;
  short: string;
  name: string;
}
export interface RoundSeat {
  name: string;
  region: string;
  /** Votes in `cands` order, or null if not yet declared. */
  votes: number[] | null;
}
export interface Round {
  year: number;
  cands: RoundCand[];
  seats: RoundSeat[];
  regions: string[];
  registered: number;
}

export interface SeatChange {
  name: string;
  region: string;
  prev: number;
  cur: number;
  swing: number;
}
export interface Finding {
  label: string;
  value: string;
  text: string;
}
export interface Analysis {
  declared: number;
  total: number;
  leader: RoundCand | null;
  leaderShare: number;
  runnerUp: RoundCand | null;
  margin: number;
  wins: Map<string, number>;
  enc: number;
  /** Present when there is a previous election to compare with. */
  compare: null | {
    year: number;
    matched: number;
    key: string;
    short: string;
    swing: number;
    swings: SeatChange[];
    slope: number;
    intercept: number;
    r2: number;
    regionSwing: { region: string; swing: number; seats: number }[];
    flips: { name: string; from: string; to: string }[];
    encPrev: number;
    volatility: number;
  };
  headline: string;
  findings: Finding[];
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const pp = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(x * 100).toFixed(1)}`;
const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
const winnerIdx = (v: number[]) => v.indexOf(Math.max(...v));

function shares(r: Round, names?: Set<string>) {
  const totals = r.cands.map(() => 0);
  for (const s of r.seats) if (s.votes && (!names || names.has(s.name))) s.votes.forEach((v, i) => (totals[i] += v));
  const t = sum(totals);
  return { totals, t, share: new Map(r.cands.map((c, i) => [c.key, t ? totals[i] / t : 0])) };
}

const enc = (share: Map<string, number>) => {
  const q = sum([...share.values()].map((x) => x * x));
  return q ? 1 / q : 0;
};

function ols(x: number[], y: number[]) {
  const n = x.length;
  if (n < 3) return { slope: NaN, intercept: NaN, r2: NaN };
  const mx = sum(x) / n;
  const my = sum(y) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (x[i] - mx) * (y[i] - my);
    sxx += (x[i] - mx) ** 2;
    syy += (y[i] - my) ** 2;
  }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r2: syy ? (sxy * sxy) / (sxx * syy) : NaN };
}

/**
 * Analyse `cur`, against `prev` if given. `final` means the electoral
 * commission has declared the national result, which is the only point at
 * which the reading may speak of a win rather than a lead.
 */
export function analyse(cur: Round, prev: Round | null, final: boolean): Analysis {
  const declaredSeats = cur.seats.filter((s) => s.votes);
  const { share, t } = shares(cur);
  const ranked = [...cur.cands].sort((a, b) => share.get(b.key)! - share.get(a.key)!);
  const leader = t ? ranked[0] : null;
  const runnerUp = t ? ranked[1] : null;
  const leaderShare = leader ? share.get(leader.key)! : 0;
  const margin = leader && runnerUp ? leaderShare - share.get(runnerUp.key)! : 0;
  const wins = new Map(cur.cands.map((c) => [c.key, 0]));
  for (const s of declaredSeats) {
    const k = cur.cands[winnerIdx(s.votes!)].key;
    wins.set(k, wins.get(k)! + 1);
  }
  const encNow = enc(share);

  const out: Analysis = {
    declared: declaredSeats.length,
    total: cur.seats.length,
    leader,
    leaderShare,
    runnerUp,
    margin,
    wins,
    enc: encNow,
    compare: null,
    headline: "",
    findings: []
  };
  if (!leader || !runnerUp) {
    out.headline = "The reading appears with the first declared constituency.";
    return out;
  }

  const verb = final ? "won" : "leads";
  const partial = final ? "" : ` (${declaredSeats.length} of ${cur.seats.length} constituencies declared)`;
  const f = out.findings;
  f.push({
    label: "Result",
    value: pct(leaderShare),
    text: `${leader.name} ${verb} with ${pct(leaderShare)} of valid votes, ${(margin * 100).toFixed(1)} points ahead of ${runnerUp.name}${partial}.`
  });
  f.push({
    label: "Constituencies",
    value: `${wins.get(leader.key)}/${declaredSeats.length}`,
    text: `${leader.short} carried ${wins.get(leader.key)} of ${declaredSeats.length}; ${ranked
      .slice(1)
      .filter((c) => wins.get(c.key))
      .map((c) => `${c.short} ${wins.get(c.key)}`)
      .join(", ") || "no one else carried any"}.`
  });

  // Where each of the top two did best, by region.
  const regionShare = (key: string) =>
    cur.regions
      .map((region) => {
        const names = new Set(cur.seats.filter((s) => s.region === region && s.votes).map((s) => s.name));
        return { region, n: names.size, share: names.size ? shares(cur, names).share.get(key)! : NaN };
      })
      .filter((r) => r.n);
  const lr = regionShare(leader.key).sort((a, b) => b.share - a.share);
  if (lr.length >= 2) {
    f.push({
      label: "Geography",
      value: `${pct(lr[0].share)}`,
      text: `${leader.short} was strongest in ${lr[0].region} (${pct(lr[0].share)}) and weakest in ${lr[lr.length - 1].region} (${pct(lr[lr.length - 1].share)}).`
    });
  }

  if (!prev) {
    const close = declaredSeats.filter((s) => {
      const v = [...s.votes!].sort((a, b) => b - a);
      return (v[0] - v[1]) / sum(s.votes!) < 0.05;
    }).length;
    f.push({
      label: "Fragmentation",
      value: encNow.toFixed(2),
      text: `The effective number of candidates was ${encNow.toFixed(2)}: in practice a ${encNow < 2.5 ? "two-way" : "multi-way"} contest. ${close} constituenc${close === 1 ? "y was" : "ies were"} decided by under 5 points.`
    });
    out.headline = `${leader.short} ${verb} ${leaderShare > 0.5 ? "an outright majority" : "a plurality"}, ${pct(leaderShare)} to ${runnerUp.short}'s ${pct(share.get(runnerUp.key)!)}.`;
    return out;
  }

  // ------------------------------------------------ against the last election
  const prevByName = new Map(prev.seats.filter((s) => s.votes).map((s) => [s.name, s]));
  const matchedNames = new Set(declaredSeats.filter((s) => prevByName.has(s.name)).map((s) => s.name));
  const nowM = shares(cur, matchedNames).share;
  const prevM = shares(prev, matchedNames).share;
  const prevAll = shares(prev).share;
  const common = cur.cands.filter((c) => prev.cands.some((p) => p.key === c.key));
  // Track the leader if they also stood last time, else the largest returning candidate.
  const track = common.find((c) => c.key === leader.key) ?? [...common].sort((a, b) => nowM.get(b.key)! - nowM.get(a.key)!)[0];
  if (!track || !matchedNames.size) {
    out.headline = `${leader.short} ${verb} with ${pct(leaderShare)}.`;
    return out;
  }
  const ti = cur.cands.findIndex((c) => c.key === track.key);
  const pi = prev.cands.findIndex((c) => c.key === track.key);
  const swings: SeatChange[] = [];
  for (const s of declaredSeats) {
    const p = prevByName.get(s.name);
    if (!p) continue;
    const c = s.votes![ti] / sum(s.votes!);
    const q = p.votes![pi] / sum(p.votes!);
    swings.push({ name: s.name, region: s.region, prev: q, cur: c, swing: c - q });
  }
  const fit = ols(
    swings.map((s) => s.prev),
    swings.map((s) => s.cur)
  );
  const swing = nowM.get(track.key)! - prevM.get(track.key)!;
  const regionSwing = cur.regions
    .map((region) => {
      const names = new Set([...matchedNames].filter((n) => cur.seats.find((s) => s.name === n)!.region === region));
      return {
        region,
        seats: names.size,
        swing: names.size ? shares(cur, names).share.get(track.key)! - shares(prev, names).share.get(track.key)! : NaN
      };
    })
    .filter((r) => r.seats);
  const flips = declaredSeats
    .filter((s) => prevByName.has(s.name))
    .map((s) => {
      const p = prevByName.get(s.name)!;
      return { name: s.name, from: prev.cands[winnerIdx(p.votes!)].short, to: cur.cands[winnerIdx(s.votes!)].short, fromKey: prev.cands[winnerIdx(p.votes!)].key, toKey: cur.cands[winnerIdx(s.votes!)].key };
    })
    .filter((x) => x.fromKey !== x.toKey)
    .map(({ name, from, to }) => ({ name, from, to }));
  const keys = new Set([...cur.cands.map((c) => c.key), ...prev.cands.map((c) => c.key)]);
  const volatility = 0.5 * sum([...keys].map((k) => Math.abs((nowM.get(k) ?? 0) - (prevM.get(k) ?? 0))));
  const encPrev = enc(prevAll);

  out.compare = {
    year: prev.year,
    matched: matchedNames.size,
    key: track.key,
    short: track.short,
    swing,
    swings,
    slope: fit.slope,
    intercept: fit.intercept,
    r2: fit.r2,
    regionSwing,
    flips,
    encPrev,
    volatility
  };

  const rs = [...regionSwing].sort((a, b) => b.swing - a.swing);
  f.push({
    label: `Swing since ${prev.year}`,
    value: `${pp(swing)} pts`,
    text: `${track.short}'s share moved ${pp(swing)} points against ${prev.year} in the same ${matchedNames.size} constituencies${
      rs.length >= 2 ? `, from ${pp(rs[0].swing)} in ${rs[0].region} to ${pp(rs[rs.length - 1].swing)} in ${rs[rs.length - 1].region}` : ""
    }.`
  });
  if (Number.isFinite(fit.slope)) {
    const shape =
      fit.r2 < 0.3
        ? `The ${prev.year} map barely predicts this one: constituencies were reshuffled rather than moved together, so no single swing describes the night`
        : fit.slope < 0.85
        ? `Strongholds fell back and weaker seats rose: each point of ${prev.year} share carried ${fit.slope.toFixed(2)} points into ${cur.year}`
        : fit.slope > 1.15
          ? `The map polarised: strong seats got stronger and weak seats weaker (slope ${fit.slope.toFixed(2)})`
          : `The swing was close to uniform: seats moved together (slope ${fit.slope.toFixed(2)})`;
    f.push({
      label: "Shape of the swing",
      value: `R² ${fit.r2.toFixed(2)}`,
      text: `${shape}. ${prev.year} results explain ${(fit.r2 * 100).toFixed(0)}% of the variation across constituencies.`
    });
  }
  f.push({
    label: "Seats changing hands",
    value: String(flips.length),
    text: flips.length
      ? `${flips.length} constituenc${flips.length === 1 ? "y" : "ies"} changed hands: ${flips
          .slice(0, 6)
          .map((x) => `${x.name} (${x.from} → ${x.to})`)
          .join(", ")}${flips.length > 6 ? ` and ${flips.length - 6} more` : ""}.`
      : `No constituency declared so far changed hands since ${prev.year}.`
  });
  f.push({
    label: "Fragmentation",
    value: `${encPrev.toFixed(2)} → ${encNow.toFixed(2)}`,
    text: `The effective number of candidates went from ${encPrev.toFixed(2)} to ${encNow.toFixed(2)}, and ${pct(volatility)} of the vote changed hands between candidates and parties (Pedersen index).`
  });

  const prevWinner = [...prev.cands].sort((a, b) => prevAll.get(b.key)! - prevAll.get(a.key)!)[0];
  const won = leader.key === prevWinner.key ? "re-elected" : "elected";
  const strength = Math.abs(swing) < 0.01 ? "a steady" : swing > 0 ? "a stronger" : "a narrower";
  const spread = encNow - encPrev > 0.2 ? ", more fragmented" : encPrev - encNow > 0.2 ? ", more concentrated" : "";
  out.headline =
    track.key === leader.key
      ? `${leader.short} ${final ? won : "ahead"}: ${strength}${spread} ${final ? "win" : "lead"} than in ${prev.year}.`
      : `${leader.short} ${verb}; ${track.short} ${pp(swing)} points on ${prev.year}.`;
  return out;
}
