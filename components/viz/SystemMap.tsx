"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { System } from "@/lib/systems";

/**
 * A system you can take apart. Choosing a part lights everything that feeds it
 * and everything it feeds, and says what it does. Lines are measured from the
 * parts themselves, so the same drawing runs across on a wide screen and down
 * on a phone.
 */
export function SystemMap({ system }: { system: System }) {
  const [on, setOn] = useState(system.start);
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ d: string; k: string }[]>([]);
  const parts = useMemo(() => system.columns.flat(), [system]);
  const cur = parts.find((p) => p.id === on)!;

  const reach = useMemo(() => {
    const walk = (from: string, dir: 0 | 1) => {
      const seen = new Set<string>();
      const go = (id: string) =>
        system.links.forEach((l) => {
          if (l[dir] === id) {
            const k = l.join(">");
            if (!seen.has(k)) {
              seen.add(k);
              go(l[1 - dir]);
            }
          }
        });
      go(from);
      return seen;
    };
    return new Set([...walk(on, 0), ...walk(on, 1)]);
  }, [on, system]);
  const lit = useMemo(() => new Set([on, ...[...reach].flatMap((k) => k.split(">"))]), [on, reach]);

  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const o = el.getBoundingClientRect();
    const across = matchMedia("(min-width: 1024px)").matches;
    const at = (id: string) => el.querySelector(`[data-part="${id}"]`)!.getBoundingClientRect();
    setLines(
      system.links.map(([a, b]) => {
        const p = at(a);
        const q = at(b);
        // Two parts in the same column join top to bottom, whatever the direction.
        const side = across && Math.abs(p.left - q.left) > 4;
        const [x1, y1, x2, y2] = side
          ? [p.right - o.left, p.top + p.height / 2 - o.top, q.left - o.left, q.top + q.height / 2 - o.top]
          : [p.left + p.width / 2 - o.left, p.bottom - o.top, q.left + q.width / 2 - o.left, q.top - o.top];
        const m = side ? (x2 - x1) / 2 : (y2 - y1) / 2;
        const d = side
          ? `M${x1},${y1}C${x1 + m},${y1} ${x2 - m},${y2} ${x2},${y2}`
          : `M${x1},${y1}C${x1},${y1 + m} ${x2},${y2 - m} ${x2},${y2}`;
        return { d, k: `${a}>${b}` };
      })
    );
  }, [system]);

  useEffect(() => {
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div>
      <div ref={box} className="relative">
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true" fill="none">
          {lines.map(({ d, k }) => (
            <path key={k} d={d} strokeWidth={reach.has(k) ? 2.5 : 1.25} className={`transition-colors duration-300 ${reach.has(k) ? "stroke-here" : "stroke-rule-strong"}`} />
          ))}
        </svg>
        <div className="relative flex flex-col gap-10 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-14">
          {system.columns.map((c, i) => (
            <div key={i} className="flex flex-wrap justify-center gap-3 lg:flex-col lg:flex-nowrap lg:gap-8">
              {c.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  data-part={p.id}
                  aria-pressed={on === p.id}
                  onClick={() => setOn(p.id)}
                  onMouseEnter={() => setOn(p.id)}
                  className={`ui min-h-14 min-w-[8.5rem] flex-1 border-2 px-3.5 py-3 text-left text-[1.0625rem] font-semibold leading-tight transition-colors duration-200 lg:flex-none ${
                    on === p.id
                      ? "border-ink bg-ink text-background"
                      : lit.has(p.id)
                        ? `${p.check ? "border-elsewhere" : "border-here"} bg-background text-ink`
                        : `${p.check ? "border-elsewhere" : "border-rule-strong"} bg-background text-text-secondary`
                  }`}
                >
                  {p.name}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-2 border-t-2 border-ink pt-5 lg:min-h-[7.5rem] lg:grid-cols-12" aria-live="polite">
        <p className="ui text-[1.375rem] font-semibold leading-tight text-ink lg:col-span-4">
          {cur.name}
          {cur.check && <span className="elsewhere mt-1 block text-[1rem] font-medium">A result can be refused here</span>}
        </p>
        <p className="ui min-h-[6.5rem] text-[clamp(1.125rem,1.5vw,1.375rem)] leading-[1.45] text-text lg:col-span-8 lg:min-h-0">{cur.does}</p>
      </div>
    </div>
  );
}
