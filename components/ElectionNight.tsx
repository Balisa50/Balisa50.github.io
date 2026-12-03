"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import {
  CANDIDATES,
  CONSTITUENCIES,
  NATIONAL,
  NC,
  REGIONS,
  reconcile,
  sum,
  winnerOf,
  type Reconciliation
} from "@/lib/gambia2021";

/**
 * The Gambia, 4 December 2021: election night replayed through a results
 * pipeline.
 *
 * The 53 constituency sheets arrive in the order the IEC declared them. Each
 * one is a message carried through five stages of real code (receive,
 * validate, cross-check, aggregate, publish), and every chart on the dashboard
 * is drawn only from what has reached the publish stage. When the national
 * declaration arrives last, the reconciler checks the constituency sums against
 * it and applies the corrections it finds. Nothing on the dashboard is
 * precomputed or updated by hand.
 */

const STAGES = [
  { name: "Receive", note: "IEC reads out a sheet" },
  { name: "Validate", note: "counts, schema, repeats" },
  { name: "Cross-check", note: "against a 2nd transcription" },
  { name: "Aggregate", note: "national and regional totals" },
  { name: "Publish", note: "new dashboard version" }
];
const SPEEDS = [1, 3, 10];
const SHEET_EVERY_S = 1.6; // one sheet every 1.6 s at 1x: the night in about 90 s
const BASE_HOP_MS = 480;
const TOTAL = CONSTITUENCIES.length;
const BY_SEQ = new Map(CONSTITUENCIES.map((c) => [c.seq, c]));
const REGION_SIZE = new Map(REGIONS.map((r) => [r, CONSTITUENCIES.filter((c) => c.region === r).length]));
const COL_MAX = 500_000;

type Tone = "ok" | "warn" | "muted" | "info";
type Fault = "duplicate" | "negative" | "missing";
interface Token {
  uid: number;
  kind: "sheet" | "faulty" | "declaration";
  seq: number;
  label: string;
  votes: number[];
  fault?: Fault;
  stage: number;
  enteredAt: number;
  status: "moving" | "held" | "dropped" | "done";
  endedAt?: number;
}
type NewToken = Omit<Token, "uid" | "stage" | "enteredAt" | "status">;
interface Snapshot {
  k: number;
  seq: number;
  shares: number[];
}
interface State {
  t: number;
  /** performance.now() at the last frame, so render stays pure. */
  now: number;
  next: number;
  tokens: Token[];
  accepted: Map<number, number[]>;
  order: number[];
  disputed: Set<number>;
  corrected: Map<number, Set<number>>;
  totals: number[];
  counts: { received: number; passed: number; held: number; dropped: number; disputes: number };
  history: Snapshot[];
  version: number;
  clinch: { k: number; seq: number; lead: number; outstanding: number } | null;
  recon: Reconciliation | null;
  declarationSent: boolean;
  final: boolean;
  log: { id: number; text: string; tone: Tone }[];
  uid: number;
  seed: number;
}

const fresh = (): State => ({
  t: 0,
  now: 0,
  next: 0,
  tokens: [],
  accepted: new Map(),
  order: [],
  disputed: new Set(),
  corrected: new Map(),
  totals: Array(NC).fill(0),
  counts: { received: 0, passed: 0, held: 0, dropped: 0, disputes: 0 },
  history: [],
  version: 0,
  clinch: null,
  recon: null,
  declarationSent: false,
  final: false,
  log: [],
  uid: 1,
  seed: 20211204
});

const fmt = (v: number) => Math.round(v).toLocaleString("en-GB");
const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v))}`;
const stamp = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const rand = (s: State) => {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
};
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const marginOf = (v: number[]) => {
  const t = sum(v);
  const sorted = [...v].sort((a, b) => b - a);
  return t ? (sorted[0] - sorted[1]) / t : 0;
};

/* ------------------------------------------------------------ pipeline */

function log(s: State, text: string, tone: Tone) {
  s.log.unshift({ id: s.uid++, text: `${stamp(s.t)}  ${text}`, tone });
  if (s.log.length > 9) s.log.pop();
}
function recomputeTotals(s: State) {
  s.totals = Array.from({ length: NC }, (_, c) => sum([...s.accepted.values()].map((v) => v[c])));
}

/** The code each stage runs when a message enters it. */
function enter(s: State, tk: Token, stage: number, now: number) {
  tk.stage = stage;
  tk.enteredAt = now;
  const end = (status: Token["status"]) => {
    tk.status = status;
    tk.endedAt = now;
  };

  if (tk.kind === "declaration") {
    if (stage === 1) {
      const ok = sum(tk.votes) === NATIONAL.valid;
      log(s, `national declaration ${ok ? "valid" : "INVALID"}: ${fmt(sum(tk.votes))} votes`, ok ? "info" : "warn");
    } else if (stage === 2) {
      s.recon = reconcile(CONSTITUENCIES, tk.votes);
      const gaps = s.recon.check
        .map((c, i) => (c.gap ? `${CANDIDATES[i].key} ${signed(c.gap)}` : null))
        .filter(Boolean)
        .join(", ");
      log(s, `IEC minus sheets: ${gaps}`, "warn");
    } else if (stage === 3 && s.recon) {
      for (const c of s.recon.corrections) {
        const v = s.accepted.get(c.seq);
        if (!v) continue;
        v[c.cand] = c.to;
        if (!s.corrected.has(c.seq)) s.corrected.set(c.seq, new Set());
        s.corrected.get(c.seq)!.add(c.cand);
        log(s, `${c.name} ${CANDIDATES[c.cand].key} ${fmt(c.from)} → ${fmt(c.to)} (source B)`, "ok");
      }
      recomputeTotals(s);
    } else if (stage === 4) {
      s.version++;
      const tot = sum(s.totals);
      s.history[s.history.length - 1] = { k: TOTAL, seq: TOTAL, shares: s.totals.map((v) => v / tot) };
      const match = s.totals.every((v, i) => v === tk.votes[i]);
      s.final = true;
      log(s, match ? "final published: equals IEC totals to the vote" : "final published with a residual", match ? "ok" : "warn");
      end("done");
    }
    return;
  }

  if (stage === 0) {
    s.counts.received++;
  } else if (stage === 1) {
    let problem: { kind: "held" | "dropped"; why: string } | null = null;
    if (tk.votes.length !== NC) problem = { kind: "held", why: `${tk.votes.length} of ${NC} candidate counts` };
    else if (tk.votes.some((v) => !Number.isInteger(v) || v < 0)) {
      const c = tk.votes.findIndex((v) => !Number.isInteger(v) || v < 0);
      problem = { kind: "held", why: `negative count for ${CANDIDATES[c].short}` };
    } else if (s.accepted.has(tk.seq)) problem = { kind: "dropped", why: `#${tk.seq} already declared` };
    if (problem) {
      end(problem.kind);
      if (problem.kind === "held") s.counts.held++;
      else s.counts.dropped++;
      log(s, `${problem.kind}: ${problem.why}`, problem.kind === "held" ? "warn" : "muted");
      return;
    }
    s.counts.passed++;
  } else if (stage === 2) {
    const c = BY_SEQ.get(tk.seq)!;
    if (c.b.length) {
      s.disputed.add(tk.seq);
      s.counts.disputes += c.b.length;
      const [k, v] = c.b[0];
      log(
        s,
        c.b.length === 1
          ? `${c.name}: sources differ on ${CANDIDATES[k].key}, ${fmt(c.a[k])} vs ${fmt(v)}`
          : `${c.name}: sources differ on ${c.b.length} counts`,
        "warn"
      );
    }
  } else if (stage === 3) {
    s.accepted.set(tk.seq, tk.votes.slice());
    s.order.push(tk.seq);
    recomputeTotals(s);
    const c = BY_SEQ.get(tk.seq)!;
    const w = winnerOf(tk.votes);
    log(s, `#${tk.seq} ${c.name} · ${CANDIDATES[w].short} ${pct(tk.votes[w] / sum(tk.votes))}`, "ok");
  } else if (stage === 4) {
    s.version++;
    const tot = sum(s.totals);
    s.history.push({ k: s.accepted.size, seq: tk.seq, shares: s.totals.map((v) => v / tot) });
    const ranked = [...s.totals].sort((a, b) => b - a);
    const lead = ranked[0] - ranked[1];
    const outstanding = NATIONAL.registered - tot;
    if (!s.clinch && lead > outstanding) {
      s.clinch = { k: s.accepted.size, seq: tk.seq, lead, outstanding };
      log(s, `decided: lead ${fmt(lead)} > ${fmt(outstanding)} votes still possible`, "info");
    }
    end("done");
  }
}

function spawn(s: State, tk: NewToken, now: number) {
  const full: Token = { ...tk, uid: s.uid++, stage: 0, enteredAt: now, status: "moving" };
  s.tokens.push(full);
  enter(s, full, 0, now);
}
function sheetToken(seq: number): NewToken {
  return { kind: "sheet", seq, label: `#${seq}`, votes: BY_SEQ.get(seq)!.a.slice() };
}
function maybeDeclare(s: State, now: number) {
  if (!s.declarationSent && s.next >= TOTAL && s.accepted.size === TOTAL && s.tokens.every((t) => t.status !== "moving")) {
    s.declarationSent = true;
    log(s, "IEC national declaration received", "info");
    spawn(s, { kind: "declaration", seq: 0, label: "IEC national", votes: NATIONAL.votes.slice() }, now);
  }
}

/* ------------------------------------------------------------ component */

export function ElectionNight() {
  // The simulation is one mutable object, advanced by the animation loop. It
  // lives in state so render reads it directly; the loop holds the same object
  // through a ref and a frame counter asks React to draw it again.
  const [sim, setSim] = useState<State>(fresh);
  const st = useRef<State>(sim);
  const [, setFrame] = useState(0);
  const [wantPlay, setWantPlay] = useState(true);
  const [touched, setTouched] = useState(false);
  const [speed, setSpeed] = useState(1);
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches, () => false);
  // With reduced motion the replay waits for an explicit start.
  const playing = wantPlay && (!reduced || touched);
  const setPlaying = (v: boolean) => {
    setTouched(true);
    setWantPlay(v);
  };
  const [focus, setFocus] = useState<number | null>(null);
  const [hoverK, setHoverK] = useState<number | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; key: string } | null>(null);
  const rootRef = useRef<HTMLElement>(null);
  const playingRef = useRef(true);
  const speedRef = useRef(1);
  const visibleRef = useRef(false);
  const repaint = useCallback(() => setFrame((f) => (f + 1) % 1e6), []);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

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
      const active = playingRef.current && visibleRef.current && !document.hidden;
      const hop = reduced ? 0 : BASE_HOP_MS / Math.sqrt(speedRef.current);
      if (active && !s.final) {
        s.t += dt * speedRef.current;
        while (s.next < TOTAL && s.t >= (s.next + 0.3) * SHEET_EVERY_S) {
          spawn(s, sheetToken(CONSTITUENCIES[s.next++].seq), now);
        }
      }
      if (active || s.tokens.length) {
        if (active) {
          for (const tk of s.tokens) {
            while (tk.status === "moving" && now - tk.enteredAt >= hop) enter(s, tk, tk.stage + 1, tk.enteredAt + hop);
          }
          maybeDeclare(s, now);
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
  const injectFault = () => {
    const s = st.current;
    const now = performance.now();
    const r = rand(s);
    const pick = CONSTITUENCIES[Math.floor(rand(s) * TOTAL)];
    let tk: NewToken;
    if (r < 0.34 && s.order.length) {
      const seq = s.order[Math.floor(rand(s) * s.order.length)];
      tk = { kind: "faulty", seq, label: `#${seq} again`, votes: BY_SEQ.get(seq)!.a.slice(), fault: "duplicate" };
    } else if (r < 0.67) {
      const v = pick.a.slice();
      v[1 + Math.floor(rand(s) * (NC - 1))] *= -1;
      tk = { kind: "faulty", seq: pick.seq, label: "bad sheet", votes: v, fault: "negative" };
    } else {
      tk = { kind: "faulty", seq: pick.seq, label: "bad sheet", votes: pick.a.slice(0, NC - 1), fault: "missing" };
    }
    spawn(s, tk, now);
    if (!playing) setPlaying(true);
    repaint();
  };
  const skipToEnd = () => {
    const s = st.current;
    const now = performance.now();
    const drain = () => {
      for (const tk of s.tokens) while (tk.status === "moving") enter(s, tk, tk.stage + 1, now);
    };
    drain();
    while (s.next < TOTAL) {
      s.t = Math.max(s.t, (s.next + 0.3) * SHEET_EVERY_S);
      spawn(s, sheetToken(CONSTITUENCIES[s.next++].seq), now);
      drain();
    }
    maybeDeclare(s, now);
    drain();
    repaint();
  };
  const replay = () => {
    const f = fresh();
    st.current = f;
    setSim(f);
    setFocus(null);
    setHoverK(null);
    setPlaying(true);
    repaint();
  };

  /* ------------------------------------------------------------ derived */
  const n = s.accepted.size;
  const counted = sum(s.totals);
  const shares = s.totals.map((v) => (counted ? v / counted : 0));
  const rank = [...CANDIDATES.keys()].sort((a, b) => s.totals[b] - s.totals[a]);
  const leader = rank[0];
  const lead = s.totals[rank[0]] - s.totals[rank[1]];
  const outstanding = NATIONAL.registered - counted;
  const latestSeq = s.order.length ? s.order[s.order.length - 1] : null;
  const shown = focus ?? latestSeq;
  const hopMs = reduced ? 0 : BASE_HOP_MS / Math.sqrt(speed);
  const nowMs = s.now;
  const live = playing && !s.final;

  const regionRows = REGIONS.map((r) => {
    const seqs = s.order.filter((q) => BY_SEQ.get(q)!.region === r);
    const v = Array.from({ length: NC }, (_, c) => sum(seqs.map((q) => s.accepted.get(q)![c])));
    return { region: r, declared: seqs.length, size: REGION_SIZE.get(r)!, votes: v, total: sum(v) };
  });
  const seatsWon = Array(NC).fill(0);
  for (const v of s.accepted.values()) seatsWon[winnerOf(v)]++;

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
          <p className="font-medium text-ink">{CANDIDATES[c].name}</p>
          <p>{CANDIDATES[c].party}</p>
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
            {CANDIDATES[c].short}: <span className="numeral text-ink">{fmt(row.votes[c])}</span> ·{" "}
            {pct(row.total ? row.votes[c] / row.total : 0)}
          </p>
          <p>
            {row.declared} of {row.size} constituencies declared
          </p>
        </>
      );
    }
    if (kind === "mar") {
      const c = BY_SEQ.get(+a)!;
      const v = s.accepted.get(c.seq);
      if (!v) return null;
      const t = sum(v);
      return (
        <>
          <p className="font-medium text-ink">{c.name}</p>
          <p>{c.region}</p>
          <p className="numeral mt-1 text-ink">
            Barrow {pct(v[0] / t)} · Darboe {pct(v[1] / t)}
          </p>
          <p>Margin {(((v[0] - v[1]) / t) * 100).toFixed(1)} points</p>
        </>
      );
    }
    return null;
  };

  /* ------------------------------------------------------------ render */
  return (
    <section
      ref={rootRef}
      id="election"
      aria-labelledby="election-heading"
      className="relative mx-auto w-full max-w-[1320px] border-t border-border px-4 py-20 sm:px-8"
      onMouseLeave={offTip}
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Live system · real data</p>
          <h2 id="election-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
            The Gambia votes, 4 December 2021
          </h2>
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary lg:col-span-5 lg:pt-10">
          The presidential election, replayed. All 53 constituency results arrive in the order the
          electoral commission declared them, and each passes through the pipeline below before the
          dashboard changes. Two news transcriptions of that night disagree in 24 places. The
          pipeline flags each one, and when the national result arrives it works out which version
          was right.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-3 text-[13px]">
        <span
          className={`inline-flex items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-[12px] font-medium ${
            s.final ? "bg-ink text-white" : live ? "bg-accent-soft text-ink" : "bg-surface text-text-secondary"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${s.final ? "bg-white" : live ? "animate-pulse bg-accent" : "bg-text-faint"}`}
            aria-hidden="true"
          />
          {s.final ? "Final · certified totals" : live ? "Live replay" : "Paused"}
        </span>
        <span className="numeral rounded-[6px] border border-rule bg-white px-2.5 py-1.5 text-ink">
          {stamp(s.t)} · sheet {n}/{TOTAL}
        </span>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          disabled={s.final}
          className="rounded-[6px] border border-rule-strong bg-white px-3 py-1.5 text-ink hover:border-ink disabled:opacity-40"
        >
          {playing ? "Pause" : s.t === 0 ? "Start" : "Resume"}
        </button>
        <div role="group" aria-label="Speed" className="inline-flex overflow-hidden rounded-[6px] border border-rule-strong">
          {SPEEDS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={speed === v}
              onClick={() => setSpeed(v)}
              className={`px-2.5 py-1.5 ${speed === v ? "bg-ink text-white" : "bg-white text-text-secondary hover:text-ink"}`}
            >
              {v}×
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={injectFault}
          disabled={s.final}
          className="rounded-[6px] border border-[#C2410C]/50 bg-white px-3 py-1.5 text-[#C2410C] hover:border-[#C2410C] disabled:opacity-40"
        >
          Inject a bad sheet
        </button>
        <button type="button" onClick={skipToEnd} disabled={s.final} className="text-text-secondary hover:text-ink disabled:opacity-40">
          Skip to result
        </button>
        <button type="button" onClick={replay} className="text-text-secondary underline decoration-rule-strong underline-offset-4 hover:text-ink">
          Replay
        </button>
      </div>

      {/* Pipeline */}
      <div className="mt-5 grid grid-cols-1 gap-4 rounded-[12px] border border-rule bg-white p-4 sm:p-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <ol className="grid grid-cols-5 gap-2">
            {STAGES.map((stg, i) => {
              const count = [
                `${s.counts.received} in`,
                `${s.counts.passed} ok · ${s.counts.held + s.counts.dropped} out`,
                `${s.counts.disputes} flags`,
                `${n}/${TOTAL}`,
                `v${s.version}`
              ][i];
              return (
                <li key={stg.name} className="min-w-0">
                  <p className="truncate text-[9.5px] font-semibold uppercase text-ink sm:text-[11.5px] sm:tracking-[0.06em]">
                    {stg.name}
                  </p>
                  <p className="mt-0.5 hidden truncate text-[11.5px] text-text-secondary sm:block">{stg.note}</p>
                  <p className="numeral mt-1 truncate text-[10.5px] text-text-secondary sm:text-[12px]">{count}</p>
                </li>
              );
            })}
          </ol>
          <div className="relative mt-3 h-[76px] overflow-hidden rounded-[8px] bg-surface" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="absolute bottom-2 top-2 w-px bg-rule-strong" style={{ left: `${(i / 5) * 100}%` }} />
            ))}
            {s.tokens.map((tk) => {
              const progress = tk.status === "moving" && hopMs > 0 ? Math.min(1, (nowMs - tk.enteredAt) / hopMs) : 0;
              const pos = tk.stage + (tk.stage < 4 ? progress : 0);
              const fade = tk.endedAt ? Math.max(0, 1 - (nowMs - tk.endedAt) / 1400) : 1;
              const disputed = tk.kind === "sheet" && tk.stage >= 2 && BY_SEQ.get(tk.seq)!.b.length > 0;
              const cls =
                tk.status === "held"
                  ? "border-[#C2410C] bg-[#FFF4ED] text-[#C2410C]"
                  : tk.status === "dropped"
                    ? "border-rule-strong bg-white text-text-faint line-through"
                    : tk.kind === "declaration"
                      ? "border-ink bg-ink text-white"
                      : disputed
                        ? "border-[#D97706] bg-[#FFFBEB] text-ink"
                        : tk.stage >= 3
                          ? "border-accent bg-accent text-white"
                          : "border-rule-strong bg-white text-ink";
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
            Each tag is one constituency sheet, numbered in declaration order. Amber: the two sources
            disagree. Orange: held by validation. Struck through: a repeat, dropped.
          </p>
        </div>
        <ol
          className="numeral h-[150px] space-y-0.5 overflow-hidden border-t border-rule pt-3 text-[11.5px] leading-[16px] lg:col-span-4 lg:h-[178px] lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0"
          aria-label="Pipeline log"
        >
          {s.log.map((l) => (
            <li
              key={l.id}
              className={`truncate ${
                l.tone === "warn" ? "text-[#B45309]" : l.tone === "muted" ? "text-text-faint" : l.tone === "info" ? "text-accent" : "text-text"
              }`}
            >
              {l.text}
            </li>
          ))}
          {!s.log.length && <li className="text-text-faint">waiting for the first sheet</li>}
        </ol>
      </div>

      {/* KPIs */}
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Kpi label="Constituencies declared" value={`${n}/${TOTAL}`}>
          <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-ink transition-[width] duration-500" style={{ width: `${(n / TOTAL) * 100}%` }} />
          </div>
        </Kpi>
        <Kpi label="Valid votes counted" value={fmt(counted)}>
          <p>
            {pct(counted / NATIONAL.registered)} of {fmt(NATIONAL.registered)} registered
          </p>
        </Kpi>
        <Kpi label="Leading" value={counted ? pct(shares[leader]) : "–"}>
          <p className="flex items-center gap-1.5">
            {counted > 0 && <Swatch c={leader} />}
            {counted ? `${CANDIDATES[leader].name}, ${CANDIDATES[leader].key}` : "no sheets yet"}
          </p>
        </Kpi>
        <Kpi label={`Lead over ${counted ? CANDIDATES[rank[1]].short : "second"}`} value={counted ? fmt(lead) : "–"}>
          <p>
            {s.clinch
              ? `Decided after sheet ${s.clinch.k}: no uncounted vote could overturn it`
              : counted
                ? `${fmt(outstanding)} votes at most still to come`
                : "–"}
          </p>
        </Kpi>
        <Kpi label="Data integrity" value={s.final ? "Exact" : `${s.counts.disputes} flags`} wide>
          <p>
            {s.final
              ? `${s.recon?.corrections.length} corrections · equals the IEC to the vote`
              : `${s.counts.held} held · ${s.counts.dropped} dropped · reconciliation pending`}
          </p>
        </Kpi>
      </div>

      {/* Row A: columns + trajectory */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Votes by candidate" note="Running total of valid votes. Axis fixed at 500,000." className="lg:col-span-5">
          <div className="relative mt-5 h-[230px] pl-9">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="absolute left-9 right-0 border-t border-[#EEECE9]" style={{ bottom: `${(i / 5) * 100}%` }}>
                <span className="numeral absolute -left-9 -top-2 w-7 text-right text-[10px] text-text-faint">{i ? `${i * 100}k` : "0"}</span>
              </div>
            ))}
            <div className="relative flex h-full items-end justify-around gap-2">
              {CANDIDATES.map((c, i) => (
                <div
                  key={c.key}
                  className="relative flex h-full w-full max-w-[52px] flex-col justify-end"
                  onMouseMove={onTip(`col:${i}`)}
                  onMouseLeave={offTip}
                >
                  <span className="numeral mb-1 text-center text-[11px] text-ink">{counted ? pct(shares[i]) : ""}</span>
                  <div
                    className="w-full rounded-t-[4px] transition-[height] duration-700 ease-[cubic-bezier(.22,1,.36,1)]"
                    style={{ height: `${(s.totals[i] / COL_MAX) * 100}%`, background: c.color, minHeight: s.totals[i] ? 2 : 0 }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-2 flex justify-around gap-2 pl-9">
            {CANDIDATES.map((c, i) => (
              <div key={c.key} className="w-full max-w-[52px] text-center">
                <p className="truncate text-[11.5px] text-ink">{c.short}</p>
                <p className="numeral truncate text-[10px] text-text-secondary">{fmt(s.totals[i])}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Share of the count, sheet by sheet"
          note="Each step is one declaration. Hover to read any point in the night."
          className="lg:col-span-7"
        >
          <ShareChart s={s} hoverK={hoverK} setHoverK={setHoverK} />
        </Card>
      </div>

      {/* Row B: constituency strip */}
      <Card
        title="Constituencies, west to east along the river"
        note="Colour is the winner; depth is the margin. Hover a square to read its sheet."
        className="mt-4"
      >
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-wrap gap-x-5 gap-y-4 lg:col-span-9">
            {REGIONS.map((r, ri) => {
              const members = CONSTITUENCIES.filter((c) => c.region === r);
              const row = regionRows[ri];
              return (
                <div key={r} className="min-w-0">
                  <p className="text-[11px] text-ink">{r}</p>
                  <p className="numeral text-[10px] text-text-faint">
                    {row.declared}/{row.size}
                  </p>
                  <div className={`mt-1.5 grid gap-[3px] ${members.length > 7 ? "grid-cols-4" : members.length > 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                    {members.map((c) => {
                      const v = s.accepted.get(c.seq);
                      const w = v ? winnerOf(v) : -1;
                      const depth = v ? 0.3 + 0.7 * Math.min(1, marginOf(v) / 0.6) : 0;
                      const corrected = s.corrected.has(c.seq);
                      const disputed = s.disputed.has(c.seq) && !s.final;
                      return (
                        <button
                          key={c.seq}
                          type="button"
                          aria-label={`${c.name}${v ? `, won by ${CANDIDATES[w].short}` : ", not declared"}`}
                          onMouseEnter={() => setFocus(c.seq)}
                          onFocus={() => setFocus(c.seq)}
                          onClick={() => setFocus(c.seq)}
                          onMouseLeave={() => setFocus(null)}
                          className={`relative h-[26px] w-[26px] rounded-[4px] ${v ? "" : "border border-dashed border-rule-strong"} ${
                            shown === c.seq ? "outline outline-2 outline-offset-1 outline-ink" : ""
                          }`}
                        >
                          {v && (
                            <span
                              className="absolute inset-0 rounded-[4px] transition-[opacity,background-color] duration-500"
                              style={{ background: CANDIDATES[w].color, opacity: depth }}
                            />
                          )}
                          {(disputed || corrected) && (
                            <span
                              className={`absolute -right-[3px] -top-[3px] h-[7px] w-[7px] rounded-full ring-2 ring-white ${corrected ? "bg-ink" : "bg-[#D97706]"}`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <Detail seq={shown} s={s} />
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11.5px] text-text-secondary">
          {CANDIDATES.slice(0, 3).map((c, i) => (
            <span key={c.key} className="inline-flex items-center gap-1.5">
              <Swatch c={i} /> {c.short} won <span className="numeral text-ink">{seatsWon[i]}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[7px] w-[7px] rounded-full bg-[#D97706]" /> sources disagree
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[7px] w-[7px] rounded-full bg-ink" /> corrected at reconciliation
          </span>
        </p>
      </Card>

      {/* Row C: regions + margins */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card title="Regions compared" note="Share of each region's counted vote, filling in as sheets arrive." className="lg:col-span-6">
          <div className="mt-4 space-y-2.5">
            {regionRows.map((row, ri) => (
              <div key={row.region} className="grid grid-cols-[minmax(0,8.5rem)_1fr_3rem] items-center gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-ink">{row.region}</p>
                  <p className="numeral text-[10px] text-text-faint">
                    {row.declared}/{row.size} declared
                  </p>
                </div>
                <div className={`flex h-[18px] gap-[2px] overflow-hidden rounded-[4px] ${row.total ? "" : "border border-dashed border-rule-strong"}`}>
                  {row.total > 0 &&
                    CANDIDATES.map((c, i) => (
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
            {CANDIDATES.map((c, i) => (
              <span key={c.key} className="inline-flex items-center gap-1.5">
                <Swatch c={i} />
                {c.short}
              </span>
            ))}
            <span className="sm:ml-auto">right column: Barrow&apos;s share</span>
          </div>
        </Card>

        <Card title="Barrow minus Darboe, by constituency" note="Percentage points, sorted. Above the line Barrow led; below it, Darboe." className="lg:col-span-6">
          <MarginChart s={s} onTip={onTip} offTip={offTip} />
        </Card>
      </div>

      {/* Row D: reconciliation */}
      <Card title="Reconciliation against the national declaration" note="The step that makes the final numbers trustworthy." className="mt-4">
        <Reconcile s={s} />
      </Card>

      <details className="mt-6 max-w-3xl text-[14px] leading-relaxed text-text-secondary">
        <summary className="cursor-pointer text-text">Sources, method and limits</summary>
        <p className="mt-3">
          Constituency results come from two live transcriptions of the Independent Electoral
          Commission&apos;s declarations on 4 and 5 December 2021: Premium Times (source A, which also
          gives the order of declaration) and Gambiana (source B). National totals are the IEC&apos;s:
          Barrow 457,519, Darboe 238,253, Kandeh 105,902, Sallah 32,435, Faal 17,206 and Jammeh 8,252,
          from 962,157 registered voters. Regions are the administrative areas the constituencies
          belong to.
        </p>
        <p className="mt-3">
          Neither transcription adds up to the IEC totals. They disagree in 24 cells, and some of
          B&apos;s are plain copy slips, such as one constituency&apos;s count pasted into the next. For
          each candidate the reconciler tries every combination of that candidate&apos;s disputed cells
          and keeps the smallest switch from A to B that closes the gap to the national total exactly.
          Five candidates have a single solution. Barrow has two, and the smaller one (2 cells rather
          than 4) is taken; the difference is 50 votes in two constituencies and changes no winner.
        </p>
        <p className="mt-3">
          The replay keeps the real order of declaration, but its clock is compressed and evenly
          spaced, not the real announcement times. &ldquo;Decided&rdquo; is arithmetic, not a forecast:
          the lead is larger than the number of registered voters not yet counted.
        </p>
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
                {CANDIDATES.map((c) => (
                  <th key={c.key} className="py-1.5 pr-3 text-right font-normal">
                    {c.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONSTITUENCIES.map((c) => {
                const v = s.accepted.get(c.seq);
                return (
                  <tr key={c.seq} className="border-b border-[#F1EFEC]">
                    <td className="py-1 pr-3 text-text-faint">{c.seq}</td>
                    <td className="py-1 pr-3 font-sans text-ink">{c.name}</td>
                    <td className="py-1 pr-3 font-sans">{c.region}</td>
                    {CANDIDATES.map((k, i) => (
                      <td key={k.key} className={`py-1 pr-3 text-right ${s.corrected.get(c.seq)?.has(i) ? "text-ink underline" : ""}`}>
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
          className="pointer-events-none absolute z-20 w-max max-w-[240px] rounded-[8px] border border-rule bg-white px-3 py-2 text-[12px] leading-snug text-text-secondary shadow-[0_6px_24px_rgba(12,10,9,0.08)]"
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

function Swatch({ c }: { c: number }) {
  return <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: CANDIDATES[c].color }} aria-hidden="true" />;
}

function Kpi({ label, value, children, wide }: { label: string; value: string; children?: ReactNode; wide?: boolean }) {
  return (
    <div className={`min-w-0 rounded-[12px] border border-rule bg-white p-4 ${wide ? "col-span-2 lg:col-span-1" : ""}`}>
      <p className="truncate text-[11.5px] text-text-secondary">{label}</p>
      <p className="numeral mt-1.5 truncate text-[clamp(1.35rem,2.4vw,1.75rem)] leading-none text-ink">{value}</p>
      <div className="mt-2 min-h-[2.6em] text-[11.5px] leading-snug text-text-secondary">{children}</div>
    </div>
  );
}

function Card({ title, note, className = "", children }: { title: string; note?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 rounded-[12px] border border-rule bg-white p-4 sm:p-5 ${className}`}>
      <p className="text-[14px] font-medium text-ink">{title}</p>
      {note && <p className="mt-0.5 text-[12px] text-text-secondary">{note}</p>}
      {children}
    </div>
  );
}

function Detail({ seq, s }: { seq: number | null; s: State }) {
  if (!seq) {
    return <p className="text-[12px] text-text-secondary lg:col-span-3">The latest sheet appears here as it is published.</p>;
  }
  const c = BY_SEQ.get(seq)!;
  const v = s.accepted.get(seq);
  const t = v ? sum(v) : 0;
  const fixes = s.corrected.get(seq);
  return (
    <div className="min-w-0 text-[12px] text-text-secondary lg:col-span-3 lg:border-l lg:border-rule lg:pl-5">
      <p className="text-[14px] text-ink">{c.name}</p>
      <p>
        {c.region} · sheet {c.seq} of {TOTAL}
      </p>
      <p>{v ? `${fmt(t)} valid votes` : "not declared yet"}</p>
      {v && (
        <div className="mt-2.5 space-y-1">
          {CANDIDATES.map((k, i) => (
            <div key={k.key} className="grid grid-cols-[3.6rem_1fr_3.4rem] items-center gap-2">
              <span className="truncate">{k.short}</span>
              <span className="h-[7px] overflow-hidden rounded-[2px] bg-surface">
                <span className="block h-full rounded-[2px]" style={{ width: `${(v[i] / t) * 100}%`, background: k.color }} />
              </span>
              <span className={`numeral text-right ${fixes?.has(i) ? "text-ink underline" : "text-text"}`}>{fmt(v[i])}</span>
            </div>
          ))}
        </div>
      )}
      {c.b.length > 0 && v && (
        <p className="mt-2.5 text-[11.5px] leading-snug">
          {c.b.map(([k, bv]) => {
            const fixed = fixes?.has(k);
            return (
              <span key={k} className="block">
                {CANDIDATES[k].short}: A {fmt(c.a[k])}, B {fmt(bv)}
                {s.final ? (fixed ? ", B confirmed by the IEC total" : ", A kept") : ", unresolved"}
              </span>
            );
          })}
        </p>
      )}
    </div>
  );
}

function ShareChart({ s, hoverK, setHoverK }: { s: State; hoverK: number | null; setHoverK: (k: number | null) => void }) {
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

  // End labels for the top three, nudged apart so they never collide.
  const ends = last
    ? [0, 1, 2]
        .map((c) => ({ c, yy: y(last.shares[c]) }))
        .sort((a, b) => a.yy - b.yy)
        .reduce<{ c: number; yy: number }[]>((acc, e) => {
          const prev = acc[acc.length - 1];
          acc.push({ ...e, yy: prev ? Math.max(e.yy, prev.yy + 13) : e.yy });
          return acc;
        }, [])
    : [];

  const onMove = (e: MouseEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const frac = (e.clientX - box.left) / box.width;
    const k = Math.round(frac * (TOTAL - 1)) + 1;
    setHoverK(Math.max(1, Math.min(last ? last.k : 1, k)));
  };

  return (
    <div ref={box} className="relative mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label="Each candidate's share of the votes counted so far, after each declaration">
        {[0, 0.2, 0.4, 0.6].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#EEECE9" />
            <text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#A8A29E">
              {v * 100}%
            </text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={y(0.5)} y2={y(0.5)} stroke="#A8A29E" strokeDasharray="3 4" />
        <text x={L + 4} y={y(0.5) - 4} fontSize="9.5" fill="#78716C">
          majority
        </text>
        {(narrow ? [1, 20, 40, 53] : [1, 10, 20, 30, 40, 53]).map((k) => (
          <text key={k} x={x(k)} y={H - 7} textAnchor="middle" fontSize="10" fill="#A8A29E">
            {k}
          </text>
        ))}
        {s.clinch && (
          <g>
            <line x1={x(s.clinch.k)} x2={x(s.clinch.k)} y1={T} y2={H - B} stroke="#0C0A09" strokeDasharray="2 3" />
            <text x={x(s.clinch.k) - 4} y={T + 9} textAnchor="end" fontSize="9.5" fill="#0C0A09">
              decided
            </text>
          </g>
        )}
        {h.length > 0 &&
          [5, 4, 3, 2, 1, 0].map((c) => (
            <path
              key={c}
              d={path(c)}
              fill="none"
              stroke={CANDIDATES[c].color}
              strokeWidth={c < 3 ? 2 : 1.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              opacity={c < 3 ? 1 : 0.7}
            />
          ))}
        {last &&
          [5, 4, 3, 2, 1, 0].map((c) => (
            <circle key={c} cx={x(last.k)} cy={y(last.shares[c])} r={c < 3 ? 4 : 3} fill={CANDIDATES[c].color} stroke="#fff" strokeWidth="2" />
          ))}
        {ends.map((e) => (
          <text key={e.c} x={x(last!.k) + 9} y={e.yy + 3.5} fontSize="10.5" fill="#1C1917">
            {CANDIDATES[e.c].short} {pct(last!.shares[e.c])}
          </text>
        ))}
        {hp && (
          <g>
            <line x1={x(hp.k)} x2={x(hp.k)} y1={T} y2={H - B} stroke="#57534E" />
            {[0, 1, 2].map((c) => (
              <circle key={c} cx={x(hp.k)} cy={y(hp.shares[c])} r="4" fill={CANDIDATES[c].color} stroke="#fff" strokeWidth="2" />
            ))}
          </g>
        )}
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHoverK(null)} />
      </svg>
      {hp && (
        <div
          className="pointer-events-none absolute top-1 z-10 w-max rounded-[8px] border border-rule bg-white px-3 py-2 text-[11.5px] leading-snug text-text-secondary shadow-[0_6px_24px_rgba(12,10,9,0.08)]"
          style={
            x(hp.k) / W > 0.55
              ? { right: `${(1 - x(hp.k) / W) * 100 + 2}%` }
              : { left: `${(x(hp.k) / W) * 100 + 2}%` }
          }
        >
          <p className="text-ink">
            After sheet {hp.k}: {BY_SEQ.get(hp.seq)!.name}
          </p>
          {CANDIDATES.map((c, i) => (
            <p key={c.key} className="flex items-center gap-1.5">
              <Swatch c={i} />
              <span>{c.short}</span>
              <span className="numeral ml-auto pl-4 text-ink">{pct(hp.shares[i])}</span>
            </p>
          ))}
        </div>
      )}
      <p className="mt-1 text-[11px] text-text-faint">Declarations, 1 to 53</p>
    </div>
  );
}

function MarginChart({ s, onTip, offTip }: { s: State; onTip: (key: string) => (e: MouseEvent) => void; offTip: () => void }) {
  const [box, width] = useWidth<HTMLDivElement>(560);
  const W = Math.max(280, width);
  const H = 236;
  const L = 34;
  const R = 6;
  const T = 8;
  const B = 10;
  const lo = -0.5;
  const hi = 0.9;
  const y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const slot = (W - L - R) / TOTAL;
  const rows = s.order
    .map((seq) => {
      const v = s.accepted.get(seq)!;
      return { seq, m: (v[0] - v[1]) / sum(v) };
    })
    .sort((a, b) => b.m - a.m);
  const darboeAhead = rows.filter((r) => r.m < 0).length;
  return (
    <div ref={box} className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="img" aria-label="Barrow's margin over Darboe in each declared constituency, sorted">
        {[-0.4, 0, 0.4, 0.8].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 0 ? "#78716C" : "#EEECE9"} />
            <text x={L - 6} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#A8A29E">
              {v > 0 ? "+" : v < 0 ? "−" : ""}
              {Math.round(Math.abs(v * 100))}
            </text>
          </g>
        ))}
        {rows.map((r, i) => {
          const top = r.m >= 0 ? y(r.m) : y(0);
          const hgt = Math.max(1, Math.abs(y(r.m) - y(0)));
          return (
            <g key={r.seq} onMouseMove={onTip(`mar:${r.seq}`)} onMouseLeave={offTip}>
              <rect x={L + i * slot} y={T} width={slot} height={H - T - B} fill="transparent" />
              <rect
                x={L + i * slot + 1}
                y={top}
                width={Math.max(1, slot - 2)}
                height={hgt}
                rx="1.5"
                fill={r.m >= 0 ? CANDIDATES[0].color : CANDIDATES[1].color}
              />
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-[11.5px] text-text-secondary">
        {rows.length
          ? `Barrow ahead of Darboe in ${rows.length - darboeAhead} of ${rows.length} declared; Darboe ahead in ${darboeAhead}.`
          : "Bars appear as constituencies are declared."}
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
                <p key={r.seq} className="flex justify-between gap-2 text-text-secondary">
                  <span className="truncate">{BY_SEQ.get(r.seq)!.name}</span>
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

function Reconcile({ s }: { s: State }) {
  const disputedSeqs = [...s.disputed].sort((a, b) => a - b);
  if (!s.recon) {
    return (
      <div className="mt-3 grid grid-cols-1 gap-4 text-[12.5px] text-text-secondary lg:grid-cols-12">
        <p className="leading-relaxed lg:col-span-5">
          Every sheet is checked against a second, independent transcription. Where they differ, the
          first source&apos;s figure is used for now and the cell is flagged. When the IEC declares the
          national totals, the reconciler finds which flagged cells explain the difference and
          corrects only those.
        </p>
        <div className="lg:col-span-7">
          <p className="numeral text-ink">
            {s.counts.disputes} flagged cells in {disputedSeqs.length} constituencies · waiting for the national declaration
          </p>
          <p className="mt-1.5 leading-relaxed">
            {disputedSeqs.length ? disputedSeqs.map((q) => BY_SEQ.get(q)!.name).join(" · ") : "No disagreements yet."}
          </p>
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
              <tr key={i} className="border-b border-[#F1EFEC]">
                <td className="py-1.5 pr-2 font-sans text-ink">
                  <span className="inline-flex items-center gap-1.5">
                    <Swatch c={i} />
                    {CANDIDATES[i].short}
                  </span>
                </td>
                <td className="py-1.5 pr-2 text-right text-ink">{fmt(NATIONAL.votes[i])}</td>
                <td className="py-1.5 pr-2 text-right">{fmt(c.sumA)}</td>
                <td className={`py-1.5 pr-2 text-right ${c.gap ? "text-[#B45309]" : ""}`}>{c.gap ? signed(c.gap) : "0"}</td>
                <td className="py-1.5 text-right text-ink">{s.final ? (c.residual === 0 ? "0 ✓" : signed(c.residual)) : "…"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lg:col-span-6">
        <p className="text-[12px] text-text-secondary">
          Corrections applied. Each is source B&apos;s figure, chosen because it is the smallest change
          that makes that candidate&apos;s total exact.
        </p>
        <ul className="numeral mt-2 space-y-1 text-[12px]">
          {r.corrections.map((c) => (
            <li key={`${c.seq}-${c.cand}`} className="flex items-center gap-2 border-b border-[#F1EFEC] py-1">
              <Swatch c={c.cand} />
              <span className="font-sans text-ink">{c.name}</span>
              <span className="font-sans text-text-faint">{CANDIDATES[c.cand].short}</span>
              <span className="ml-auto text-text-secondary">
                {fmt(c.from)} → <span className="text-ink">{fmt(c.to)}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11.5px] text-text-secondary">
          The other {s.counts.disputes - r.corrections.length} flagged cells keep source A.
          Barrow&apos;s fix has one alternative (four cells instead of two, 50 votes apart); every other
          fix is the only one possible.
        </p>
      </div>
    </div>
  );
}
