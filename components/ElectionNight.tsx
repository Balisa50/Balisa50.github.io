"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { analyse, type Analysis, type Round } from "@/lib/electionAnalysis";
import { round2021 } from "@/lib/electionRounds";
import { NEXT_ELECTION, phase2026, type Phase } from "@/lib/elections";
import {
  CANDIDATES as CANDIDATES_2021,
  CONSTITUENCIES as SEATS_2021,
  NATIONAL as NATIONAL_2021,
  REGIONS as REGIONS_2021,
  reconcile,
  sum,
  winnerOf,
  type Reconciliation
} from "@/lib/gambia2021";
import {
  CANDIDATES_2026,
  CENTRES_2026,
  FEED_PATH,
  REGIONS_2026,
  REGISTERED_2026,
  SEATS_2026,
  checkSheet,
  type Feed,
  type Sheet
} from "@/lib/gambia2026";

/**
 * The Gambia's presidential elections as a results system.
 *
 * Two elections, one pipeline. In 2021 mode the 53 constituency sheets are
 * replayed in the order the IEC declared them. In 2026 mode the sheets are
 * real declarations from election night, read from a feed file that is updated
 * as each one is announced. Either way, every sheet is a message carried
 * through five stages of code (receive, validate, cross-check, aggregate,
 * publish), and every chart is drawn only from what has reached the publish
 * stage. Nothing on the dashboard is precomputed or updated by hand.
 */

/* ================================================================ elections */

interface Cand {
  key: string;
  name: string;
  party: string;
  short: string;
  color: string;
}
interface SeatE {
  id: number;
  slug: string;
  name: string;
  region: string;
  registered?: number;
  /** 2021 only: transcription A, and the cells where B disagrees. */
  a?: number[];
  b?: [number, number][];
  /** 2026 only: Barrow's and Darboe's 2021 shares in this seat. */
  prev?: { npp: number; udp: number };
}
interface Election {
  year: 2021 | 2026;
  live: boolean;
  cands: Cand[];
  seats: SeatE[];
  byId: Map<number, SeatE>;
  bySlug: Map<string, SeatE>;
  regions: string[];
  regionSize: Map<string, number>;
  registered: number;
  colMax: number;
}

function makeElection(year: 2021 | 2026, cands: readonly Cand[], seats: SeatE[], regions: readonly string[], registered: number, colMax: number): Election {
  return {
    year,
    live: year === 2026,
    cands: [...cands],
    seats,
    byId: new Map(seats.map((s) => [s.id, s])),
    bySlug: new Map(seats.map((s) => [s.slug, s])),
    regions: [...regions],
    regionSize: new Map(regions.map((r) => [r, seats.filter((s) => s.region === r).length])),
    registered,
    colMax
  };
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const E21 = makeElection(
  2021,
  CANDIDATES_2021,
  SEATS_2021.map((c) => ({ id: c.seq, slug: slug(c.name), name: c.name, region: c.region, a: c.a, b: c.b })),
  REGIONS_2021,
  NATIONAL_2021.registered,
  500_000
);

// 2021 shares per seat after reconciliation, as the baseline for 2026.
const PREV_2021 = (() => {
  const fixed = new Map(SEATS_2021.map((c) => [c.seq, c.a.slice()]));
  for (const k of reconcile(SEATS_2021, NATIONAL_2021.votes).corrections) fixed.get(k.seq)![k.cand] = k.to;
  return new Map(
    SEATS_2021.map((c) => {
      const v = fixed.get(c.seq)!;
      const t = sum(v);
      return [c.name, { npp: v[0] / t, udp: v[1] / t }];
    })
  );
})();

const E26 = makeElection(
  2026,
  CANDIDATES_2026,
  SEATS_2026.map((s) => ({ id: s.id, slug: s.slug, name: s.name, region: s.region, registered: s.registered, prev: PREV_2021.get(s.name) })),
  REGIONS_2026,
  REGISTERED_2026,
  700_000
);

/* ================================================================ state */

const STAGES = [
  { name: "Receive", note: "a declaration arrives" },
  { name: "Validate", note: "counts, schema, repeats" },
  { name: "Cross-check", note: "second source, turnout, swing" },
  { name: "Aggregate", note: "national and regional totals" },
  { name: "Publish", note: "new dashboard version" }
];
const SPEEDS = [1, 3, 10];
const SHEET_EVERY_S = 1.6; // replay: one sheet every 1.6 s at 1x
const BASE_HOP_MS = 480;
const POLL_MS = 20_000;
const SWING_FLAG = 0.25;

type Tone = "ok" | "warn" | "muted" | "info";
interface Token {
  uid: number;
  kind: "sheet" | "faulty" | "declaration";
  id: number;
  label: string;
  votes: number[];
  version: number;
  /** Live mode: the sheet as read from the feed, checked again here. */
  sheet?: Sheet;
  stage: number;
  enteredAt: number;
  status: "moving" | "held" | "dropped" | "done";
  endedAt?: number;
}
type NewToken = Omit<Token, "uid" | "stage" | "enteredAt" | "status">;
interface Snapshot {
  k: number;
  id: number;
  shares: number[];
}
interface LiveCheck {
  national: number[];
  sums: number[];
}
interface State {
  E: Election;
  t: number;
  now: number;
  next: number;
  tokens: Token[];
  accepted: Map<number, number[]>;
  acceptedSheets: Map<string, Sheet>;
  versions: Map<number, number>;
  /** What validation has already let through, including messages still in
   * flight, so a repeat arriving in the same batch as its original is caught. */
  claimed: Map<number, number>;
  claimedSheets: Map<string, Sheet>;
  order: number[];
  flagged: Set<number>;
  corrected: Map<number, Set<number>>;
  totals: number[];
  counts: { received: number; passed: number; held: number; dropped: number; flags: number };
  history: Snapshot[];
  version: number;
  clinch: { k: number; lead: number; outstanding: number } | null;
  recon: Reconciliation | null;
  liveCheck: LiveCheck | null;
  declarationSent: boolean;
  final: boolean;
  log: { id: number; text: string; tone: Tone }[];
  uid: number;
  seed: number;
  /** Live mode: feed entries already turned into tokens. */
  seen: Set<string>;
  feedUpdated: string | null;
}

const fresh = (E: Election): State => ({
  E,
  t: 0,
  now: 0,
  next: 0,
  tokens: [],
  accepted: new Map(),
  acceptedSheets: new Map(),
  versions: new Map(),
  claimed: new Map(),
  claimedSheets: new Map(),
  order: [],
  flagged: new Set(),
  corrected: new Map(),
  totals: Array(E.cands.length).fill(0),
  counts: { received: 0, passed: 0, held: 0, dropped: 0, flags: 0 },
  history: [],
  version: 0,
  clinch: null,
  recon: null,
  liveCheck: null,
  declarationSent: false,
  final: false,
  log: [],
  uid: 1,
  seed: 20211204,
  seen: new Set(),
  feedUpdated: null
});

const fmt = (v: number) => Math.round(v).toLocaleString("en-GB");
const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;
const stamp = (t: number) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
/** Banjul keeps GMT all year. */
const banjul = (d: Date | string | number) =>
  new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Banjul" });
const rand = (s: State) => {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
};
const marginOf = (v: number[]) => {
  const t = sum(v);
  const sorted = [...v].sort((a, b) => b - a);
  return t ? (sorted[0] - sorted[1]) / t : 0;
};
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/* ================================================================ pipeline */

function log(s: State, text: string, tone: Tone, at?: string) {
  const when = s.E.live ? banjul(at ?? Date.now()) : stamp(s.t);
  s.log.unshift({ id: s.uid++, text: `${when}  ${text}`, tone });
  if (s.log.length > 9) s.log.pop();
}
function recomputeTotals(s: State) {
  s.totals = s.E.cands.map((_, c) => sum([...s.accepted.values()].map((v) => v[c])));
}

/** The code each stage runs when a message enters it. */
/**
 * The most votes still to come. In 2026 the register is known per
 * constituency, so it is the register of the seats not yet declared; the 2021
 * sources give only the national register, so there it is everyone not yet
 * counted, and nothing once every seat is in.
 */
function outstandingOf(s: State, counted: number) {
  if (s.accepted.size >= s.E.seats.length) return 0;
  if (s.E.live) return s.E.seats.reduce((a, seat) => a + (s.accepted.has(seat.id) ? 0 : seat.registered ?? 0), 0);
  return s.E.registered - counted;
}

function enter(s: State, tk: Token, stage: number, now: number) {
  const { E } = s;
  tk.stage = stage;
  tk.enteredAt = now;
  const end = (status: Token["status"]) => {
    tk.status = status;
    tk.endedAt = now;
  };

  /* ---- the national declaration, last */
  if (tk.kind === "declaration") {
    if (stage === 1) {
      const total = sum(tk.votes);
      const ok = total > 0 && total <= E.registered;
      log(s, `national declaration ${ok ? "valid" : "INVALID"}: ${fmt(total)} votes`, ok ? "info" : "warn");
    } else if (stage === 2) {
      if (E.live) {
        s.liveCheck = { national: tk.votes.slice(), sums: s.totals.slice() };
        const gaps = E.cands.map((c, i) => (tk.votes[i] !== s.totals[i] ? `${c.key} ${signed(tk.votes[i] - s.totals[i])}` : null)).filter(Boolean);
        log(s, gaps.length ? `IEC minus constituencies: ${gaps.join(", ")}` : "constituencies sum exactly to the IEC totals", gaps.length ? "warn" : "ok");
      } else {
        s.recon = reconcile(SEATS_2021, tk.votes);
        const gaps = s.recon.check.map((c, i) => (c.gap ? `${E.cands[i].key} ${signed(c.gap)}` : null)).filter(Boolean);
        log(s, `IEC minus sheets: ${gaps.join(", ")}`, "warn");
      }
    } else if (stage === 3 && s.recon && !E.live) {
      for (const c of s.recon.corrections) {
        const v = s.accepted.get(c.seq);
        if (!v) continue;
        v[c.cand] = c.to;
        if (!s.corrected.has(c.seq)) s.corrected.set(c.seq, new Set());
        s.corrected.get(c.seq)!.add(c.cand);
        log(s, `${c.name} ${E.cands[c.cand].key} ${fmt(c.from)} → ${fmt(c.to)} (source B)`, "ok");
      }
      recomputeTotals(s);
    } else if (stage === 4) {
      s.version++;
      const tot = sum(s.totals);
      if (s.history.length) s.history[s.history.length - 1] = { ...s.history[s.history.length - 1], shares: s.totals.map((v) => v / tot) };
      const match = s.totals.every((v, i) => v === tk.votes[i]);
      s.final = s.accepted.size === E.seats.length;
      log(s, match ? "final published: equals the IEC totals to the vote" : "published, with differences from the IEC totals", match ? "ok" : "warn");
      end("done");
    }
    return;
  }

  const seat = E.byId.get(tk.id)!;
  if (stage === 0) {
    s.counts.received++;
  } else if (stage === 1) {
    let problem: { kind: "held" | "dropped"; why: string } | null = null;
    if (tk.sheet) {
      const prev = s.claimedSheets.get(tk.sheet.seat);
      const { errors } = checkSheet(tk.sheet, s.claimedSheets);
      if (errors.length) {
        problem = prev && tk.sheet.version <= prev.version ? { kind: "dropped", why: errors[0] } : { kind: "held", why: `${seat?.name ?? tk.sheet.seat}: ${errors[0]}` };
      }
    } else if (tk.votes.length !== E.cands.length) problem = { kind: "held", why: `${tk.votes.length} of ${E.cands.length} candidate counts` };
    else if (tk.votes.some((v) => !Number.isInteger(v) || v < 0)) {
      const c = tk.votes.findIndex((v) => !Number.isInteger(v) || v < 0);
      problem = { kind: "held", why: `negative count for ${E.cands[c].short}` };
    } else if (tk.version <= (s.claimed.get(tk.id) ?? 0)) problem = { kind: "dropped", why: `#${tk.id} already declared` };
    if (problem) {
      end(problem.kind);
      if (problem.kind === "held") s.counts.held++;
      else s.counts.dropped++;
      log(s, `${problem.kind}: ${problem.why}`, problem.kind === "held" ? "warn" : "muted", tk.sheet?.at);
      return;
    }
    s.counts.passed++;
    s.claimed.set(tk.id, tk.version);
    if (tk.sheet) s.claimedSheets.set(tk.sheet.seat, tk.sheet);
  } else if (stage === 2) {
    const notes: string[] = [];
    if (!E.live && seat.b?.length) {
      const [k, v] = seat.b[0];
      notes.push(seat.b.length === 1 ? `sources differ on ${E.cands[k].key}, ${fmt(seat.a![k])} vs ${fmt(v)}` : `sources differ on ${seat.b.length} counts`);
      s.counts.flags += seat.b.length - 1;
    }
    if (E.live && tk.sheet) {
      notes.push(...checkSheet(tk.sheet, new Map()).warnings);
      if (seat.prev) {
        const t = sum(tk.votes);
        const swing = tk.votes[0] / t - seat.prev.npp;
        if (Math.abs(swing) > SWING_FLAG) notes.push(`Barrow ${pct(seat.prev.npp)} in 2021, ${pct(tk.votes[0] / t)} now`);
      }
    }
    if (notes.length) {
      s.flagged.add(tk.id);
      s.counts.flags += notes.length;
      log(s, `${seat.name}: ${notes.join("; ")}`, "warn", tk.sheet?.at);
    }
  } else if (stage === 3) {
    const isCorrection = s.accepted.has(tk.id);
    s.accepted.set(tk.id, tk.votes.slice());
    s.versions.set(tk.id, tk.version);
    if (tk.sheet) s.acceptedSheets.set(tk.sheet.seat, tk.sheet);
    if (!isCorrection) s.order.push(tk.id);
    recomputeTotals(s);
    const w = winnerOf(tk.votes);
    log(
      s,
      isCorrection
        ? `${seat.name} corrected (v${tk.version})`
        : `#${s.order.length} ${seat.name} · ${E.cands[w].short} ${pct(tk.votes[w] / sum(tk.votes))}`,
      "ok",
      tk.sheet?.at
    );
  } else if (stage === 4) {
    s.version++;
    const tot = sum(s.totals);
    const snap = { k: s.accepted.size, id: tk.id, shares: s.totals.map((v) => v / tot) };
    if (s.history.length && s.history[s.history.length - 1].k === snap.k) s.history[s.history.length - 1] = snap;
    else s.history.push(snap);
    const ranked = [...s.totals].sort((a, b) => b - a);
    const lead = ranked[0] - ranked[1];
    const outstanding = outstandingOf(s, tot);
    if (!s.clinch && lead > outstanding) {
      s.clinch = { k: s.accepted.size, lead, outstanding };
      log(s, `lead ${fmt(lead)} > ${fmt(outstanding)} registered voters still to declare`, "info", tk.sheet?.at);
    }
    end("done");
  }
}

function spawn(s: State, tk: NewToken, now: number) {
  const full: Token = { ...tk, uid: s.uid++, stage: 0, enteredAt: now, status: "moving" };
  s.tokens.push(full);
  enter(s, full, 0, now);
}
function drain(s: State, now: number) {
  for (const tk of s.tokens) while (tk.status === "moving") enter(s, tk, tk.stage + 1, now);
}
function replayToken(s: State, id: number): NewToken {
  return { kind: "sheet", id, label: `#${id}`, votes: s.E.byId.get(id)!.a!.slice(), version: 1 };
}
function feedToken(s: State, sh: Sheet): NewToken | null {
  const seat = s.E.bySlug.get(sh.seat);
  const votes = s.E.cands.map((c) => sh.votes?.[c.key] ?? NaN);
  return { kind: "sheet", id: seat?.id ?? 0, label: seat ? seat.name.split(" ").map((w, i) => (i ? w[0] : w)).join(" ") : "unknown", votes, version: sh.version, sheet: sh };
}
const sheetKey = (sh: Sheet) => `${sh.seat}:${sh.version}:${sh.at}`;

function maybeDeclareReplay(s: State, now: number) {
  if (!s.declarationSent && s.next >= s.E.seats.length && s.accepted.size === s.E.seats.length && s.tokens.every((t) => t.status !== "moving")) {
    s.declarationSent = true;
    log(s, "IEC national declaration received", "info");
    spawn(s, { kind: "declaration", id: 0, label: "IEC national", votes: NATIONAL_2021.votes.slice(), version: 1 }, now);
  }
}

/**
 * Bring a live state up to date with the feed. Returns false if the feed no
 * longer contains something already shown (a withdrawn sheet), in which case
 * the caller rebuilds from scratch.
 */
function ingest(s: State, feed: Feed, now: number, animate: boolean): boolean {
  const keys = new Set(feed.sheets.map(sheetKey));
  for (const k of s.seen) if (k.startsWith("sheet:") && !keys.has(k.slice(6))) return false;
  s.feedUpdated = feed.updated;
  for (const sh of feed.sheets) {
    const key = `sheet:${sheetKey(sh)}`;
    if (s.seen.has(key)) continue;
    s.seen.add(key);
    const tk = feedToken(s, sh);
    if (tk) spawn(s, tk, now);
    if (!animate) drain(s, now);
  }
  if (feed.national && !s.seen.has("national")) {
    s.seen.add("national");
    if (!animate) drain(s, now);
    log(s, "IEC national declaration received", "info", feed.national.at);
    spawn(s, { kind: "declaration", id: 0, label: "IEC national", votes: s.E.cands.map((c) => feed.national!.votes[c.key] ?? 0), version: 1 }, now);
    if (!animate) drain(s, now);
  }
  return true;
}

/* ================================================================ component */

/** `embedded`: inside the home page's folding card, which carries the heading. */
export function ElectionNight({ embedded = false }: { embedded?: boolean } = {}) {
  const [year, setYear] = useState<2021 | 2026>(2021);
  const [sim, setSim] = useState<State>(() => fresh(E21));
  const st = useRef<State>(sim);
  const [, setFrame] = useState(0);
  const [wantPlay, setWantPlay] = useState(true);
  const [touched, setTouched] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [feedState, setFeedState] = useState<"loading" | "ok" | "error">("loading");
  const [phase, setPhase] = useState<Phase>("upcoming");
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches, () => false);
  const playing = wantPlay && (!reduced || touched);
  const [focus, setFocus] = useState<number | null>(null);
  const [hoverK, setHoverK] = useState<number | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; key: string } | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const playingRef = useRef(true);
  const speedRef = useRef(1);
  const visibleRef = useRef(false);
  const feedRef = useRef<Feed | null>(null);
  const pickedRef = useRef(false);
  const repaint = useCallback(() => setFrame((f) => (f + 1) % 1e6), []);
  const live = year === 2026;

  const setPlaying = (v: boolean) => {
    setTouched(true);
    setWantPlay(v);
  };
  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const switchTo = useCallback(
    (y: 2021 | 2026) => {
      const f = fresh(y === 2026 ? E26 : E21);
      if (y === 2026 && feedRef.current) ingest(f, feedRef.current, performance.now(), false);
      st.current = f;
      setSim(f);
      setYear(y);
      setFocus(null);
      setHoverK(null);
      setTip(null);
    },
    []
  );

  // The live feed: poll it, and open on 2026 by default once results exist.
  useEffect(() => {
    let stop = false;
    const poll = async () => {
      try {
        const res = await fetch(`${FEED_PATH}?t=${Date.now()}`, { cache: "no-store" });
        if (!res.ok) throw new Error(String(res.status));
        const feed = (await res.json()) as Feed;
        if (stop) return;
        feedRef.current = feed;
        setFeedState("ok");
        setPhase(phase2026(feed));
        const s = st.current;
        if (!pickedRef.current && feed.sheets.length) {
          pickedRef.current = true;
          switchTo(2026);
          return;
        }
        if (s.E.live && !ingest(s, feed, performance.now(), visibleRef.current)) switchTo(2026);
        repaint();
      } catch {
        if (!stop) setFeedState("error");
      }
    };
    poll();
    const id = setInterval(poll, POLL_MS);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, [repaint, switchTo]);

  // Visibility: the loop only runs while the section is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting && !document.hidden;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The loop: advance the replay clock, release sheets, move messages on.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const s = st.current;
      s.now = now;
      const isLive = s.E.live;
      const active = (isLive || playingRef.current) && visibleRef.current && !document.hidden;
      const hop = reduced ? 0 : BASE_HOP_MS / Math.sqrt(isLive ? 1 : speedRef.current);
      if (active && !isLive && !s.final) {
        s.t += dt * speedRef.current;
        while (s.next < s.E.seats.length && s.t >= (s.next + 0.3) * SHEET_EVERY_S) spawn(s, replayToken(s, SEATS_2021[s.next++].seq), now);
      }
      if (active || s.tokens.length) {
        if (active) {
          for (const tk of s.tokens) {
            while (tk.status === "moving" && now - tk.enteredAt >= hop) enter(s, tk, tk.stage + 1, tk.enteredAt + hop);
          }
          if (!isLive) maybeDeclareReplay(s, now);
        }
        s.tokens = s.tokens.filter((tk) => tk.status === "moving" || now - (tk.endedAt ?? now) < 1400);
        if (now - lastPaint > 33) {
          lastPaint = now;
          repaint();
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced, repaint]);

  /* ------------------------------------------------------------ actions */
  const s = sim;
  const E = s.E;
  const NC = E.cands.length;
  const TOTAL = E.seats.length;

  const injectFault = () => {
    const s = st.current;
    const now = performance.now();
    const r = rand(s);
    const pick = SEATS_2021[Math.floor(rand(s) * TOTAL)];
    let tk: NewToken;
    if (r < 0.34 && s.order.length) {
      const id = s.order[Math.floor(rand(s) * s.order.length)];
      tk = { kind: "faulty", id, label: `#${id} again`, votes: s.E.byId.get(id)!.a!.slice(), version: 1 };
    } else if (r < 0.67) {
      const v = pick.a.slice();
      v[1 + Math.floor(rand(s) * (NC - 1))] *= -1;
      tk = { kind: "faulty", id: pick.seq, label: "bad sheet", votes: v, version: 1 };
    } else {
      tk = { kind: "faulty", id: pick.seq, label: "bad sheet", votes: pick.a.slice(0, NC - 1), version: 1 };
    }
    spawn(s, tk, now);
    if (!playing) setPlaying(true);
    repaint();
  };
  const skipToEnd = () => {
    const s = st.current;
    const now = performance.now();
    drain(s, now);
    while (s.next < TOTAL) {
      s.t = Math.max(s.t, (s.next + 0.3) * SHEET_EVERY_S);
      spawn(s, replayToken(s, SEATS_2021[s.next++].seq), now);
      drain(s, now);
    }
    maybeDeclareReplay(s, now);
    drain(s, now);
    repaint();
  };
  const replay = () => {
    switchTo(2021);
    setPlaying(true);
  };

  /* ------------------------------------------------------------ derived */
  const n = s.accepted.size;
  const counted = sum(s.totals);
  const shares = s.totals.map((v) => (counted ? v / counted : 0));
  const rank = [...E.cands.keys()].sort((a, b) => s.totals[b] - s.totals[a]);
  const leader = rank[0];
  const lead = s.totals[rank[0]] - s.totals[rank[1]];
  const outstanding = outstandingOf(s, counted);
  const latestId = s.order.length ? s.order[s.order.length - 1] : null;
  const shown = focus ?? latestId;
  const hopMs = reduced ? 0 : BASE_HOP_MS / Math.sqrt(live ? 1 : speed);
  const nowMs = s.now;
  const running = live ? true : playing && !s.final;
  const declaredRegistered = sum(s.order.map((id) => E.byId.get(id)!.registered ?? 0));

  const regionRows = E.regions.map((r) => {
    const ids = s.order.filter((q) => E.byId.get(q)!.region === r);
    const v = E.cands.map((_, c) => sum(ids.map((q) => s.accepted.get(q)![c])));
    return { region: r, declared: ids.length, size: E.regionSize.get(r)!, votes: v, total: sum(v) };
  });
  const seatsWon = Array(NC).fill(0);
  for (const v of s.accepted.values()) seatsWon[winnerOf(v)]++;
  const topSeats = [...E.cands.keys()].sort((a, b) => seatsWon[b] - seatsWon[a] || a - b).slice(0, 3);

  const onTip = (key: string) => (e: MouseEvent) => {
    const box = rootRef.current?.getBoundingClientRect();
    if (!box) return;
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, key });
  };
  const offTip = () => setTip(null);

  const tipBody = (key: string): ReactNode => {
    const [kind, a, b] = key.split(":");
    if (kind === "col") {
      const c = +a;
      return (
        <>
          <p className="font-medium text-ink">{E.cands[c].name}</p>
          <p>{E.cands[c].party}</p>
          <p className="numeral mt-1 text-ink">
            {fmt(s.totals[c])} · {pct(shares[c])}
          </p>
          <p>Constituencies won: {seatsWon[c]}</p>
        </>
      );
    }
    if (kind === "reg") {
      const row = regionRows[+a];
      const c = +b;
      return (
        <>
          <p className="font-medium text-ink">{row.region}</p>
          <p>
            {E.cands[c].short}: <span className="numeral text-ink">{fmt(row.votes[c])}</span> · {pct(row.total ? row.votes[c] / row.total : 0)}
          </p>
          <p>
            {row.declared} of {row.size} constituencies declared
          </p>
        </>
      );
    }
    if (kind === "mar") {
      const seat = E.byId.get(+a)!;
      const v = s.accepted.get(seat.id);
      if (!v) return null;
      const t = sum(v);
      return (
        <>
          <p className="font-medium text-ink">{seat.name}</p>
          <p>{seat.region}</p>
          <p className="numeral mt-1 text-ink">
            Barrow {pct(v[0] / t)} · Darboe {pct(v[1] / t)}
          </p>
          <p>Margin {(((v[0] - v[1]) / t) * 100).toFixed(1)} points</p>
          {seat.prev && <p>2021: {((seat.prev.npp - seat.prev.udp) * 100).toFixed(1)} points</p>}
        </>
      );
    }
    return null;
  };

  const statusText = live
    ? s.final
      ? "Final · checked against the IEC"
      : n
        ? `Live · ${n} of ${TOTAL} declared`
        : "Live · awaiting the first declaration"
    : s.final
      ? "Final · certified totals"
      : running
        ? "Live replay"
        : "Paused";

  /* ------------------------------------------------------------ render */
  return (
    <section
      ref={rootRef}
      id={embedded ? undefined : "election"}
      aria-labelledby={embedded ? undefined : "election-heading"}
      className={embedded ? "relative w-full pt-2" : "relative mx-auto w-full max-w-[1320px] border-t border-border px-4 py-20 sm:px-8"}
      onMouseLeave={offTip}
    >
      {!embedded && (
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">{live ? "Live system · election night" : "Live system · real data"}</p>
          <h2 id="election-heading" className="display mt-4 text-[clamp(1.32rem,2.79vw,1.95rem)]">
            {live ? "The Gambia votes, 5 December 2026" : "The Gambia votes, 4 December 2021"}
          </h2>
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary lg:col-span-5 lg:pt-10">
          {live
            ? "The presidential election, as it is declared. Each constituency result announced by the electoral commission enters the pipeline below within minutes and is checked against the register and against 2021 before the dashboard changes. Unofficial: only the IEC declares results."
            : "The presidential election, replayed. All 53 constituency results arrive in the order the electoral commission declared them, and each passes through the pipeline below before the dashboard changes. Two news transcriptions of that night disagree in 24 places. The pipeline flags each one, and when the national result arrives it works out which version was right."}
        </p>
      </div>
      )}

      {/* Election switch */}
      <div className={`${embedded ? "" : "mt-8 "}flex flex-wrap items-center gap-x-4 gap-y-2`}>
      <div role="tablist" aria-label="Election" className="inline-flex rounded-[12px] border border-rule-strong bg-[#0F0F0F] p-0.5 text-[13px]">
        {([2026, 2021] as const).map((y) => (
          <button
            key={y}
            type="button"
            role="tab"
            aria-selected={year === y}
            onClick={() => {
              pickedRef.current = true;
              if (year !== y) switchTo(y);
            }}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 ${year === y ? "bg-ink text-background" : "text-text-secondary hover:text-ink"}`}
          >
            {y === 2026 && phase !== "declared" && <span className={`h-1.5 w-1.5 rounded-full ${year === y ? "bg-[#F87171]" : "bg-[#DC2626]"}`} aria-hidden="true" />}
            {y === 2026 ? (phase === "declared" ? "2026 · declared" : "2026 · live") : "2021 · replay"}
          </button>
        ))}
      </div>
      {phase === "declared" && <span className="text-[12px] text-text-secondary">{NEXT_ELECTION.label}</span>}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 text-[13px]">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 text-[12px] font-medium ${
            s.final ? "bg-ink text-background" : running ? "bg-accent-soft text-ink" : "bg-surface text-text-secondary"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${s.final ? "bg-[#0F0F0F]" : running ? "animate-pulse bg-accent" : "bg-text-faint"}`} aria-hidden="true" />
          {statusText}
        </span>
        {live ? (
          <span className="numeral rounded-full border border-rule bg-[#0F0F0F] px-2.5 py-1.5 text-ink">
            {feedState === "error"
              ? "feed unreachable, retrying"
              : s.feedUpdated
                ? `last result ${banjul(s.feedUpdated)} GMT · checks every ${POLL_MS / 1000}s`
                : `checking for results every ${POLL_MS / 1000}s`}
          </span>
        ) : (
          <>
            <span className="numeral rounded-full border border-rule bg-[#0F0F0F] px-2.5 py-1.5 text-ink">
              {stamp(s.t)} · sheet {n}/{TOTAL}
            </span>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              disabled={s.final}
              className="rounded-full border border-rule-strong bg-[#0F0F0F] px-3 py-1.5 text-ink hover:border-ink disabled:opacity-40"
            >
              {playing ? "Pause" : s.t === 0 ? "Start" : "Resume"}
            </button>
            <div role="group" aria-label="Speed" className="inline-flex overflow-hidden rounded-full border border-rule-strong">
              {SPEEDS.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={speed === v}
                  onClick={() => setSpeed(v)}
                  className={`px-2.5 py-1.5 ${speed === v ? "bg-ink text-background" : "bg-[#0F0F0F] text-text-secondary hover:text-ink"}`}
                >
                  {v}×
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={injectFault}
              disabled={s.final}
              className="rounded-full border border-[#F08A55]/50 bg-[#0F0F0F] px-3 py-1.5 text-[#F08A55] hover:border-[#F08A55] disabled:opacity-40"
            >
              Inject a bad sheet
            </button>
            <button type="button" onClick={skipToEnd} disabled={s.final} className="text-text-secondary hover:text-ink disabled:opacity-40">
              Skip to result
            </button>
            <button type="button" onClick={replay} className="text-text-secondary underline decoration-rule-strong underline-offset-4 hover:text-ink">
              Replay
            </button>
          </>
        )}
      </div>

      {live && n === 0 && (
        <div className="mt-5 rounded-[20px] border border-rule bg-[#0F0F0F] p-4 sm:p-5">
          <p className="text-[14px] font-medium text-ink">Polling day is Saturday 5 December 2026</p>
          <p className="mt-1 max-w-3xl text-[13px] leading-relaxed text-text-secondary">
            Each constituency appears here a few minutes after the IEC declares it, and the charts below fill in as they
            do. {fmt(REGISTERED_2026)} registered voters, {CENTRES_2026} polling centres, 53 constituencies and seven
            candidates. Until then, the 2021 replay shows the same system on the last election.
          </p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-text-secondary">
            {E.cands.map((c, i) => (
              <span key={c.key} className="inline-flex items-center gap-1.5">
                <Swatch E={E} c={i} />
                <span className="text-ink">{c.name}</span> {c.party === "Independent" ? "Independent" : c.key}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Pipeline */}
      <div className="mt-5 grid grid-cols-1 gap-4 rounded-[20px] border border-rule bg-[#0F0F0F] p-4 sm:p-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <ol className="grid grid-cols-5 gap-2">
            {STAGES.map((stg, i) => {
              const count = [`${s.counts.received} in`, `${s.counts.passed} ok · ${s.counts.held + s.counts.dropped} out`, `${s.counts.flags} flags`, `${n}/${TOTAL}`, `v${s.version}`][i];
              return (
                <li key={stg.name} className="min-w-0">
                  <p className="truncate text-[9.5px] font-semibold uppercase text-ink sm:text-[11.5px] sm:tracking-[0.06em]">{stg.name}</p>
                  <p className="mt-0.5 hidden truncate text-[11.5px] text-text-secondary sm:block">{stg.note}</p>
                  <p className="numeral mt-1 truncate text-[10.5px] text-text-secondary sm:text-[12px]">{count}</p>
                </li>
              );
            })}
          </ol>
          <div className="relative mt-3 h-[76px] overflow-hidden rounded-[12px] bg-surface" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="absolute bottom-2 top-2 w-px bg-rule-strong" style={{ left: `${(i / 5) * 100}%` }} />
            ))}
            {s.tokens.map((tk) => {
              const progress = tk.status === "moving" && hopMs > 0 ? Math.min(1, (nowMs - tk.enteredAt) / hopMs) : 0;
              const pos = tk.stage + (tk.stage < 4 ? progress : 0);
              const fade = tk.endedAt ? Math.max(0, 1 - (nowMs - tk.endedAt) / 1400) : 1;
              const flagged = tk.kind === "sheet" && tk.stage >= 2 && s.flagged.has(tk.id);
              const cls =
                tk.status === "held"
                  ? "border-[#F08A55] bg-[#2E1B12] text-[#F08A55]"
                  : tk.status === "dropped"
                    ? "border-rule-strong bg-[#0F0F0F] text-text-faint line-through"
                    : tk.kind === "declaration"
                      ? "border-ink bg-ink text-background"
                      : flagged
                        ? "border-[#E9A23B] bg-[#2B2213] text-ink"
                        : tk.stage >= 3
                          ? "border-accent bg-accent text-background"
                          : "border-rule-strong bg-[#0F0F0F] text-ink";
              return (
                <span
                  key={tk.uid}
                  className={`numeral absolute -translate-x-1/2 whitespace-nowrap rounded-[5px] border px-1.5 py-[1px] text-[10.5px] leading-[16px] ${cls}`}
                  style={{ left: `${((pos + 0.5) / 5) * 100}%`, top: `${8 + (tk.uid % 3) * 21}px`, opacity: fade }}
                >
                  {tk.label}
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-[11.5px] text-text-secondary">
            {live
              ? "Each tag is one constituency declaration. Amber: flagged for a second look (unusual turnout or swing). Orange: held by validation. Struck through: a repeat, dropped."
              : "Each tag is one constituency sheet, numbered in declaration order. Amber: the two sources disagree. Orange: held by validation. Struck through: a repeat, dropped."}
          </p>
        </div>
        <ol
          className="numeral h-[150px] space-y-0.5 overflow-hidden border-t border-rule pt-3 text-[11.5px] leading-[16px] lg:col-span-4 lg:h-[178px] lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0"
          aria-label="Pipeline log"
        >
          {s.log.map((l) => (
            <li
              key={l.id}
              className={`truncate ${l.tone === "warn" ? "text-[#E9A23B]" : l.tone === "muted" ? "text-text-faint" : l.tone === "info" ? "text-accent" : "text-text"}`}
            >
              {l.text}
            </li>
          ))}
          {!s.log.length && <li className="text-text-faint">{live ? "waiting for the first declaration" : "waiting for the first sheet"}</li>}
        </ol>
      </div>

      {/* KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi label="Constituencies declared" value={`${n}/${TOTAL}`}>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(n / TOTAL) * 100}%` }} />
          </div>
        </Kpi>
        {live ? (
          <Kpi label="Turnout where declared" value={declaredRegistered ? pct(counted / declaredRegistered) : "–"}>
            <p>
              {fmt(counted)} valid votes of {fmt(declaredRegistered)} registered
            </p>
          </Kpi>
        ) : (
          <Kpi label="Valid votes counted" value={fmt(counted)}>
            <p>
              {pct(counted / E.registered)} of {fmt(E.registered)} registered
            </p>
          </Kpi>
        )}
        <Kpi label="Leading" value={counted ? pct(shares[leader]) : "–"}>
          <p className="flex items-center gap-1.5">
            {counted > 0 && <Swatch E={E} c={leader} />}
            {counted ? `${E.cands[leader].name}, ${E.cands[leader].key}` : live ? "no declarations yet" : "no sheets yet"}
          </p>
        </Kpi>
        <Kpi label={`Lead over ${counted ? E.cands[rank[1]].short : "second"}`} value={counted ? fmt(lead) : "–"}>
          <p>
            {s.clinch
              ? live
                ? `More than every registered voter in the seats still to declare, since result ${s.clinch.k}; the IEC declares the winner`
                : `Larger than every uncounted registered voter since result ${s.clinch.k}`
              : counted
                ? outstanding
                  ? `${fmt(outstanding)} registered voters ${live ? "in constituencies still to declare" : "not yet counted"}`
                  : "every constituency declared"
                : "–"}
          </p>
        </Kpi>
        <Kpi label="Data integrity" value={s.final ? (live ? (s.liveCheck && s.liveCheck.national.every((v, i) => v === s.liveCheck!.sums[i]) ? "Exact" : "Gaps") : "Exact") : `${s.counts.flags} flags`} wide>
          <p>
            {s.final
              ? live
                ? "constituency sums checked against the IEC totals"
                : `${s.recon?.corrections.length} corrections · equals the IEC to the vote`
              : `${s.counts.held} held · ${s.counts.dropped} dropped · ${live ? "national check pending" : "reconciliation pending"}`}
          </p>
        </Kpi>
      </div>

      {/* The reading: what the declared results say, recomputed with each one */}
      <Verdict s={s} />

      {/* Row A: columns + trajectory */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Votes by candidate" note={`Running total of valid votes. Axis fixed at ${fmt(E.colMax)}.`} className="lg:col-span-5">
          <div className="relative mt-5 h-[230px] pl-9">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="absolute left-9 right-0 border-t border-[#2A2A2D]" style={{ bottom: `${(i / 5) * 100}%` }}>
                <span className="numeral absolute -left-9 -top-2 w-7 text-right text-[10px] text-text-faint">{i ? `${(i * E.colMax) / 5000}k` : "0"}</span>
              </div>
            ))}
            <div className="relative flex h-full items-end justify-around gap-1.5">
              {E.cands.map((c, i) => (
                <div key={c.key} className="relative flex h-full w-full max-w-[52px] flex-col justify-end" onMouseMove={onTip(`col:${i}`)} onMouseLeave={offTip}>
                  <span className="numeral mb-1 text-center text-[10.5px] text-ink">{counted ? pct(shares[i]) : ""}</span>
                  <div
                    className="w-full rounded-t-[14px] transition-[height] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                    style={{ height: `${(s.totals[i] / E.colMax) * 100}%`, background: c.color, minHeight: s.totals[i] ? 2 : 0 }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-around gap-1.5 pl-9">
            {E.cands.map((c, i) => (
              <div key={c.key} className="w-full min-w-0 max-w-[52px] text-center">
                <p className="truncate text-[11px] text-ink">{c.short}</p>
                <p className="numeral truncate text-[10px] text-text-secondary">{fmt(s.totals[i])}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Share of the count, result by result" note="Each step is one declaration. Hover to read any point in the night." className="lg:col-span-7">
          <ShareChart s={s} hoverK={hoverK} setHoverK={setHoverK} />
        </Card>
      </div>

      {/* Row B: constituency strip */}
      <Card title="Constituencies, west to east along the river" note="Colour is the winner; depth is the margin. Hover a square to read its result." className="mt-4">
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-wrap gap-x-5 gap-y-4 lg:col-span-9">
            {E.regions.map((r, ri) => {
              const members = E.seats.filter((c) => c.region === r);
              const row = regionRows[ri];
              return (
                <div key={r} className="min-w-0">
                  <p className="text-[11px] text-ink">{r}</p>
                  <p className="numeral text-[10px] text-text-faint">
                    {row.declared}/{row.size}
                  </p>
                  <div className={`mt-1.5 grid gap-[3px] ${members.length > 9 ? "grid-cols-4" : members.length > 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                    {members.map((c) => {
                      const v = s.accepted.get(c.id);
                      const w = v ? winnerOf(v) : -1;
                      const depth = v ? 0.3 + 0.7 * Math.min(1, marginOf(v) / 0.6) : 0;
                      const corrected = s.corrected.has(c.id) || (s.versions.get(c.id) ?? 1) > 1;
                      const flagged = s.flagged.has(c.id) && !(s.final && !live);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          aria-label={`${c.name}${v ? `, won by ${E.cands[w].short}` : ", not declared"}`}
                          onMouseEnter={() => setFocus(c.id)}
                          onFocus={() => setFocus(c.id)}
                          onClick={() => setFocus(c.id)}
                          onMouseLeave={() => setFocus(null)}
                          className={`relative h-[26px] w-[26px] rounded-[4px] ${v ? "" : "border border-dashed border-rule-strong"} ${
                            shown === c.id ? "outline outline-2 outline-offset-1 outline-ink" : ""
                          }`}
                        >
                          {v && <span className="absolute inset-0 rounded-[4px] transition-[opacity,background-color] duration-500" style={{ background: E.cands[w].color, opacity: depth }} />}
                          {(flagged || corrected) && (
                            <span className={`absolute -right-[3px] -top-[3px] h-[7px] w-[7px] rounded-full ring-2 ring-white ${corrected ? "bg-ink" : "bg-[#E9A23B]"}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <Detail id={shown} s={s} />
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px] text-text-secondary">
          {topSeats.map((i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              <Swatch E={E} c={i} /> {E.cands[i].short} won <span className="numeral text-ink">{seatsWon[i]}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[7px] w-[7px] rounded-full bg-[#E9A23B]" /> {live ? "flagged for a second look" : "sources disagree"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[7px] w-[7px] rounded-full bg-ink" /> {live ? "corrected after first publication" : "corrected at reconciliation"}
          </span>
        </p>
      </Card>

      {/* Row C: regions + margins */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Regions compared" note="Share of each region's counted vote, filling in as results arrive." className="lg:col-span-6">
          <div className="mt-4 space-y-2.5">
            {regionRows.map((row, ri) => (
              <div key={row.region} className="grid grid-cols-[minmax(0,8.5rem)_1fr_3rem] items-center gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-ink">{row.region}</p>
                  <p className="numeral text-[10px] text-text-faint">
                    {row.declared}/{row.size} declared
                  </p>
                </div>
                <div className={`flex h-[18px] gap-[2px] overflow-hidden rounded-full ${row.total ? "" : "border border-dashed border-rule-strong"}`}>
                  {row.total > 0 &&
                    E.cands.map((c, i) => (
                      <div
                        key={c.key}
                        onMouseMove={onTip(`reg:${ri}:${i}`)}
                        onMouseLeave={offTip}
                        className="h-full shrink-0 transition-[width] duration-700 ease-out"
                        style={{ width: `calc(${(row.votes[i] / row.total) * 100}% - 2px)`, background: c.color }}
                      />
                    ))}
                </div>
                <p className="numeral text-right text-[11px] text-text-secondary">{row.total ? pct(row.votes[0] / row.total, 0) : "–"}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-text-secondary">
            {E.cands.map((c, i) => (
              <span key={c.key} className="inline-flex items-center gap-1.5">
                <Swatch E={E} c={i} />
                {c.short}
              </span>
            ))}
            <span className="sm:ml-auto">right column: Barrow&apos;s share</span>
          </div>
        </Card>

        <Card
          title="Barrow minus Darboe, by constituency"
          note={`Percentage points, sorted. Above the line Barrow led; below it, Darboe.${live ? " Grey ticks: the same seat in 2021." : ""}`}
          className="lg:col-span-6"
        >
          <MarginChart s={s} onTip={onTip} offTip={offTip} />
        </Card>
      </div>

      {/* Row D: reconciliation */}
      <Card title="Reconciliation against the national declaration" note="The step that makes the final numbers trustworthy." className="mt-4">
        {live ? <LiveReconcile s={s} /> : <Reconcile s={s} />}
      </Card>

      <details className="mt-6 max-w-3xl text-[14px] leading-relaxed text-text-secondary">
        <summary className="cursor-pointer text-text">Sources, method and limits</summary>
        {live ? (
          <>
            <p className="mt-3">
              Results are entered as the Independent Electoral Commission declares each constituency, with a command-line tool
              that runs the same checks as this page before anything is published. Every sheet must name a real constituency,
              give a whole-number count for each of the seven candidates, and stay within that constituency&apos;s register.
              A repeat is dropped. A correction carries a higher version number and replaces the earlier figure. Unusual
              turnout or a swing of more than {SWING_FLAG * 100} points from 2021 is flagged but still published.
            </p>
            <p className="mt-3">
              Registered voters, polling centres and constituencies come from the IEC&apos;s 2026 register; the candidate list
              from its nomination notice, less two withdrawals. These are unofficial figures transcribed from public
              declarations. Only the IEC declares results, and its figures prevail wherever they differ. The lead marker is
              arithmetic, not a forecast: it appears once the lead is larger than the whole register of the constituencies
              still to declare.
            </p>
          </>
        ) : (
          <>
            <p className="mt-3">
              Constituency results come from two live transcriptions of the Independent Electoral Commission&apos;s
              declarations on 4 and 5 December 2021: Premium Times (source A, which also gives the order of declaration) and
              Gambiana (source B). National totals are the IEC&apos;s: Barrow 457,519, Darboe 238,253, Kandeh 105,902, Sallah
              32,435, Faal 17,206 and Jammeh 8,252, from 962,157 registered voters. Constituency names and regions follow the
              IEC&apos;s register.
            </p>
            <p className="mt-3">
              Neither transcription adds up to the IEC totals. They disagree in 24 cells, and some of B&apos;s are plain copy
              slips, such as one constituency&apos;s count pasted into the next. For each candidate the reconciler tries every
              combination of that candidate&apos;s disputed cells and keeps the smallest switch from A to B that closes the gap
              to the national total exactly. Five candidates have a single solution. Barrow has two, and the smaller one (2
              cells rather than 4) is taken; the difference is 50 votes in two constituencies and changes no winner.
            </p>
            <p className="mt-3">
              The replay keeps the real order of declaration, but its clock is compressed and evenly spaced, not the real
              announcement times. The lead marker is arithmetic, not a forecast: the lead is larger than the number of
              registered voters not yet counted.
            </p>
          </>
        )}
      </details>
      <details className="mt-3 text-[13px] text-text-secondary">
        <summary className="cursor-pointer text-text">All 53 constituencies as a table</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="numeral w-full min-w-[760px] text-left text-[12px]">
            <thead>
              <tr className="border-b border-rule text-text-faint">
                <th className="py-1.5 pr-3 font-normal">#</th>
                <th className="py-1.5 pr-3 font-normal">Constituency</th>
                <th className="py-1.5 pr-3 font-normal">Region</th>
                {E.cands.map((c) => (
                  <th key={c.key} className="py-1.5 pr-3 text-right font-normal">
                    {c.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {E.seats.map((c) => {
                const v = s.accepted.get(c.id);
                return (
                  <tr key={c.id} className="border-b border-[#2A2A2D]">
                    <td className="py-1 pr-3 text-text-faint">{c.id}</td>
                    <td className="py-1 pr-3 font-sans text-ink">{c.name}</td>
                    <td className="py-1 pr-3 font-sans">{c.region}</td>
                    {E.cands.map((k, i) => (
                      <td key={k.key} className={`py-1 pr-3 text-right ${s.corrected.get(c.id)?.has(i) ? "text-ink underline" : ""}`}>
                        {v ? fmt(v[i]) : "–"}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      {tip && (
        <div
          className="pointer-events-none absolute z-20 w-max max-w-[240px] rounded-[12px] border border-rule bg-[#0F0F0F] px-3 py-2 text-[12px] leading-snug text-text-secondary shadow-[0_6px_24px_rgba(12,10,9,0.08)]"
          style={{ left: tip.x + 14, top: tip.y + 14 }}
        >
          {tipBody(tip.key)}
        </div>
      )}
    </section>
  );
}

/* ================================================================ pieces */

/** Track an element's width so SVG charts draw at their real size and their
 * text stays legible on a phone instead of being scaled down with a viewBox. */
function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

function Swatch({ E, c }: { E: Election; c: number }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: E.cands[c].color }} aria-hidden="true" />;
}

function Kpi({ label, value, children, wide }: { label: string; value: string; children?: ReactNode; wide?: boolean }) {
  return (
    <div className={`min-w-0 rounded-[20px] border border-rule bg-[#0F0F0F] p-4 ${wide ? "col-span-2 lg:col-span-1" : ""}`}>
      <p className="truncate text-[11.5px] text-text-secondary">{label}</p>
      <p className="numeral mt-1.5 truncate text-[clamp(1.35rem,2.4vw,1.75rem)] leading-none text-ink">{value}</p>
      <div className="mt-2 min-h-[2.6em] text-[11.5px] leading-snug text-text-secondary">{children}</div>
    </div>
  );
}

function Card({ title, note, className = "", children }: { title: string; note?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-[20px] border border-rule bg-[#0F0F0F] p-4 sm:p-5 ${className}`}>
      <p className="text-[14px] font-medium text-ink">{title}</p>
      {note && <p className="mt-0.5 text-[12px] text-text-secondary">{note}</p>}
      {children}
    </div>
  );
}

function Detail({ id, s }: { id: number | null; s: State }) {
  const { E } = s;
  if (!id) {
    return <p className="text-[12px] text-text-secondary lg:col-span-3">The latest result appears here as it is published.</p>;
  }
  const c = E.byId.get(id)!;
  const v = s.accepted.get(id);
  const t = v ? sum(v) : 0;
  const fixes = s.corrected.get(id);
  const pos = s.order.indexOf(id);
  return (
    <div className="min-w-0 text-[12px] text-text-secondary lg:col-span-3 lg:border-l lg:border-rule lg:pl-5">
      <p className="text-[14px] text-ink">{c.name}</p>
      <p>
        {c.region}
        {pos >= 0 ? ` · result ${pos + 1} of ${E.seats.length}` : ""}
        {c.registered ? ` · ${fmt(c.registered)} registered` : ""}
      </p>
      <p>{v ? `${fmt(t)} valid votes${c.registered ? ` · turnout ${pct(t / c.registered)}` : ""}` : "not declared yet"}</p>
      {v && (
        <div className="mt-2.5 space-y-1">
          {E.cands.map((k, i) => (
            <div key={k.key} className="grid grid-cols-[3.8rem_1fr_3.4rem] items-center gap-2">
              <span className="truncate">{k.short}</span>
              <span className="h-[7px] overflow-hidden rounded-[2px] bg-surface">
                <span className="block h-full rounded-[2px]" style={{ width: `${(v[i] / t) * 100}%`, background: k.color }} />
              </span>
              <span className={`numeral text-right ${fixes?.has(i) ? "text-ink underline" : "text-text"}`}>{fmt(v[i])}</span>
            </div>
          ))}
        </div>
      )}
      {c.prev && (
        <p className="mt-2.5 text-[11.5px] leading-snug">
          2021 here: Barrow {pct(c.prev.npp)}, Darboe {pct(c.prev.udp)}
          {v ? `. Now ${pct(v[0] / t)} and ${pct(v[1] / t)}.` : "."}
        </p>
      )}
      {c.b && c.b.length > 0 && v && (
        <p className="mt-2.5 text-[11.5px] leading-snug">
          {c.b.map(([k, bv]) => (
            <span key={k} className="block">
              {E.cands[k].short}: A {fmt(c.a![k])}, B {fmt(bv)}
              {s.final ? (fixes?.has(k) ? ", B confirmed by the IEC total" : ", A kept") : ", unresolved"}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

function ShareChart({ s, hoverK, setHoverK }: { s: State; hoverK: number | null; setHoverK: (k: number | null) => void }) {
  const { E } = s;
  const TOTAL = E.seats.length;
  const [box, width] = useWidth<HTMLDivElement>(640);
  const W = Math.max(280, width);
  const narrow = W < 480;
  const H = narrow ? 220 : 250;
  const L = 34;
  const R = narrow ? 84 : 96;
  const T = 10;
  const B = 24;
  const yMax = 0.7;
  const x = (k: number) => L + ((k - 1) / (TOTAL - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / yMax) * (H - T - B);
  const h = s.history;
  const path = (c: number) => h.map((p, i) => `${i ? "L" : "M"}${x(p.k).toFixed(1)},${y(p.shares[c]).toFixed(1)}`).join("");
  const last = h[h.length - 1];
  const hp = hoverK != null ? h.find((p) => p.k === hoverK) : undefined;
  const order = [...E.cands.keys()].reverse();
  const top3 = last ? [...E.cands.keys()].sort((a, b) => last.shares[b] - last.shares[a]).slice(0, 3) : [];

  // End labels for the top three, nudged apart so they never collide.
  const ends = last
    ? top3
        .map((c) => ({ c, yy: y(last.shares[c]) }))
        .sort((a, b) => a.yy - b.yy)
        .reduce<{ c: number; yy: number }[]>((acc, e) => {
          const prev = acc[acc.length - 1];
          acc.push({ ...e, yy: prev ? Math.max(e.yy, prev.yy + 13) : e.yy });
          return acc;
        }, [])
    : [];

  const onMove = (e: MouseEvent<SVGRectElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const k = Math.round(((e.clientX - b.left) / b.width) * (TOTAL - 1)) + 1;
    setHoverK(Math.max(1, Math.min(last ? last.k : 1, k)));
  };

  return (
    <div ref={box} className="relative mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label="Each candidate's share of the votes counted so far, after each declaration">
        {[0, 0.2, 0.4, 0.6].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#2A2A2D" />
            <text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#8C8C92">
              {v * 100}%
            </text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(0.5)} y2={y(0.5)} stroke="#8C8C92" strokeDasharray="3 4" />
        <text x={L + 4} y={y(0.5) - 4} fontSize="9.5" fill="#9A9AA0">
          majority
        </text>
        {(narrow ? [1, 20, 40, 53] : [1, 10, 20, 30, 40, 53]).map((k) => (
          <text key={k} x={x(k)} y={H - 7} textAnchor="middle" fontSize="10" fill="#8C8C92">
            {k}
          </text>
        ))}
        {s.clinch && (
          <g>
            <line x1={x(s.clinch.k)} x2={x(s.clinch.k)} y1={T} y2={H - B} stroke="#FAFAF9" strokeDasharray="2 3" />
            <text x={x(s.clinch.k) - 4} y={T + 9} textAnchor="end" fontSize="9.5" fill="#FAFAF9">
              out of reach
            </text>
          </g>
        )}
        {h.length === 0 && (
          <text x={(L + W - R) / 2} y={H / 2} textAnchor="middle" fontSize="11" fill="#8C8C92">
            Lines start with the first result
          </text>
        )}
        {h.length > 0 &&
          order.map((c) => (
            <path
              key={c}
              d={path(c)}
              fill="none"
              stroke={E.cands[c].color}
              strokeWidth={top3.includes(c) ? 2 : 1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={top3.includes(c) ? 1 : 0.7}
            />
          ))}
        {last &&
          order.map((c) => (
            <circle key={c} cx={x(last.k)} cy={y(last.shares[c])} r={top3.includes(c) ? 4 : 3} fill={E.cands[c].color} stroke="#0F0F0F" strokeWidth="2" />
          ))}
        {ends.map((e) => (
          <text key={e.c} x={x(last!.k) + 9} y={e.yy + 3.5} fontSize="10.5" fill="#FAFAF9">
            {E.cands[e.c].short} {pct(last!.shares[e.c])}
          </text>
        ))}
        {hp && (
          <g>
            <line x1={x(hp.k)} x2={x(hp.k)} y1={T} y2={H - B} stroke="#A4A4AA" />
            {top3.map((c) => (
              <circle key={c} cx={x(hp.k)} cy={y(hp.shares[c])} r="4" fill={E.cands[c].color} stroke="#0F0F0F" strokeWidth="2" />
            ))}
          </g>
        )}
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHoverK(null)} />
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 z-10 w-max rounded-[12px] border border-rule bg-[#0F0F0F] px-3 py-2 text-[11.5px] leading-snug text-text-secondary shadow-[0_6px_24px_rgba(12,10,9,0.08)]"
          style={x(hp.k) / W > 0.55 ? { right: `${(1 - x(hp.k) / W) * 100 + 2}%` } : { left: `${(x(hp.k) / W) * 100 + 2}%` }}
        >
          <p className="text-ink">
            After result {hp.k}: {E.byId.get(hp.id)?.name}
          </p>
          {E.cands.map((c, i) => (
            <p key={c.key} className="flex items-center gap-1.5">
              <Swatch E={E} c={i} />
              <span>{c.short}</span>
              <span className="numeral ml-auto pl-4 text-ink">{pct(hp.shares[i])}</span>
            </p>
          ))}
        </div>
      )}
      <p className="mt-1 text-[11px] text-text-faint">Declarations, 1 to {TOTAL}</p>
    </div>
  );
}

function MarginChart({ s, onTip, offTip }: { s: State; onTip: (key: string) => (e: MouseEvent) => void; offTip: () => void }) {
  const { E } = s;
  const [box, width] = useWidth<HTMLDivElement>(560);
  const W = Math.max(280, width);
  const H = 236;
  const L = 34;
  const R = 6;
  const T = 8;
  const B = 10;
  const lo = -0.5;
  const hi = 0.9;
  const y = (v: number) => T + ((hi - Math.max(lo, Math.min(hi, v))) / (hi - lo)) * (H - T - B);
  const slot = (W - L - R) / E.seats.length;
  const rows = s.order
    .map((id) => {
      const v = s.accepted.get(id)!;
      const p = E.byId.get(id)!.prev;
      return { id, m: (v[0] - v[1]) / sum(v), prev: p ? p.npp - p.udp : null };
    })
    .sort((a, b) => b.m - a.m);
  const darboeAhead = rows.filter((r) => r.m < 0).length;
  return (
    <div ref={box} className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label="Barrow's margin over Darboe in each declared constituency, sorted">
        {[-0.4, 0, 0.4, 0.8].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#9A9AA0" : "#2A2A2D"} />
            <text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#8C8C92">
              {v > 0 ? "+" : v < 0 ? "−" : ""}
              {Math.round(Math.abs(v * 100))}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const top = r.m >= 0 ? y(r.m) : y(0);
          const hgt = Math.max(1, Math.abs(y(r.m) - y(0)));
          return (
            <g key={r.id} onMouseMove={onTip(`mar:${r.id}`)} onMouseLeave={offTip}>
              <rect x={L + i * slot} y={T} width={slot} height={H - T - B} fill="transparent" />
              <rect x={L + i * slot + 1} y={top} width={Math.max(1, slot - 2)} height={hgt} rx="6" fill={r.m >= 0 ? E.cands[0].color : E.cands[1].color} />
              {r.prev !== null && <line x1={L + i * slot} x2={L + (i + 1) * slot} y1={y(r.prev)} y2={y(r.prev)} stroke="#A4A4AA" strokeWidth="2" />}
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-[11.5px] text-text-secondary">
        {rows.length ? `Barrow ahead of Darboe in ${rows.length - darboeAhead} of ${rows.length} declared; Darboe ahead in ${darboeAhead}.` : "Bars appear as constituencies are declared."}
      </p>
      {rows.length > 2 && (
        <div className="mt-3 grid grid-cols-2 gap-4 border-t border-rule pt-3 text-[11.5px]">
          {[
            { label: "Barrow's strongest", list: rows.slice(0, 3) },
            { label: "Darboe's strongest", list: [...rows].reverse().slice(0, 3) }
          ].map((g) => (
            <div key={g.label} className="min-w-0">
              <p className="text-text-faint">{g.label}</p>
              {g.list.map((r) => (
                <p key={r.id} className="flex justify-between gap-2 text-text-secondary">
                  <span className="truncate">{E.byId.get(r.id)!.name}</span>
                  <span className="numeral text-ink">
                    {r.m > 0 ? "+" : "−"}
                    {Math.abs(r.m * 100).toFixed(0)}
                  </span>
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================ the reading */

function roundOf(s: State): Round {
  const { E } = s;
  return {
    year: E.year,
    cands: E.cands.map((c) => ({ key: c.key, short: c.short, name: c.name })),
    seats: E.seats.map((seat) => ({ name: seat.name, region: seat.region, votes: s.accepted.get(seat.id) ?? null })),
    regions: E.regions,
    registered: E.registered
  };
}

function Verdict({ s }: { s: State }) {
  const { E } = s;
  const n = s.accepted.size;
  const version = s.version;
  const final = s.final;
  // Recomputed once per published result, not per animation frame. The state
  // object is mutated in place, so its count and version are the real inputs.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const a = useMemo(() => analyse(roundOf(s), E.live ? round2021() : null, final), [s, E, n, version, final]);
  return (
    <div className="mt-4 rounded-[20px] border border-rule bg-[#0F0F0F] p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p className="text-[14px] font-medium text-ink">{final ? "The verdict" : "The reading so far"}</p>
        <p className="text-[12px] text-text-secondary">
          {E.live ? "Compared with 2021 in the same constituencies. " : ""}Arithmetic on declared totals, recomputed with every result; not a forecast.
        </p>
      </div>
      <p className="display mt-3 max-w-4xl text-[clamp(0.891rem,1.61vw,1.14rem)] leading-snug text-ink">{a.headline}</p>
      {a.findings.length > 0 && (
        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 border-t border-rule pt-5 sm:grid-cols-2 lg:grid-cols-3">
          {a.findings.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="text-[11.5px] text-text-secondary">{f.label}</dt>
              <dd className="numeral mt-1 text-[20px] leading-none text-ink">{f.value}</dd>
              <dd className="mt-2 text-[13px] leading-relaxed text-text-secondary">{f.text}</dd>
            </div>
          ))}
        </dl>
      )}
      {a.compare && a.compare.swings.length >= 3 && (
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-rule pt-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SwingScatter a={a} color={E.cands[E.cands.findIndex((c) => c.key === a.compare!.key)].color} />
          </div>
          <div className="lg:col-span-5">
            <RegionSwing a={a} color={E.cands[E.cands.findIndex((c) => c.key === a.compare!.key)].color} />
          </div>
        </div>
      )}
    </div>
  );
}

function SwingScatter({ a, color }: { a: Analysis; color: string }) {
  const c = a.compare!;
  const [box, width] = useWidth<HTMLDivElement>(620);
  const [hover, setHover] = useState<number | null>(null);
  const W = Math.max(280, width);
  const H = Math.min(340, Math.max(240, W * 0.55));
  const L = 38;
  const R = 10;
  const T = 10;
  const B = 30;
  const vals = c.swings.flatMap((x) => [x.prev, x.cur]);
  const lo = Math.max(0, Math.floor(Math.min(...vals) * 10) / 10);
  const hi = Math.min(1, Math.ceil(Math.max(...vals) * 10) / 10);
  const x = (v: number) => L + ((v - lo) / (hi - lo)) * (W - L - R);
  const y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const ticks: number[] = [];
  for (let t = lo; t <= hi + 1e-9; t += W < 420 ? 0.2 : 0.1) ticks.push(Math.round(t * 10) / 10);
  const h = hover !== null ? c.swings[hover] : null;
  const fitOk = Number.isFinite(c.slope);
  return (
    <div ref={box}>
      <p className="text-[13px] font-medium text-ink">
        {c.short}&apos;s share, {c.year} against now
      </p>
      <p className="mt-0.5 text-[12px] text-text-secondary">
        One dot per constituency. Above the dashed line {c.short} gained; below it, lost. The solid line is the fitted trend.
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="mt-3 block max-w-full" role="img" aria-label={`Each constituency's ${c.short} share in ${c.year} against now`} onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#2A2A2D" />
            <line x1={x(t)} x2={x(t)} y1={T} y2={H - B} stroke="#232326" />
            <text x={L - 6} y={y(t) + 3.5} textAnchor="end" fontSize="10" fill="#8C8C92">
              {Math.round(t * 100)}%
            </text>
            <text x={x(t)} y={H - B + 14} textAnchor="middle" fontSize="10" fill="#8C8C92">
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}
        <text x={W - R} y={H - 3} textAnchor="end" fontSize="10" fill="#9A9AA0">
          {c.year} share →
        </text>
        <line x1={x(lo)} y1={y(lo)} x2={x(hi)} y2={y(hi)} stroke="#8C8C92" strokeDasharray="4 4" />
        {fitOk && (
          <line
            x1={x(lo)}
            y1={y(Math.min(hi, Math.max(lo, c.intercept + c.slope * lo)))}
            x2={x(hi)}
            y2={y(Math.min(hi, Math.max(lo, c.intercept + c.slope * hi)))}
            stroke="#FAFAF9"
            strokeWidth="2"
          />
        )}
        {c.swings.map((d, i) => (
          <g key={d.name} onMouseEnter={() => setHover(i)}>
            <circle cx={x(d.prev)} cy={y(d.cur)} r="11" fill="transparent" />
            <circle cx={x(d.prev)} cy={y(d.cur)} r={hover === i ? 6 : 4.5} fill={color} fillOpacity={hover === null || hover === i ? 0.9 : 0.35} stroke="#0F0F0F" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
      <p className="numeral mt-2 min-h-[1.4em] text-[12px] text-ink">
        {h
          ? `${h.name} (${h.region}): ${(h.prev * 100).toFixed(1)}% → ${(h.cur * 100).toFixed(1)}%, ${h.swing >= 0 ? "+" : "−"}${Math.abs(h.swing * 100).toFixed(1)} pts`
          : fitOk
            ? `trend: now = ${c.intercept.toFixed(2)} + ${c.slope.toFixed(2)} × ${c.year} share · R² ${c.r2.toFixed(2)} · n ${c.swings.length}`
            : ""}
      </p>
    </div>
  );
}

function RegionSwing({ a, color }: { a: Analysis; color: string }) {
  const c = a.compare!;
  const rows = [...c.regionSwing].sort((p, q) => q.swing - p.swing);
  const m = Math.max(0.02, ...rows.map((r) => Math.abs(r.swing)));
  return (
    <div>
      <p className="text-[13px] font-medium text-ink">Swing by region</p>
      <p className="mt-0.5 text-[12px] text-text-secondary">
        Change in {c.short}&apos;s share since {c.year}, points, in the constituencies declared in both.
      </p>
      <div className="mt-4 space-y-2.5">
        {rows.map((r) => {
          const w = (Math.abs(r.swing) / m) * 50;
          return (
            <div key={r.region} className="grid grid-cols-[6.5rem_1fr_3.2rem] items-center gap-2 text-[12px]">
              <span className="truncate text-text-secondary">
                {r.region} <span className="text-text-faint">{r.seats}</span>
              </span>
              <span className="relative h-3.5">
                <span className="absolute inset-y-0 left-1/2 w-px bg-[#8C8C92]" aria-hidden="true" />
                <span
                  className="absolute inset-y-0.5 rounded-[3px]"
                  style={{
                    background: r.swing >= 0 ? color : "#8C8C92",
                    left: r.swing >= 0 ? "50%" : `${50 - w}%`,
                    width: `${Math.max(0.5, w)}%`
                  }}
                />
              </span>
              <span className="numeral text-right text-ink">
                {r.swing >= 0 ? "+" : "−"}
                {Math.abs(r.swing * 100).toFixed(1)}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11.5px] text-text-faint">Grey: {c.short} lost ground. Small numbers: constituencies compared.</p>
    </div>
  );
}

function Reconcile({ s }: { s: State }) {
  const { E } = s;
  const flaggedIds = [...s.flagged].sort((a, b) => a - b);
  if (!s.recon) {
    return (
      <div className="mt-3 grid grid-cols-1 gap-4 text-[12.5px] text-text-secondary lg:grid-cols-12">
        <p className="leading-relaxed lg:col-span-5">
          Every sheet is checked against a second, independent transcription. Where they differ, the first source&apos;s
          figure is used for now and the cell is flagged. When the IEC declares the national totals, the reconciler finds
          which flagged cells explain the difference and corrects only those.
        </p>
        <div className="lg:col-span-7">
          <p className="numeral text-ink">
            {s.counts.flags} flagged cells in {flaggedIds.length} constituencies · waiting for the national declaration
          </p>
          <p className="mt-1.5 leading-relaxed">{flaggedIds.length ? flaggedIds.map((q) => E.byId.get(q)!.name).join(" · ") : "No disagreements yet."}</p>
        </div>
      </div>
    );
  }
  const r = s.recon;
  return (
    <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="overflow-x-auto lg:col-span-6">
        <table className="numeral w-full min-w-[420px] text-[12px]">
          <thead>
            <tr className="border-b border-rule text-left text-text-faint">
              <th className="py-1.5 pr-2 font-normal">Candidate</th>
              <th className="py-1.5 pr-2 text-right font-normal">IEC total</th>
              <th className="py-1.5 pr-2 text-right font-normal">Sheets (A)</th>
              <th className="py-1.5 pr-2 text-right font-normal">Gap</th>
              <th className="py-1.5 text-right font-normal">After</th>
            </tr>
          </thead>
          <tbody>
            {r.check.map((c, i) => (
              <tr key={i} className="border-b border-[#2A2A2D]">
                <td className="py-1.5 pr-2 font-sans text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Swatch E={E} c={i} />
                    {E.cands[i].short}
                  </span>
                </td>
                <td className="py-1.5 pr-2 text-right text-ink">{fmt(NATIONAL_2021.votes[i])}</td>
                <td className="py-1.5 pr-2 text-right">{fmt(c.sumA)}</td>
                <td className={`py-1.5 pr-2 text-right ${c.gap ? "text-[#E9A23B]" : ""}`}>{c.gap ? signed(c.gap) : "0"}</td>
                <td className="py-1.5 text-right text-ink">{s.final ? (c.residual === 0 ? "0 ✓" : signed(c.residual)) : "…"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:col-span-6">
        <p className="text-[12px] text-text-secondary">
          Corrections applied. Each is source B&apos;s figure, chosen because it is the smallest change that makes that
          candidate&apos;s total exact.
        </p>
        <ul className="numeral mt-2 space-y-1 text-[12px]">
          {r.corrections.map((c) => (
            <li key={`${c.seq}-${c.cand}`} className="flex items-center gap-2 border-b border-[#2A2A2D] py-1">
              <Swatch E={E} c={c.cand} />
              <span className="font-sans text-ink">{c.name}</span>
              <span className="font-sans text-text-faint">{E.cands[c.cand].short}</span>
              <span className="ml-auto text-text-secondary">
                {fmt(c.from)} → <span className="text-ink">{fmt(c.to)}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11.5px] text-text-secondary">
          The other {s.counts.flags - r.corrections.length} flagged cells keep source A. Barrow&apos;s fix has one alternative
          (four cells instead of two, 50 votes apart); every other fix is the only one possible.
        </p>
      </div>
    </div>
  );
}

function LiveReconcile({ s }: { s: State }) {
  const { E } = s;
  const flaggedIds = [...s.flagged];
  if (!s.liveCheck) {
    return (
      <div className="mt-3 grid grid-cols-1 gap-4 text-[12.5px] text-text-secondary lg:grid-cols-12">
        <p className="leading-relaxed lg:col-span-5">
          When the IEC declares the national totals, the sum of the 53 constituency results here is checked against them,
          candidate by candidate. Any difference is shown, traced to the constituency sheets, and corrected with a new
          version rather than adjusted silently.
        </p>
        <div className="lg:col-span-7">
          <p className="numeral text-ink">
            {s.counts.flags} flags in {flaggedIds.length} constituencies · waiting for the national declaration
          </p>
          <p className="mt-1.5 leading-relaxed">{flaggedIds.length ? flaggedIds.map((q) => E.byId.get(q)!.name).join(" · ") : "Nothing flagged yet."}</p>
        </div>
      </div>
    );
  }
  const { national, sums } = s.liveCheck;
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="numeral w-full min-w-[480px] max-w-[720px] text-[12px]">
        <thead>
          <tr className="border-b border-rule text-left text-text-faint">
            <th className="py-1.5 pr-2 font-normal">Candidate</th>
            <th className="py-1.5 pr-2 text-right font-normal">IEC total</th>
            <th className="py-1.5 pr-2 text-right font-normal">Sum of constituencies</th>
            <th className="py-1.5 text-right font-normal">Gap</th>
          </tr>
        </thead>
        <tbody>
          {E.cands.map((c, i) => (
            <tr key={c.key} className="border-b border-[#2A2A2D]">
              <td className="py-1.5 pr-2 font-sans text-ink">
                <span className="inline-flex items-center gap-1.5">
                  <Swatch E={E} c={i} />
                  {c.short}
                </span>
              </td>
              <td className="py-1.5 pr-2 text-right text-ink">{fmt(national[i])}</td>
              <td className="py-1.5 pr-2 text-right">{fmt(sums[i])}</td>
              <td className={`py-1.5 text-right ${national[i] !== sums[i] ? "text-[#E9A23B]" : "text-ink"}`}>{national[i] === sums[i] ? "0 ✓" : signed(national[i] - sums[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
