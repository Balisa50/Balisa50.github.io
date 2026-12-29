"use client";

import { useState } from "react";
import life from "@/lib/viz/life.json";
import { usePlay } from "@/components/home/Figures";

const X0 = 3;
const X1 = 16;
const x = (m: number) => ((m - X0) / (X1 - X0)) * 100;
const M = 1e6;
const max = Math.max(...(life.hist as number[][]).map((h) => h[1]));

const HIST = life.hist as [number, number][];
const RUNS = HIST.reduce((a, h) => a + h[1], 0);
/** The runs in a mixed-up order, so the shape builds the way a simulation does. */
let mixed: number[] | null = null;
function runs() {
  if (mixed) return mixed;
  mixed = HIST.flatMap(([, n], i) => Array<number>(n).fill(i));
  let a = 7;
  for (let i = mixed.length - 1; i > 0; i--) {
    a = (a * 16807) % 2147483647;
    const j = a % (i + 1);
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
}

/** 5,000 simulated five-year claims totals, and where the mean goes when more people die. */
export function Shock() {
  const [k, setK] = useState(0);
  const [, times, mean, cap] = life.scen[k] as [string, number, number, number];
  const base = (life.scen[0] as [string, number, number, number])[3];
  const over = mean > base;
  const { ref, t, again } = usePlay(7000);
  const done = Math.round(t * t * RUNS);
  const seen = t === 1 ? HIST.map((h) => h[1]) : HIST.map(() => 0);
  if (t < 1) for (let i = 0; i < done; i++) seen[runs()[i]]++;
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
      <div ref={ref} className="ticker mt-8">
        <p><strong>{done.toLocaleString("en-GB")}</strong> of {RUNS.toLocaleString("en-GB")} normal five-year runs</p>
        <button type="button" className="again" onClick={again}>Run it again</button>
      </div>
      <div className="relative mt-6 h-64 border-b border-rule-strong sm:h-80">
        {HIST.map(([b], i) => (
          <span
            key={b}
            aria-hidden="true"
            className={`absolute bottom-0 rounded-t-full ${b >= base ? "bg-here" : "bg-text-faint"}`}
            style={{ left: `${x(b / M)}%`, width: `calc(${(life.binw / M / (X1 - X0)) * 100}% - 1px)`, height: `${(seen[i] / max) * 82}%` }}
          />
        ))}
        <span className="absolute bottom-0 top-0 border-l-2 border-dashed border-here" style={{ left: `${x(base / M)}%` }}>
          <span className="ui absolute left-2 top-0 w-max max-w-[9.5rem] text-[0.875rem] font-medium leading-snug text-here sm:max-w-none">Capital held, ${(base / M).toFixed(2)}m</span>
        </span>
        <span className="absolute bottom-0 top-[13%] border-l-[3px] border-ink transition-[left] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ left: `${x(mean / M)}%` }}>
          <span className={`ui absolute top-0 w-max text-[0.875rem] font-medium text-ink ${k < 2 ? "right-2" : "left-2"}`}>Average claims, ${(mean / M).toFixed(2)}m</span>
        </span>
      </div>
      <div className="data mt-2 flex justify-between text-[0.8125rem] text-text-faint" aria-hidden="true">
        <span>$3m</span><span>$9.5m</span><span>$16m</span>
      </div>
      <p className="mt-3 text-[0.9375rem] text-text-secondary">
        This scenario would need ${(cap / M).toFixed(2)} million to survive its own worst year in 200.
      </p>
    </figure>
  );
}
