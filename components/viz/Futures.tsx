"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import pop from "@/lib/viz/pop.json";

/**
 * Fifty years behind, fifty years ahead.
 *
 * Every line is output from github.com/Balisa50/gambia-population-projection.
 * The dashed line is the UN's medium variant, after its own estimates to 2023.
 * The fan is the 1,000 futures simulated from the 2024 census, sampled every
 * five years into public/data/futures.bin (a thousand rows of eleven unsigned
 * shorts, in hundreds of people). Moving the year cuts through all of them and
 * shows how they are spread.
 *
 * The axes, the UN line and the interval are plain SVG from the server, so the
 * chart is complete before any script runs. The canvas only adds the futures.
 */
const X0 = 1974;
const X1 = 2082;
const END = 2074;
const Y1 = 6.1;
const BASE = 2024;
const x = (year: number) => ((year - X0) / (X1 - X0)) * 100;
const y = (m: number) => (1 - m / Y1) * 100;
const path = (pts: number[][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${x(a).toFixed(2)},${y(b).toFixed(2)}`).join("");

const hist = pop.hist.filter(([a]) => a >= X0) as number[][];
const un = [hist[hist.length - 1], ...(pop.un as number[][])];
const years = pop.med.map((_, i) => BASE + i);
const band = (lo: number[], hi: number[]) =>
  path(years.map((a, i) => [a, hi[i]])) + years.map((a, i) => [a, lo[i]]).reverse().map(([a, b]) => `L${x(a).toFixed(2)},${y(b).toFixed(2)}`).join("") + "Z";
const BAND95 = band(pop.lo, pop.hi);
const HIST = path(hist);
const UN = path(un);
const unAt = new Map(pop.un as [number, number][]);
const N = 1000;
const K = 11;

export function Futures() {
  const [year, setYear] = useState(END);
  const [paths, setPaths] = useState<Uint16Array | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plot = useRef<HTMLDivElement>(null);

  // The futures arrive after the page is usable.
  useEffect(() => {
    let off = false;
    const load = () =>
      fetch("/data/futures.bin")
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        .then((b) => !off && setPaths(new Uint16Array(b)))
        .catch(() => {});
    const id = "requestIdleCallback" in window ? requestIdleCallback(load, { timeout: 1200 }) : setTimeout(load, 200);
    return () => {
      off = true;
      if ("cancelIdleCallback" in window) cancelIdleCallback(id as number);
      else clearTimeout(id);
    };
  }, []);

  // Draw all thousand once to a layer, then uncover it from the census outward.
  useEffect(() => {
    const cv = canvas.current;
    const box = plot.current;
    if (!cv || !box || !paths) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let start = 0;
    let done = still;
    const layer = document.createElement("canvas");
    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = box.clientWidth;
      const h = box.clientHeight;
      cv.width = layer.width = Math.round(w * dpr);
      cv.height = layer.height = Math.round(h * dpr);
      const l = layer.getContext("2d")!;
      l.setTransform(dpr, 0, 0, dpr, 0, 0);
      l.strokeStyle = getComputedStyle(box).getPropertyValue("--here").trim().replace(/^(\d+) (\d+) (\d+)$/, "rgb($1,$2,$3)");
      l.lineWidth = 0.8;
      l.globalAlpha = 0.07;
      for (let i = 0; i < N; i++) {
        l.beginPath();
        for (let k = 0; k < K; k++) {
          const px = (x(BASE + k * 5) / 100) * w;
          const py = (y(paths[i * K + k] / 10000) / 100) * h;
          if (k) l.lineTo(px, py);
          else l.moveTo(px, py);
        }
        l.stroke();
      }
    };
    const paint = (t: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const from = Math.floor(cv.width * (x(BASE) / 100));
      const w = Math.max(1, Math.round((cv.width - from) * t));
      ctx.drawImage(layer, from, 0, w, cv.height, from, 0, w, cv.height);
    };
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / 1700);
      paint(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(tick);
      else done = true;
    };
    build();
    if (still) paint(1);
    else raf = requestAnimationFrame(tick);
    const ro = new ResizeObserver(() => {
      build();
      if (done) paint(1);
    });
    ro.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [paths]);

  const pick = useCallback((clientX: number) => {
    const r = plot.current?.getBoundingClientRect();
    if (!r) return;
    const at = X0 + ((clientX - r.left) / r.width) * (X1 - X0);
    setYear(Math.round(Math.max(BASE, Math.min(END, at))));
  }, []);

  const i = year - BASE;
  const width = pop.hi[i] - pop.lo[i];
  const theirs = unAt.get(year);

  // How the thousand futures are spread at this year, as a sideways histogram.
  let ridge = "";
  if (paths && i > 0) {
    const lo = pop.lo[i] - width * 0.45;
    const hi = pop.hi[i] + width * 0.45;
    const bins = 26;
    const c = new Array(bins).fill(0);
    const k = Math.min(K - 2, Math.floor(i / 5));
    const f = (i - k * 5) / 5;
    for (let s = 0; s < N; s++) {
      const v = (paths[s * K + k] * (1 - f) + paths[s * K + k + 1] * f) / 10000;
      const b = Math.floor(((v - lo) / (hi - lo)) * bins);
      if (b >= 0 && b < bins) c[b]++;
    }
    const top = Math.max(...c);
    ridge =
      `M${x(year)},${y(lo)}` +
      c.map((n, b) => `L${(x(year) - (n / top) * 9).toFixed(2)},${y(lo + ((b + 0.5) / bins) * (hi - lo)).toFixed(2)}`).join("") +
      `L${x(year)},${y(hi)}Z`;
  }

  return (
    <figure className="relative">
      <figcaption className="pointer-events-none relative z-10 mx-auto w-full max-w-shell px-5 sm:px-10">
        <p className="num text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-none tracking-[-0.05em] text-ink">
          {pop.med[i].toFixed(2)}<span className="text-[0.36em] tracking-[-0.03em]"> million people in {year}</span>
        </p>
        <p className="mt-4 text-[1.0625rem] text-text-secondary">
          {i === 0 ? "Counted in the census, so no interval" : (
            <>95% interval <span className="num here">{pop.lo[i].toFixed(2)} to {pop.hi[i].toFixed(2)}</span></>
          )}
          {theirs ? <>. The UN&apos;s projection says <span className="num elsewhere">{theirs.toFixed(2)}</span></> : null}.
        </p>
      </figcaption>
      <div className="relative -mt-4 h-[24rem] sm:-mt-24 sm:h-[min(74svh,42rem)]">
          <div
            ref={plot}
            className="absolute inset-0 touch-pan-y"
            onPointerMove={(e) => e.pointerType === "mouse" && pick(e.clientX)}
            onPointerDown={(e) => pick(e.clientX)}
          >
            <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <g fill="none" vectorEffect="non-scaling-stroke">
                <path d={BAND95} className="fill-here" fillOpacity={paths ? 0 : 0.18} />
                <path d={HIST} className="stroke-elsewhere" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <path d={UN} className="stroke-elsewhere" strokeWidth="2" strokeDasharray="7 6" vectorEffect="non-scaling-stroke" />
                <path d={path([[year, 0], [year, Y1]])} className="stroke-rule-strong" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                {ridge && <path d={ridge} className="fill-ink" />}
                <path d={path([[year, pop.lo[i]], [year, pop.hi[i]]])} className="stroke-here" strokeWidth="5" vectorEffect="non-scaling-stroke" />
              </g>
            </svg>
            <span className="absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-background bg-here" style={{ left: `${x(BASE)}%`, top: `${y(pop.med[0])}%` }} aria-hidden="true" />
            <p className="ui absolute w-[9rem] text-[0.875rem] font-medium leading-snug text-here sm:w-[13rem]" style={{ left: `${x(BASE) + 1.5}%`, top: `calc(${y(pop.med[0])}% + 0.9rem)` }}>
              2024 census, 2.42 million
            </p>
            <p className="ui absolute hidden -translate-x-full whitespace-nowrap text-[0.875rem] font-medium text-elsewhere sm:block" style={{ left: `${x(2058)}%`, top: `calc(${y(unAt.get(2058)!)}% - 1.9rem)` }}>
              UN projection, set before the census
            </p>
          </div>
      </div>
      <div className="relative">
        <label className="sr-only" htmlFor="future-year">Year of the projection</label>
        <input
          id="future-year"
          type="range"
          min={BASE}
          max={END}
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          aria-valuetext={`${year}: ${pop.med[i].toFixed(2)} million, 95 percent interval ${pop.lo[i].toFixed(2)} to ${pop.hi[i].toFixed(2)} million`}
          className="range relative block"
          style={{ left: `calc(${x(BASE)}% - 0.6875rem)`, width: `calc(${x(END) - x(BASE)}% + 1.375rem)` }}
        />
        <p className="mx-auto w-full max-w-shell px-5 text-[0.9375rem] text-text-faint sm:px-10">One thousand simulated futures for The Gambia. Move the year.</p>
      </div>
    </figure>
  );
}
