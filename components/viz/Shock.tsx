"use client";

import { useState } from "react";
import life from "@/lib/viz/life.json";

const X0 = 3;
const X1 = 16;
const x = (m: number) => ((m - X0) / (X1 - X0)) * 100;
const M = 1e6;
const max = Math.max(...(life.hist as number[][]).map((h) => h[1]));

/** 5,000 simulated five-year claims totals, and where the mean goes when more people die. */
export function Shock() {
  const [k, setK] = useState(0);
  const [, times, mean, cap] = life.scen[k] as [string, number, number, number];
  const base = (life.scen[0] as [string, number, number, number])[3];
  const over = mean > base;
  return (
    <figure>
      <figcaption>
        <h4 className="ui max-w-[30ch] text-[clamp(1.25rem,2vw,1.625rem)] font-semibold leading-tight text-ink">
          {k === 0
            ? "In a normal five years, claims average $6.04 million"
            : `With ${times} times the deaths, average claims reach $${(mean / M).toFixed(2)} million${over ? ", past the capital held for the worst year in 200" : ""}`}
        </h4>
      </figcaption>
      <div className="mt-5 flex" role="group" aria-label="Mortality shock">
        {(life.scen as [string, number, number, number][]).map((s, i) => (
          <button key={s[0]} type="button" className="seg" aria-pressed={k === i} onClick={() => setK(i)}>{s[1] === 1 ? "Normal" : `${s[1]}×`}</button>
        ))}
      </div>
      <div className="relative mt-6 h-64 border-b border-rule-strong sm:h-80">
        {(life.hist as number[][]).map(([b, n]) => (
          <span
            key={b}
            aria-hidden="true"
            className={`absolute bottom-0 ${b >= base ? "bg-elsewhere" : "bg-ink"}`}
            style={{ left: `${x(b / M)}%`, width: `calc(${(life.binw / M / (X1 - X0)) * 100}% - 1px)`, height: `${(n / max) * 82}%` }}
          />
        ))}
        <span className="absolute bottom-0 top-0 border-l-2 border-dashed border-elsewhere" style={{ left: `${x(base / M)}%` }}>
          <span className="ui absolute left-2 top-0 w-max max-w-[9.5rem] text-[0.875rem] font-medium leading-snug text-elsewhere sm:max-w-none">Capital held, ${(base / M).toFixed(2)}m</span>
        </span>
        <span className="absolute bottom-0 top-[13%] border-l-[3px] border-here transition-[left] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ left: `${x(mean / M)}%` }}>
          <span className={`ui absolute top-0 w-max text-[0.875rem] font-medium text-here ${k < 2 ? "right-2" : "left-2"}`}>Average claims, ${(mean / M).toFixed(2)}m</span>
        </span>
      </div>
      <div className="data mt-2 flex justify-between text-[0.8125rem] text-text-faint" aria-hidden="true">
        <span>$3m</span><span>$9.5m</span><span>$16m</span>
      </div>
      <p className="mt-3 text-[0.9375rem] text-text-secondary">
        Bars are the 5,000 normal runs. This scenario would need ${(cap / M).toFixed(2)} million to survive its own worst year in 200.
      </p>
    </figure>
  );
}
