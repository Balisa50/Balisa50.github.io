import nova from "@/lib/viz/nova.json";

const NAMES: Record<string, string> = {};
const nice = (k: string) => NAMES[k] ?? k.replace(/_/g, " ").replace(/\b(usd|apr|gdp|fx)\b/g, (m) => m.toUpperCase());

/**
 * How closely each made-up column follows the real one, from NOVA's
 * validation_report.json. Drawn from 0.80 so the differences can be seen; the
 * scale says so.
 */
export function Columns() {
  const rows = (nova as [string, string, number][]).slice().sort((a, b) => b[2] - a[2]);
  const at = (v: number) => ((v - 0.8) / 0.2) * 100;
  return (
    <figure>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <h4 className="ui text-[clamp(1.25rem,2vw,1.625rem)] font-semibold leading-tight text-ink">All {rows.length} columns, scored one by one</h4>
        <p className="text-[1.0625rem] text-text-secondary">1.00 would be identical to the real data</p>
      </figcaption>
      <div className="mt-6 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
        {rows.map(([k, , v]) => (
          <div key={k} className="grid grid-cols-[minmax(0,11.5rem)_1fr_2.75rem] items-center gap-3 border-b border-rule py-[5px]">
            <span className="ui truncate text-[0.9375rem] text-text">{nice(k)}</span>
            <span className="relative h-2.5 bg-surface"><span className="draw-x absolute inset-y-0 left-0 bg-ink" style={{ width: `${Math.max(2, at(v))}%` }} /></span>
            <span className="data text-right text-[0.875rem] text-ink">{v.toFixed(2)}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[0.9375rem] text-text-faint">Bars start at 0.80. Similarity is one minus the largest gap between the two distributions.</p>
    </figure>
  );
}
