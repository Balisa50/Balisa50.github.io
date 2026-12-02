"use client";

import { useEffect, useRef, useState } from "react";

/**
 * An interactive version of the question behind the research.
 *
 * A model and a 90% prediction band are fitted on data from one place. New
 * points then arrive from somewhere else, and the visitor moves that "somewhere
 * else" by dragging. Every number and every point on screen is computed here,
 * in the browser, each frame. Nothing is pre-rendered and nothing moves for
 * decoration: points appear because data is arriving, and they are coloured by
 * whether the band actually covers them.
 *
 * The statistics, deliberately simple so they can be checked:
 *   truth          y = sin(1.1x) + 0.25x + noise, noise sd 0.25 + 0.18|x|
 *   model          cubic polynomial, least squares, 600 source points
 *   band           split conformal, 600 calibration points, 90% nominal
 *   adaptive band  same, with scores scaled by a fitted sd(x) = a + b|x|
 *   source data    x ~ N(0, 1)
 *   new data       x ~ N(shift, 1), y gains an extra (change) * x term
 */

const ALPHA = 0.1;
const N_FIT = 600;
const N_CAL = 600;
const CAPACITY = 1200;
const SPAWN_PER_SEC = 90;
const X_MIN = -4.5;
const X_MAX = 4.5;
const Y_MIN = -4;
const Y_MAX = 4;
const SHIFT_MAX = 2.5;
const CHANGE_MAX = 0.6;

/* ---------------------------------------------------------------- maths */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalFrom(rand: () => number) {
  // Box-Muller; one draw per call keeps the code obvious.
  const u = Math.max(rand(), 1e-12);
  const v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const truth = (x: number) => Math.sin(1.1 * x) + 0.25 * x;
const noiseSd = (x: number) => 0.25 + 0.18 * Math.abs(x);

/** Solve A b = y for a small dense system by Gaussian elimination. */
function solve(A: number[][], y: number[]): number[] {
  const n = y.length;
  const M = A.map((row, i) => [...row, y[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const b = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * b[k];
    b[r] = s / M[r][r];
  }
  return b;
}

/** Least squares on a basis: returns coefficients. */
function leastSquares(xs: number[], ys: number[], basis: (x: number) => number[]) {
  const k = basis(0).length;
  const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
  const Xty = new Array(k).fill(0);
  for (let i = 0; i < xs.length; i++) {
    const row = basis(xs[i]);
    for (let a = 0; a < k; a++) {
      Xty[a] += row[a] * ys[i];
      for (let b = 0; b < k; b++) XtX[a][b] += row[a] * row[b];
    }
  }
  return solve(XtX, Xty);
}

interface Model {
  predict: (x: number) => number;
  scale: (x: number) => number;
  qConst: number;
  qAdapt: number;
  source: { x: Float32Array; y: Float32Array };
}

function fitModel(): Model {
  const rand = mulberry32(20261202);
  const sample = (n: number) => {
    const x: number[] = [];
    const y: number[] = [];
    for (let i = 0; i < n; i++) {
      const xi = normalFrom(rand);
      x.push(xi);
      y.push(truth(xi) + noiseSd(xi) * normalFrom(rand));
    }
    return { x, y };
  };
  const fit = sample(N_FIT);
  const cal = sample(N_CAL);

  const cubic = (x: number) => [1, x, x * x, x * x * x];
  const beta = leastSquares(fit.x, fit.y, cubic);
  const predict = (x: number) => beta[0] + x * (beta[1] + x * (beta[2] + x * beta[3]));

  // Spread model for the adaptive band: |residual| ~ a + b|x|.
  const absRes = fit.x.map((x, i) => Math.abs(fit.y[i] - predict(x)));
  const g = leastSquares(fit.x.map(Math.abs), absRes, (u) => [1, u]);
  const scale = (x: number) => Math.max(0.05, g[0] + g[1] * Math.abs(x));

  // Split conformal: the ceil((n+1)(1-alpha))-th smallest calibration score.
  const rank = Math.ceil((N_CAL + 1) * (1 - ALPHA)) - 1;
  const constScores = cal.x.map((x, i) => Math.abs(cal.y[i] - predict(x))).sort((a, b) => a - b);
  const adaptScores = cal.x
    .map((x, i) => Math.abs(cal.y[i] - predict(x)) / scale(x))
    .sort((a, b) => a - b);

  return {
    predict,
    scale,
    qConst: constScores[rank],
    qAdapt: adaptScores[rank],
    source: { x: Float32Array.from(fit.x), y: Float32Array.from(fit.y) }
  };
}

/** Wilson 95% interval for a proportion. */
function wilson(k: number, n: number): [number, number] {
  if (n === 0) return [0, 1];
  const z = 1.96;
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = (p + (z * z) / (2 * n)) / d;
  const h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [Math.max(0, c - h), Math.min(1, c + h)];
}

/* ---------------------------------------------------------------- component */

interface Readout {
  n: number;
  coverage: number;
  lo: number;
  hi: number;
  width: number;
  centre: number;
  centreN: number;
  edge: number;
  edgeN: number;
}

export function TransferExperiment() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [shift, setShift] = useState(0);
  const [change, setChange] = useState(0);
  const [adaptive, setAdaptive] = useState(false);
  const [readout, setReadout] = useState<Readout>({
    n: 0, coverage: 0, lo: 0, hi: 1, width: 0, centre: 0, centreN: 0, edge: 0, edgeN: 0
  });

  // Mutable simulation state lives in a ref so the animation loop never
  // re-renders React; React only receives a summary a few times a second.
  const sim = useRef({
    shift: 0,
    change: 0,
    adaptive: false,
    dirty: true,
    model: null as Model | null,
    rand: mulberry32(7),
    xs: new Float32Array(CAPACITY),
    ys: new Float32Array(CAPACITY),
    born: new Float32Array(CAPACITY),
    count: 0,
    head: 0,
    spawnDebt: 0
  });

  // Push UI state into the simulation and start a fresh stream.
  useEffect(() => {
    const s = sim.current;
    s.shift = shift;
    s.change = change;
    s.adaptive = adaptive;
    s.count = 0;
    s.head = 0;
    s.dirty = true;
  }, [shift, change, adaptive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const s = sim.current;
    if (!s.model) s.model = fitModel();
    const model = s.model;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    const pad = { l: 8, r: 8, t: 10, b: 34 };
    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(280, rect.width);
      h = Math.round(Math.min(520, Math.max(340, w * 0.52)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.dirty = true;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const px = (x: number) => pad.l + ((x - X_MIN) / (X_MAX - X_MIN)) * (w - pad.l - pad.r);
    const py = (y: number) => pad.t + (1 - (y - Y_MIN) / (Y_MAX - Y_MIN)) * (h - pad.t - pad.b);
    const halfWidth = (x: number) => (s.adaptive ? model.qAdapt * model.scale(x) : model.qConst);

    const spawn = (k: number, now: number) => {
      for (let i = 0; i < k; i++) {
        const x = s.shift + normalFrom(s.rand);
        const y = truth(x) + s.change * x + noiseSd(x) * normalFrom(s.rand);
        s.xs[s.head] = x;
        s.ys[s.head] = y;
        s.born[s.head] = now;
        s.head = (s.head + 1) % CAPACITY;
        if (s.count < CAPACITY) s.count++;
      }
    };

    // Static layer: grid, band, fitted curve and source data. None of it
    // depends on the new data, so it is drawn once to an offscreen canvas and
    // only redrawn when the size or the band type changes.
    const layer = document.createElement("canvas");
    const lctx = layer.getContext("2d");
    let layerKey = "";
    const steps = 180;

    const buildLayer = () => {
      if (!lctx) return;
      const dpr = canvas.width / w;
      layer.width = canvas.width;
      layer.height = canvas.height;
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, w, h);

      lctx.strokeStyle = "#ECEAE7";
      lctx.lineWidth = 1;
      lctx.beginPath();
      for (let x = Math.ceil(X_MIN); x <= X_MAX; x++) {
        lctx.moveTo(Math.round(px(x)) + 0.5, pad.t);
        lctx.lineTo(Math.round(px(x)) + 0.5, h - pad.b);
      }
      for (let y = Math.ceil(Y_MIN); y <= Y_MAX; y++) {
        lctx.moveTo(pad.l, Math.round(py(y)) + 0.5);
        lctx.lineTo(w - pad.r, Math.round(py(y)) + 0.5);
      }
      lctx.stroke();

      // Where the model learned: the bulk of the source x range, on the axis.
      lctx.fillStyle = "rgba(120,113,108,0.10)";
      lctx.fillRect(px(-2), h - pad.b, px(2) - px(-2), 6);

      lctx.save();
      lctx.beginPath();
      lctx.rect(pad.l, pad.t, w - pad.l - pad.r, h - pad.t - pad.b);
      lctx.clip();

      lctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / steps;
        const yy = model.predict(x) + halfWidth(x);
        if (i === 0) lctx.moveTo(px(x), py(yy));
        else lctx.lineTo(px(x), py(yy));
      }
      for (let i = steps; i >= 0; i--) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / steps;
        lctx.lineTo(px(x), py(model.predict(x) - halfWidth(x)));
      }
      lctx.closePath();
      lctx.fillStyle = "rgba(29,78,216,0.08)";
      lctx.fill();
      lctx.strokeStyle = "rgba(29,78,216,0.35)";
      lctx.stroke();

      lctx.fillStyle = "rgba(120,113,108,0.45)";
      const src = model.source;
      const srcDot = w < 520 ? 0.7 : 1;
      lctx.beginPath();
      for (let i = 0; i < src.x.length; i++) {
        lctx.rect(px(src.x[i]) - srcDot, py(src.y[i]) - srcDot, srcDot * 2, srcDot * 2);
      }
      lctx.fill();

      lctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / steps;
        if (i === 0) lctx.moveTo(px(x), py(model.predict(x)));
        else lctx.lineTo(px(x), py(model.predict(x)));
      }
      lctx.strokeStyle = "#1C1917";
      lctx.lineWidth = 1.5;
      lctx.stroke();
      lctx.restore();
    };

    const draw = (now: number) => {
      const key = `${canvas.width}x${canvas.height}:${s.adaptive}`;
      if (key !== layerKey) {
        buildLayer();
        layerKey = key;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(canvas.width / w, 0, 0, canvas.width / w, 0, 0);

      ctx.save();
      ctx.beginPath();
      ctx.rect(pad.l, pad.t, w - pad.l - pad.r, h - pad.t - pad.b);
      ctx.clip();

      // New data, coloured by whether the band covers it. Settled points go
      // into one path per colour and one fill; only points that arrived in
      // the last third of a second are drawn individually, growing in.
      const dot = w < 520 ? 0.9 : 1.4;
      const settledIn = new Path2D();
      const settledOut = new Path2D();
      for (let i = 0; i < s.count; i++) {
        const x = s.xs[i];
        const y = s.ys[i];
        const inside = Math.abs(y - model.predict(x)) <= halfWidth(x);
        const age = reduced ? 1 : (now - s.born[i]) / 0.35;
        if (age >= 1) {
          (inside ? settledIn : settledOut).rect(px(x) - dot, py(y) - dot, dot * 2, dot * 2);
        } else {
          const r = dot + (1 - age) * dot * 1.6;
          ctx.globalAlpha = 0.35 + 0.5 * age;
          ctx.fillStyle = inside ? "#1D4ED8" : "#C2410C";
          ctx.fillRect(px(x) - r, py(y) - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = "#1D4ED8";
      ctx.fill(settledIn);
      ctx.fillStyle = "#C2410C";
      ctx.fill(settledOut);
      ctx.globalAlpha = 1;
      ctx.restore();

      // Where the new data comes from: its density along the x axis, with a
      // handle showing the current shift.
      const base = h - pad.b + 26;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const x = X_MIN + ((X_MAX - X_MIN) * i) / steps;
        const d = Math.exp(-0.5 * (x - s.shift) ** 2);
        if (i === 0) ctx.moveTo(px(x), base - d * 16);
        else ctx.lineTo(px(x), base - d * 16);
      }
      ctx.strokeStyle = "rgba(29,78,216,0.6)";
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.arc(px(s.shift), base - 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const summarise = () => {
      let k = 0;
      let width = 0;
      let cK = 0;
      let cN = 0;
      let eK = 0;
      let eN = 0;
      for (let i = 0; i < s.count; i++) {
        const x = s.xs[i];
        const hw = halfWidth(x);
        width += 2 * hw;
        const ok = Math.abs(s.ys[i] - model.predict(x)) <= hw;
        if (ok) k++;
        const ax = Math.abs(x);
        if (ax < 0.7) {
          cN++;
          if (ok) cK++;
        } else if (ax > 1.5) {
          eN++;
          if (ok) eK++;
        }
      }
      const [lo, hi] = wilson(k, s.count);
      setReadout({
        n: s.count,
        coverage: s.count ? k / s.count : 0,
        lo,
        hi,
        width: s.count ? width / s.count : 0,
        centre: cN ? cK / cN : 0,
        centreN: cN,
        edge: eN ? eK / eN : 0,
        edgeN: eN
      });
    };

    let raf = 0;
    let last = performance.now() / 1000;
    let lastSummary = 0;
    let visible = true;

    const frame = () => {
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, now - last);
      last = now;

      if (reduced) {
        if (s.dirty) {
          s.count = 0;
          s.head = 0;
          spawn(CAPACITY, now);
          draw(now);
          summarise();
          s.dirty = false;
        }
      } else {
        // Refill quickly after a change, then stream at a steady rate.
        const rate = s.count < 300 ? SPAWN_PER_SEC * 8 : SPAWN_PER_SEC;
        s.spawnDebt += rate * dt;
        const k = Math.floor(s.spawnDebt);
        s.spawnDebt -= k;
        if (k > 0) spawn(k, now);
        draw(now);
        s.dirty = false;
        if (now - lastSummary > 0.25) {
          summarise();
          lastSummary = now;
        }
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    // Only animate while on screen and while the tab is visible.
    const io = new IntersectionObserver(([entry]) => {
      const on = entry.isIntersecting && !document.hidden;
      if (on && !visible) {
        visible = true;
        last = performance.now() / 1000;
        raf = requestAnimationFrame(frame);
      } else if (!on) {
        visible = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);
    const onVis = () => {
      if (document.hidden) {
        visible = false;
        cancelAnimationFrame(raf);
      } else {
        visible = true;
        last = performance.now() / 1000;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);

    // Dragging: left and right moves where new data comes from, up and down
    // changes how the outcome relates to the input.
    let dragging = false;
    const fromPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = X_MIN + ((e.clientX - rect.left - pad.l) / (w - pad.l - pad.r)) * (X_MAX - X_MIN);
      const fy = (e.clientY - rect.top - pad.t) / (h - pad.t - pad.b);
      const nextShift = Math.max(-SHIFT_MAX, Math.min(SHIFT_MAX, x));
      const nextChange = Math.max(-CHANGE_MAX, Math.min(CHANGE_MAX, (0.5 - fy) * 2 * CHANGE_MAX));
      setShift(Math.round(nextShift * 20) / 20);
      setChange(Math.round(nextChange * 20) / 20);
    };
    const down = (e: PointerEvent) => {
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      fromPointer(e);
    };
    const move = (e: PointerEvent) => {
      if (dragging) fromPointer(e);
    };
    const up = () => {
      dragging = false;
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const verdict =
    readout.n < 200
      ? "Collecting new data…"
      : readout.hi < 1 - ALPHA
        ? "Below the promised 90%. The band was calibrated on data that no longer looks like this."
        : readout.lo > 1 - ALPHA
          ? "Above 90%. The band is wider than it needs to be here."
          : "Consistent with 90%, within sampling error.";
  const below = readout.n >= 200 && readout.hi < 1 - ALPHA;

  return (
    <section
      aria-labelledby="experiment-heading"
      className="mx-auto w-full max-w-shell border-t border-border px-6 py-20 sm:px-10"
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Interactive experiment</p>
          <h2 id="experiment-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
            What happens to a 90% interval when the data moves?
          </h2>
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary lg:col-span-5 lg:pt-10">
          A model (black line) and a band meant to contain 90% of outcomes are
          fitted on data from one place (grey). New points arrive from somewhere
          else. Drag across the plot to move where they come from, or up and
          down to change how the outcome depends on the input. This is a small
          simulation, not real data, but it is the question my papers ask.
        </p>
      </div>

      <div ref={wrapRef} className="mt-10 w-full touch-pan-y select-none">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Simulation: new data shifted by ${shift.toFixed(2)} with relationship change ${change.toFixed(
            2
          )}. The band covers ${pct(readout.coverage)} of ${readout.n} new points against a nominal 90%.`}
          className="block cursor-crosshair rounded-[12px] border border-rule bg-white"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <label className="block text-[13px] text-text-secondary">
            <span className="flex justify-between">
              <span>Where new data comes from</span>
              <span className="numeral text-text">shift {shift.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={-SHIFT_MAX}
              max={SHIFT_MAX}
              step={0.05}
              value={shift}
              aria-label="Where new data comes from (shift)"
              onChange={(e) => setShift(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
          </label>
          <label className="block text-[13px] text-text-secondary">
            <span className="flex justify-between">
              <span>How the relationship changes</span>
              <span className="numeral text-text">change {change.toFixed(2)}</span>
            </span>
            <input
              type="range"
              min={-CHANGE_MAX}
              max={CHANGE_MAX}
              step={0.05}
              value={change}
              aria-label="How the relationship changes"
              onChange={(e) => setChange(Number(e.target.value))}
              className="mt-2 w-full accent-[#1D4ED8]"
            />
          </label>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px]">
            <label className="inline-flex items-center gap-2 text-text-secondary">
              <input
                type="checkbox"
                checked={adaptive}
                onChange={(e) => setAdaptive(e.target.checked)}
                className="h-4 w-4 accent-[#1D4ED8]"
              />
              Let the band width adapt to the input
            </label>
            <button
              type="button"
              onClick={() => {
                setShift(0);
                setChange(0);
              }}
              className="text-text-secondary underline decoration-rule-strong underline-offset-4 hover:text-ink"
            >
              Reset to the source
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <dl className="grid grid-cols-3 gap-4 border-t border-rule pt-4">
            <div>
              <dt className="label">Promised</dt>
              <dd className="numeral mt-1 text-[22px] text-ink">90%</dd>
            </div>
            <div>
              <dt className="label">Covered</dt>
              <dd className={`numeral mt-1 text-[22px] ${below ? "text-[#C2410C]" : "text-ink"}`}>
                {readout.n ? pct(readout.coverage) : "–"}
              </dd>
              <dd className="numeral text-[11px] text-text-secondary">
                95% CI {pct(readout.lo)} to {pct(readout.hi)}
              </dd>
            </div>
            <div>
              <dt className="label">Band width</dt>
              <dd className="numeral mt-1 text-[22px] text-ink">{readout.width.toFixed(2)}</dd>
              <dd className="numeral text-[11px] text-text-secondary">{readout.n} new points</dd>
            </div>
          </dl>
          <p className="mt-4 text-[14px] leading-relaxed text-text">{verdict}</p>
          <p className="numeral mt-2 text-[12px] text-text-secondary">
            Covered near the centre (|x| &lt; 0.7):{" "}
            {readout.centreN >= 30 ? pct(readout.centre) : "–"} · at the edges (|x| &gt; 1.5):{" "}
            {readout.edgeN >= 30 ? pct(readout.edge) : "–"}
          </p>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[12px] text-text-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[#1D4ED8]" aria-hidden="true" /> inside the band
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[#C2410C]" aria-hidden="true" /> outside
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-[#A8A29E]" aria-hidden="true" /> data the model learned from
            </span>
          </p>
        </div>
      </div>

      <details className="mt-10 max-w-3xl text-[14px] leading-relaxed text-text-secondary">
        <summary className="cursor-pointer text-text">How this is computed</summary>
        <p className="mt-3">
          Everything runs in your browser. The true relationship is
          y = sin(1.1x) + 0.25x, with noise that grows with |x|. A cubic is
          fitted by least squares to 600 points drawn around x = 0, and the band
          is set by split conformal prediction on 600 further points, so that it
          covers 90% of new data drawn the same way. The adaptive option scales
          the band by a fitted estimate of the noise at each x. New points are
          scored as they arrive, and the coverage interval is a Wilson 95%
          interval over the most recent {CAPACITY.toLocaleString("en")} points.
        </p>
        <p className="mt-3">
          Two things to try. Move the new data far to one side, where the cubic
          was never fitted, and coverage falls even though the true
          relationship has not changed. Then compare the two bands at the
          original position: both cover about 90% overall, but the fixed-width
          band misses more often at the edges and less often in the middle. The
          second effect is close to a lead in my working paper on satellite
          poverty estimates, where fixed-width intervals appeared to fail in
          shape for the held-out country while adaptive ones did not. That
          paper found that average coverage held across the border, which this
          simulation does not try to reproduce.
        </p>
      </details>
    </section>
  );
}
