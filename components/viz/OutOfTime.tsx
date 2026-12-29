"use client";

import { useState } from "react";
import oot from "@/lib/viz/oot.json";

/**
 * Stop the model, then see whether it was right.
 *
 * For each cut-off, the classical Lee-Carter model is fitted only on the years
 * up to it and asked for every year after, using backtest() from the
 * projection repository. The points are the UN's life expectancy estimates.
 * Blue points fall inside the 95% interval; ochre ones fall outside it.
 */
type Run = { rows: number[][]; mae: number; in: number; n: number };
const RUNS = oot.runs as Record<string, Run>;
const CUTS = Object.keys(RUNS).map(Number);
const X0 = 1950;
const X1 = 2024;
const Y0 = 20;
const Y1 = 80;
const x = (v: number) => ((v - X0) / (X1 - X0)) * 100;
const y = (v: number) => (1 - (Math.max(Y0, Math.min(Y1, v)) - Y0) / (Y1 - Y0)) * 100;

export function OutOfTime() {
  const [cut, setCut] = useState(1980);
  const run = RUNS[cut];
  const by = new Map(run.rows.map((r) => [r[0], r]));
  const line = (k: number) => run.rows.map((r, i) => `${i ? "L" : "M"}${x(r[0]).toFixed(2)},${y(r[k]).toFixed(2)}`).join("");
  const band = line(3) + [...run.rows].reverse().map((r) => `L${x(r[0]).toFixed(2)},${y(r[2]).toFixed(2)}`).join("") + "Z";
  const missed = run.n - run.in;

  return (
    <figure>
      <div className="grid grid-cols-1 items-end gap-x-12 gap-y-6 lg:grid-cols-12">
        <figcaption className="lg:col-span-7">
          <h4 className="display text-[clamp(1.625rem,3vw,2.75rem)] leading-[1.05]">
            Stop the model in <span className="num text-elsewhere">{cut}</span>. {missed === 0
              ? `It catches all ${run.n} years that followed.`
              : missed === 1
                ? `It misses 1 of the ${run.n} years that followed.`
                : `It misses ${missed} of the ${run.n} years that followed.`}
          </h4>
        </figcaption>
        <div className="lg:col-span-5">
          <label htmlFor="oot-cut" className="label">Last year the model is allowed to see</label>
          <input
            id="oot-cut"
            type="range"
            min={CUTS[0]}
            max={CUTS[CUTS.length - 1]}
            step={5}
            value={cut}
            onChange={(e) => setCut(Number(e.target.value))}
            aria-valuetext={`${cut}. ${run.in} of ${run.n} later years inside the 95 percent interval, average error ${run.mae} years`}
            className="range"
          />
        </div>
      </div>

      <div className="relative mt-6 h-[min(56svh,30rem)] min-h-[20rem]">
        {[30, 40, 50, 60, 70].map((v) => (
          <div key={v} className="absolute inset-x-0 border-t border-rule" style={{ top: `${y(v)}%` }}>
            <span className="data absolute left-0 top-1 text-[0.8125rem] text-text-faint">{v}{v === 70 ? " years of life expected at birth" : ""}</span>
          </div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect x="0" y="0" width={x(cut + 0.5)} height="100" className="fill-ink" opacity="0.07" style={{ transition: "width .5s cubic-bezier(.2,.8,.2,1)" }} />
          <path d={band} className="fill-ink" opacity="0.2" style={{ transition: "d .5s cubic-bezier(.2,.8,.2,1)" }} />
          <path d={line(1)} fill="none" className="stroke-ink" strokeWidth="2" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
        </svg>
        {(oot.obs as number[][]).map(([a, v]) => {
          const r = by.get(a);
          const out = r ? v < r[2] || v > r[3] : false;
          return (
            <span
              key={a}
              aria-hidden="true"
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 ${
                r ? (out ? "h-[5px] w-[5px] bg-elsewhere sm:h-[9px] sm:w-[9px]" : "h-[5px] w-[5px] bg-ink sm:h-[9px] sm:w-[9px]") : "h-[3px] w-[3px] bg-ink/60 sm:h-[5px] sm:w-[5px]"
              }`}
              style={{ left: `${x(a)}%`, top: `${y(v)}%` }}
            />
          );
        })}
        <span className="data absolute bottom-0 -translate-x-full whitespace-nowrap pr-3 text-[0.875rem] text-ink transition-[left] duration-500 max-sm:hidden" style={{ left: `${x(cut + 0.5)}%` }}>the model sees this</span>
        <span className="data absolute bottom-0 whitespace-nowrap pl-3 text-[0.875rem] text-ink transition-[left] duration-500 max-sm:hidden" style={{ left: `${x(cut + 0.5)}%` }}>and is tested on this</span>
      </div>
      <div className="data mt-2 flex justify-between border-t border-rule-strong pt-2 text-[0.8125rem] text-text-faint" aria-hidden="true">
        <span>1950</span><span>1975</span><span>2000</span><span>2023</span>
      </div>

      <p className="prose-body measure mt-6 text-text-secondary">
        {cut === 1980
          ? "Life expectancy rose slowly to 1980, then much faster. A model that only knew the slow years stayed confident and was wrong: its interval never opened to admit the change."
          : `Average error ${run.mae} years. The dots are the UN's estimates, and the band is what the model said to expect.`}{" "}
        <span className="text-text-faint">{cut === 1980 ? "Drag the year to 1985 and watch it open. " : ""}Computed for this page with the project&apos;s own code.</span>
      </p>
    </figure>
  );
}
