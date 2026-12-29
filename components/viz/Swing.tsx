"use client";

import { useMemo, useState } from "react";

export interface SwingRow {
  name: string;
  region: string;
  a: number;
  b: number;
}

/**
 * Fifty-three constituencies, two elections: the winner's share in 2021 (ochre)
 * and in 2026 (blue), one line each. Sorted by where they ended.
 */
export function Swing({ rows, regions }: { rows: SwingRow[]; regions: string[] }) {
  const [region, setRegion] = useState<string | null>(null);
  const [on, setOn] = useState<string | null>(null);
  const sorted = useMemo(() => [...rows].sort((p, q) => q.b - p.b), [rows]);
  const shown = region ? rows.filter((r) => r.region === region) : rows;
  const down = shown.filter((r) => r.b < r.a).length;
  const cur = sorted.find((r) => r.name === on);

  return (
    <figure>
      <figcaption>
        <h4 className="ui text-[clamp(1.25rem,2vw,1.625rem)] font-semibold leading-tight text-ink">
          Barrow&apos;s share fell in {down} of {shown.length} constituencies{region ? ` in ${region}` : ""}
        </h4>
        <p className="mt-2 min-h-[1.6em] text-[1.0625rem] text-text-secondary" aria-live="polite">
          {cur ? (
            <><span className="ui font-semibold text-ink">{cur.name}</span>, <span className="data elsewhere">{(cur.a * 100).toFixed(1)}%</span> to <span className="data here">{(cur.b * 100).toFixed(1)}%</span></>
          ) : (
            <><span className="elsewhere">2021</span> to <span className="here">2026</span>, share of the valid vote. Touch or point at a line to read it.</>
          )}
        </p>
      </figcaption>
      <div className="mt-4 flex flex-wrap gap-y-[-1.5px]" role="group" aria-label="Region">
        {[null, ...regions].map((r) => (
          <button key={r ?? "all"} type="button" className="seg -mb-[1.5px] !min-h-10 !px-3 !text-[0.875rem]" aria-pressed={region === r} onClick={() => setRegion(r)}>
            {r ?? "All"}
          </button>
        ))}
      </div>
      <div className="relative mt-6 pb-6">
        {[0, 25, 50, 75, 100].map((t) => (
          <div key={t} className={`absolute bottom-0 top-0 border-l ${t === 50 ? "border-rule-strong" : "border-rule"}`} style={{ left: `${t}%` }}>
            <span className={`data absolute bottom-0 text-[0.75rem] text-text-faint ${t === 100 ? "right-1" : "left-1"}`}>{t}%</span>
          </div>
        ))}
        <ul onMouseLeave={() => setOn(null)}>
          {sorted.map((r) => {
            const dim = region && r.region !== region;
            const lo = Math.min(r.a, r.b) * 100;
            const hi = Math.max(r.a, r.b) * 100;
            return (
              <li
                key={r.name}
                onMouseEnter={() => setOn(r.name)}
                onPointerDown={() => setOn(r.name)}
                className={`relative h-[13px] transition-opacity duration-300 ${dim ? "opacity-[0.12]" : ""}`}
              >
                <span className="sr-only">{r.name}, {r.region}: {(r.a * 100).toFixed(1)} percent in 2021, {(r.b * 100).toFixed(1)} percent in 2026</span>
                <span className={`absolute top-1/2 -translate-y-1/2 ${on === r.name ? "h-[5px] bg-ink" : "h-[2px] bg-rule-strong"}`} style={{ left: `${lo}%`, width: `${hi - lo}%` }} />
                <span className="absolute top-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-elsewhere" style={{ left: `${r.a * 100}%` }} />
                <span className="absolute top-1/2 h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-here" style={{ left: `${r.b * 100}%` }} />
              </li>
            );
          })}
        </ul>
      </div>
    </figure>
  );
}
