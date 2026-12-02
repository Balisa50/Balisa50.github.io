"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import {
  NIGHT_HOURS,
  call,
  check,
  faultyReport,
  makeReports,
  makeWorld,
  mulberry32,
  project,
  trueResult,
  type District,
  type Projection,
  type Report
} from "@/lib/electionSim";

/**
 * Election night, as a results system.
 *
 * A simulated election in a fictional country. District reports arrive through
 * the night and each one is carried through five stages of real code: receive,
 * check, combine, project, publish. The dashboard only ever shows what has
 * reached the publish stage, so nothing on it is updated by hand or by a
 * shortcut. The moving tokens are the actual messages in the pipeline.
 */

const STAGES = [
  { name: "Receive", note: "a district sends its count" },
  { name: "Check", note: "hold what cannot be right, drop repeats" },
  { name: "Combine", note: "add to the national totals" },
  { name: "Project", note: "estimate the final result" },
  { name: "Publish", note: "update the dashboard" }
];
const SPEEDS = [1, 4, 12];
const HOURS_PER_SECOND = 0.08; // a ten-hour night in about two minutes at 1x
const BASE_HOP_MS = 520;

type TokenStatus = "moving" | "held" | "dropped" | "done";
interface Token {
  report: Report;
  stage: number;
  enteredAt: number;
  status: TokenStatus;
  endedAt?: number;
}
interface Point {
  t: number;
  raw: number;
  mean: number;
  lo: number;
  hi: number;
}
interface Night {
  seed: number;
  world: District[];
  reports: Report[];
  truth: number;
  clock: number;
  next: number;
  tokens: Token[];
  accepted: Map<number, Report>;
  held: Set<number>;
  reportedAt: Map<number, number>;
  counts: { received: number; passed: number; held: number; dropped: number; corrections: number };
  log: { id: number; text: string; tone: "ok" | "warn" | "muted" }[];
  latest: Projection | null;
  published: Projection | null;
  history: Point[];
  called: { winner: "A" | "B"; at: number; districts: number } | null;
  withdrawn: boolean;
  finished: boolean;
  uid: number;
  rand: () => number;
}

function newNight(seed: number): Night {
  const world = makeWorld(seed);
  const reports = makeReports(world, seed * 31 + 7);
  return {
    seed,
    world,
    reports,
    truth: trueResult(world),
    clock: 0,
    next: 0,
    tokens: [],
    accepted: new Map(),
    held: new Set(),
    reportedAt: new Map(),
    counts: { received: 0, passed: 0, held: 0, dropped: 0, corrections: 0 },
    log: [],
    latest: null,
    published: null,
    history: [],
    called: null,
    withdrawn: false,
    finished: false,
    uid: 10000,
    rand: mulberry32(seed ^ 0x51ed)
  };
}

const clockText = (h: number) => {
  const mins = Math.round((19 + h) * 60) % (24 * 60);
  return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};
const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

export function ElectionNight() {
  const night = useRef<Night>(newNight(2027));
  const [, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showProjection, setShowProjection] = useState(true);
  const [selected, setSelected] = useState<number | null>(null);
  const [reduced, setReduced] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const playingRef = useRef(true);
  const speedRef = useRef(1);
  const visibleRef = useRef(false);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);
  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const pushLog = (n: Night, text: string, tone: "ok" | "warn" | "muted") => {
    n.log.unshift({ id: n.uid++, text: `${clockText(n.clock)}  ${text}`, tone });
    if (n.log.length > 7) n.log.pop();
  };

  /** Run the code for the stage a message has just entered. */
  const enter = useCallback((n: Night, tk: Token, stage: number, now: number) => {
    tk.stage = stage;
    tk.enteredAt = now;
    const r = tk.report;
    const label = `D${String(r.district).padStart(2, "0")} v${r.version}`;
    if (stage === 0) {
      n.counts.received++;
    } else if (stage === 1) {
      const v = check(r, n.accepted);
      if (!v.ok) {
        tk.status = v.kind;
        tk.endedAt = now;
        if (v.kind === "held") {
          n.counts.held++;
          n.held.add(r.district);
          pushLog(n, `${label} held: ${v.reason}`, "warn");
        } else {
          n.counts.dropped++;
          pushLog(n, `${label} dropped: ${v.reason}`, "muted");
        }
        return;
      }
      n.counts.passed++;
      if (v.kind === "correction") n.counts.corrections++;
    } else if (stage === 2) {
      const correction = n.accepted.has(r.district);
      n.accepted.set(r.district, r);
      n.held.delete(r.district);
      if (!n.reportedAt.has(r.district)) n.reportedAt.set(r.district, n.clock);
      const share = r.a / (r.a + r.b);
      pushLog(n, `${label} ${correction ? "replaced earlier count" : "accepted"} · A ${pct(share)}`, "ok");
    } else if (stage === 3) {
      n.latest = project(n.world, n.accepted, n.seed * 1009 + r.uid);
    } else if (stage === 4) {
      const p = n.latest;
      if (p) {
        n.published = p;
        n.history.push({ t: n.clock, raw: p.rawShareA, mean: p.mean, lo: p.lo90, hi: p.hi90 });
        const c = call(p);
        if (c && !n.called) {
          n.called = { winner: c, at: n.clock, districts: p.reported };
          pushLog(n, `projected winner: Party ${c}`, "ok");
        } else if (n.called && c && c !== n.called.winner) {
          n.withdrawn = true;
        }
      }
      tk.status = "done";
      tk.endedAt = now;
    }
  }, []);

  // Watch visibility and the reduced-motion preference.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) setPlaying(false);
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      visibleRef.current = e.isIntersecting && !document.hidden;
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The loop: advance the clock, release reports, move messages through stages.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let lastPaint = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const n = night.current;
      const active = playingRef.current && visibleRef.current && !document.hidden;
      const hop = reduced ? 0 : BASE_HOP_MS / Math.sqrt(speedRef.current);

      if (active && !n.finished) {
        n.clock = Math.min(NIGHT_HOURS, n.clock + dt * HOURS_PER_SECOND * speedRef.current);
        while (n.next < n.reports.length && n.reports[n.next].sentAt <= n.clock) {
          const tk: Token = { report: n.reports[n.next++], stage: 0, enteredAt: now, status: "moving" };
          n.tokens.push(tk);
          enter(n, tk, 0, now);
        }
      }
      if (active) {
        for (const tk of n.tokens) {
          while (tk.status === "moving" && now - tk.enteredAt >= hop) {
            enter(n, tk, tk.stage + 1, tk.enteredAt + hop);
            if (hop === 0) continue;
          }
        }
        n.tokens = n.tokens.filter((tk) => tk.status === "moving" || now - (tk.endedAt ?? now) < 1200);
        if (!n.finished && n.clock >= NIGHT_HOURS && n.next >= n.reports.length && n.tokens.every((t) => t.status !== "moving")) {
          n.finished = true;
          pushLog(n, "all districts in", "ok");
        }
      }
      if (now - lastPaint > 33) {
        lastPaint = now;
        setFrame((f) => (f + 1) % 1e6);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enter, reduced]);

  const n = night.current;
  const p = n.published;
  const hopMs = reduced ? 0 : BASE_HOP_MS / Math.sqrt(speed);
  const nowMs = typeof performance !== "undefined" ? performance.now() : 0;

  const sendFaulty = () => {
    const tk: Token = {
      report: faultyReport(n.world, n.uid++, n.clock, n.rand),
      stage: 0,
      enteredAt: performance.now(),
      status: "moving"
    };
    n.tokens.push(tk);
    enter(n, tk, 0, tk.enteredAt);
    if (!playing) setPlaying(true);
  };
  const restart = () => {
    night.current = newNight(Math.floor(Math.random() * 1e9));
    setSelected(null);
    setPlaying(true);
  };

  /* ---------------- headline */
  let headline: string;
  let sub: string;
  let status: string;
  if (!p) {
    headline = "–";
    sub = "Waiting for the first district.";
    status = "No results yet";
  } else if (!showProjection) {
    const leader = p.rawShareA >= 0.5 ? "A" : "B";
    headline = `A ${pct(p.rawShareA)} · B ${pct(1 - p.rawShareA)}`;
    sub = `Raw count only, ${p.reported} of 40 districts in.`;
    status = `Leading on the raw count: Party ${leader}`;
  } else {
    headline = `A ${pct(p.mean)} · B ${pct(1 - p.mean)}`;
    sub =
      p.reported === 40
        ? "All 40 districts counted."
        : `Projected share. Party A 90% range ${pct(p.lo90)} to ${pct(p.hi90)} · raw count so far A ${pct(p.rawShareA)} · ${p.reported} of 40 districts in`;
    status = n.called
      ? `Projected winner: Party ${n.called.winner}, called at ${clockText(n.called.at)} with ${n.called.districts} of 40 districts in${n.withdrawn ? " (later withdrawn)" : ""}`
      : "Too close to call";
  }

  /* ---------------- chart geometry */
  const W = 600;
  const H = 210;
  const padL = 34;
  const padR = 8;
  const padT = 8;
  const padB = 22;
  const yMin = 0.3;
  const yMax = 0.7;
  const cx = (t: number) => padL + (t / NIGHT_HOURS) * (W - padL - padR);
  const cy = (v: number) => padT + (1 - (Math.min(yMax, Math.max(yMin, v)) - yMin) / (yMax - yMin)) * (H - padT - padB);
  const line = (key: "raw" | "mean") =>
    n.history.map((h, i) => `${i ? "L" : "M"}${cx(h.t).toFixed(1)},${cy(h[key]).toFixed(1)}`).join("");
  const band =
    n.history.length > 0
      ? n.history.map((h, i) => `${i ? "L" : "M"}${cx(h.t).toFixed(1)},${cy(h.hi).toFixed(1)}`).join("") +
        [...n.history].reverse().map((h) => `L${cx(h.t).toFixed(1)},${cy(h.lo).toFixed(1)}`).join("") +
        "Z"
      : "";

  /* ---------------- district tiles */
  const tile = (d: District) => {
    const r = n.accepted.get(d.id);
    const isHeld = n.held.has(d.id);
    let style: CSSProperties = {};
    if (r) {
      const s = r.a / (r.a + r.b);
      const strength = Math.min(1, 0.25 + Math.abs(s - 0.5) * 5);
      style = {
        background: s >= 0.5 ? `rgba(29,78,216,${strength})` : `rgba(180,83,9,${strength})`
      };
    }
    return (
      <button
        key={d.id}
        type="button"
        onMouseEnter={() => setSelected(d.id)}
        onFocus={() => setSelected(d.id)}
        onClick={() => setSelected(d.id)}
        aria-label={`District ${d.id}`}
        style={style}
        className={`aspect-square rounded-[4px] border text-[9px] leading-none transition-colors ${
          isHeld
            ? "border-2 border-[#C2410C]"
            : r
              ? "border-transparent"
              : "border-dashed border-rule-strong"
        } ${selected === d.id ? "outline outline-2 outline-offset-1 outline-ink" : ""}`}
      />
    );
  };
  const sel = selected ? n.world.find((d) => d.id === selected) : null;
  const selReport = sel ? n.accepted.get(sel.id) : undefined;

  /* ---------------- render */
  return (
    <section
      ref={rootRef}
      aria-labelledby="election-heading"
      className="mx-auto w-full max-w-shell border-t border-border px-6 py-20 sm:px-10"
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Interactive system</p>
          <h2 id="election-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
            Election night, as a results system
          </h2>
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary lg:col-span-5 lg:pt-10">
          A simulated election in a fictional country. Results arrive one
          district at a time, and each report is carried through the code
          below: it is checked, added to the totals, used to project the final
          result, and published. The dashboard updates with no one re-running
          the analysis. You can speed the night up, send a faulty report, or
          switch the projection off to see what the raw count alone would say.
        </p>
      </div>

      {/* Controls */}
      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px]">
        <span className="numeral rounded-[6px] border border-rule bg-white px-2.5 py-1.5 text-[15px] text-ink" aria-label="Simulated time">
          {clockText(n.clock)}
        </span>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="rounded-[6px] border border-rule-strong bg-white px-3 py-1.5 text-ink hover:border-ink"
        >
          {playing ? "Pause" : n.clock === 0 ? "Start the night" : "Resume"}
        </button>
        <div role="group" aria-label="Speed" className="inline-flex overflow-hidden rounded-[6px] border border-rule-strong">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={speed === s}
              onClick={() => setSpeed(s)}
              className={`px-2.5 py-1.5 ${speed === s ? "bg-ink text-white" : "bg-white text-text-secondary hover:text-ink"}`}
            >
              {s}×
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={sendFaulty}
          disabled={n.finished}
          className="rounded-[6px] border border-[#C2410C]/50 bg-white px-3 py-1.5 text-[#C2410C] hover:border-[#C2410C] disabled:opacity-40"
        >
          Send a faulty report
        </button>
        <label className="inline-flex items-center gap-2 text-text-secondary">
          <input
            type="checkbox"
            checked={showProjection}
            onChange={(e) => setShowProjection(e.target.checked)}
            className="h-4 w-4 accent-[#1D4ED8]"
          />
          Projection on
        </label>
        <button type="button" onClick={restart} className="text-text-secondary underline decoration-rule-strong underline-offset-4 hover:text-ink">
          New night
        </button>
      </div>

      {/* Pipeline */}
      <div className="mt-6 rounded-[12px] border border-rule bg-white p-4 sm:p-5">
        <div className="relative">
          <ol className="grid grid-cols-5 gap-2">
            {STAGES.map((s, i) => {
              const count =
                i === 0
                  ? n.counts.received
                  : i === 1
                    ? `${n.counts.passed} passed`
                    : i === 2
                      ? `${n.accepted.size}/40`
                      : i === 3
                        ? p
                          ? `${p.reported} in`
                          : "–"
                        : `${n.history.length}`;
              return (
                <li key={s.name} className="min-w-0">
                  <p className="truncate text-[9.5px] font-semibold uppercase text-ink sm:text-[12px] sm:tracking-[0.06em]">{s.name}</p>
                  <p className="mt-1 hidden text-[12px] leading-snug text-text-secondary sm:block">{s.note}</p>
                  <p className="numeral mt-1 text-[11px] text-text-secondary sm:text-[12px]">{count}</p>
                </li>
              );
            })}
          </ol>
          <div className="relative mt-3 h-9 rounded-[6px] bg-surface" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="absolute top-1 bottom-1 w-px bg-rule-strong" style={{ left: `${(i / 5) * 100}%` }} />
            ))}
            {n.tokens.map((tk) => {
              const progress =
                tk.status === "moving" && hopMs > 0 ? Math.min(1, (nowMs - tk.enteredAt) / hopMs) : 0;
              const pos = tk.stage + (tk.stage < 4 ? progress : 0);
              const left = ((pos + 0.5) / 5) * 100;
              const fade = tk.endedAt ? Math.max(0, 1 - (nowMs - tk.endedAt) / 1200) : 1;
              const color =
                tk.status === "held"
                  ? "#C2410C"
                  : tk.status === "dropped"
                    ? "#A8A29E"
                    : tk.stage >= 2
                      ? "#1D4ED8"
                      : "#57534E";
              return (
                <span
                  key={tk.report.uid}
                  className="absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full"
                  style={{
                    left: `${left}%`,
                    top: `${8 + (tk.report.uid % 3) * 7}px`,
                    background: color,
                    opacity: fade
                  }}
                />
              );
            })}
          </div>
          <p className="numeral mt-3 text-[11px] text-text-secondary">
            held {n.counts.held} · dropped {n.counts.dropped} · corrections applied {n.counts.corrections}
          </p>
          <ol className="numeral mt-2 h-[8.5rem] space-y-0.5 overflow-hidden text-[12px]" aria-label="Pipeline log">
            {n.log.map((l) => (
              <li
                key={l.id}
                className={l.tone === "warn" ? "text-[#C2410C]" : l.tone === "muted" ? "text-text-faint" : "text-text"}
              >
                {l.text}
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Dashboard */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-[12px] border border-rule bg-white p-5 lg:col-span-8">
          <p className="label">Published dashboard</p>
          <p className="numeral mt-3 text-[clamp(1.75rem,4vw,2.5rem)] leading-none text-ink">{headline}</p>
          <p className="mt-2 text-[13px] text-text-secondary">{sub}</p>
          <p
            className={`mt-3 inline-block rounded-[6px] px-2.5 py-1 text-[13px] ${
              n.called && showProjection ? "bg-accent-soft text-ink" : "bg-surface text-text-secondary"
            }`}
            aria-live="polite"
          >
            {status}
          </p>
          {n.finished && (
            <p className="mt-2 text-[13px] text-text">
              Final result: Party A {pct(n.truth)}.{" "}
              {n.called
                ? (n.called.winner === "A") === n.truth > 0.5
                  ? "The call was right."
                  : "The call was wrong."
                : ""}
            </p>
          )}

          <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label="Party A share through the night: raw count and projection">
            {[0.4, 0.5, 0.6].map((v) => (
              <g key={v}>
                <line x1={padL} x2={W - padR} y1={cy(v)} y2={cy(v)} stroke={v === 0.5 ? "#A8A29E" : "#ECEAE7"} strokeDasharray={v === 0.5 ? "4 4" : undefined} />
                <text x={padL - 6} y={cy(v) + 4} textAnchor="end" fontSize="10" fill="#78716C">
                  {v * 100}%
                </text>
              </g>
            ))}
            {[0, 2, 4, 6, 8, 10].map((t) => (
              <text key={t} x={cx(t)} y={H - 6} textAnchor="middle" fontSize="10" fill="#78716C">
                {clockText(t)}
              </text>
            ))}
            {showProjection && band && <path d={band} fill="rgba(29,78,216,0.12)" />}
            {n.history.length > 0 && <path d={line("raw")} fill="none" stroke="#78716C" strokeWidth="1.5" />}
            {showProjection && n.history.length > 0 && <path d={line("mean")} fill="none" stroke="#1D4ED8" strokeWidth="2" />}
            {showProjection && n.called && (
              <line x1={cx(n.called.at)} x2={cx(n.called.at)} y1={padT} y2={H - padB} stroke="#1D4ED8" strokeDasharray="2 3" />
            )}
            {n.finished && <line x1={padL} x2={W - padR} y1={cy(n.truth)} y2={cy(n.truth)} stroke="#0C0A09" strokeDasharray="6 3" />}
          </svg>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-text-secondary">
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[#78716C]" aria-hidden="true" />raw count</span>
            {showProjection && (
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[#1D4ED8]" aria-hidden="true" />projection, with 90% range</span>
            )}
            {n.finished && <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 border-t border-dashed border-ink" aria-hidden="true" />final result</span>}
          </p>
        </div>

        <div className="rounded-[12px] border border-rule bg-white p-5 lg:col-span-4">
          <p className="label">Districts</p>
          <div className="mt-3 grid grid-cols-8 gap-1.5">{n.world.map(tile)}</div>
          <div className="mt-4 min-h-[5.5rem] text-[12px] leading-relaxed text-text-secondary">
            {sel ? (
              <>
                <p className="text-ink">
                  {sel.name} · {sel.region} · {Math.round(sel.urban * 100)}% urban
                </p>
                <p>{sel.registered.toLocaleString("en")} registered · last time Party A {pct(sel.prevShareA)}</p>
                <p>
                  {selReport
                    ? `Counted: Party A ${pct(selReport.a / (selReport.a + selReport.b))}, reported ${clockText(n.reportedAt.get(sel.id) ?? 0)}`
                    : n.held.has(sel.id)
                      ? "Report held at the check stage"
                      : "Not reported yet"}
                </p>
              </>
            ) : (
              <p>Hover or tap a district. Blue leans Party A, amber leans Party B, a dashed outline has not reported, an orange outline is held.</p>
            )}
          </div>
        </div>
      </div>

      <details className="mt-8 max-w-3xl text-[14px] leading-relaxed text-text-secondary">
        <summary className="cursor-pointer text-text">How it works, and how well</summary>
        <p className="mt-3">
          Urban districts count faster, so the early raw count over-represents
          them and can point the wrong way. The projection does not extrapolate
          that count. It models each district&apos;s change since the previous
          election as a function of how urban it is, fits that on the districts
          that have reported (a Bayesian regression with priors that keep it
          steady when few are in), and applies it to the ones that have not,
          weighted by expected turnout. 600 simulated completions give the 90%
          range. A winner is called only when the 99% range excludes a tie.
        </p>
        <p className="mt-3">
          The check stage holds reports with more votes than registered voters
          or totals that do not add up, drops repeats, and lets a later version
          replace an earlier one, so a corrected count is never added twice.
        </p>
        <p className="mt-3">
          Tested offline over 400 simulated nights: with half the districts in,
          the raw count was off by 6.1 points on average and showed the wrong
          leader on 25% of nights, while the projection was off by 0.45 points
          and its 90% range contained the final result on 89% of nights. No
          call was wrong. One caveat matters: the projection model has the same
          form as the simulation that generates the data, which real elections
          never offer, so real errors would be larger.
        </p>
      </details>
    </section>
  );
}
