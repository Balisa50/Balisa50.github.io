import feed from "@/public/data/gambia-2026.json";
import { CANDIDATES_2026 } from "@/lib/gambia2026";
import e0 from "@/lib/viz/e0.json";
import oot from "@/lib/viz/oot.json";
import pop from "@/lib/viz/pop.json";

const un = new Map(pop.un as [number, number][]);
const n = (i: number) => ({ "--n": i }) as React.CSSProperties;

/** Population in five years: this projection beside the UN's. From the 1,000 runs in the public repository. */
export function PopulationBars() {
  return (
    <figure data-in className="cols">
      <figcaption>Population of The Gambia, in millions</figcaption>
      <p className="cols-key"><span><i className="mine" />My projection</span><span><i />United Nations</span></p>
      <div className="cols-plot">
        {[2030, 2040, 2050, 2060, 2074].map((y, i) => {
          const a = pop.med[y - 2024], b = un.get(y)!;
          return (
            <div key={y} style={n(i)}>
              <span className="mine" style={{ height: `${(a / 6) * 100}%` }}><b>{a.toFixed(2)}</b></span>
              <span style={{ height: `${(b / 6) * 100}%` }}><b>{b.toFixed(2)}</b></span>
              <em>{y}</em>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

const lived = new Map(oot.obs as [number, number][]);

/** Life expectancy at birth, UN estimates. */
export function LifeBars() {
  return (
    <figure data-in className="cols one">
      <figcaption>Years a baby born in The Gambia could expect to live</figcaption>
      <div className="cols-plot">
        {[1950, 1960, 1970, 1980, 1990, 2000, 2010, 2023].map((y, i) => (
          <div key={y} style={n(i)}>
            <span className={y === 2023 ? "mine" : ""} style={{ height: `${(lived.get(y)! / 74) * 100}%` }}><b>{Math.round(lived.get(y)!)}</b></span>
            <em>{y}</em>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** Dependents for every 100 people of working age. From reports/research-report.md, section on age structure. */
const AGES = [["2023", 71.7, 5.4], ["2074", 31.8, 17.8]] as const;
export function DependentBars() {
  return (
    <figure data-in className="rows stack">
      <figcaption>For every 100 Gambians of working age</figcaption>
      <p className="cols-key"><span><i className="mine" />Children</span><span><i />Over 65</span></p>
      <ul>
        {AGES.map(([y, young, old]) => (
          <li key={y}>
            <span>{y}</span>
            <div><i className="mine" style={{ width: `${young / 0.8}%` }}>{Math.round(young)}</i><i style={{ width: `${old / 0.8}%` }}>{Math.round(old)}</i></div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const width = (rows: number[][]) => { const r = rows.find(([y]) => y === 2074)!; return r[2] - r[1]; };
const WIDTHS: [string, number][] = [["United Nations", width(e0.un)], ["Lee-Carter", width(e0.usual)], ["Li-Lee, with neighbours", width(e0.lilee)], ["Lee-Carter, Bayesian", width(e0.bayes)]];

/** How wide each 95% interval for life expectancy is in 2074. From data/processed/horizon_divergence.csv. */
export function WidthBars() {
  return (
    <figure data-in className="rows">
      <figcaption>How many years wide is each forecast&apos;s range in 2074?</figcaption>
      <ul>
        {WIDTHS.map(([k, v], i) => <li key={k} className={i ? "mine" : ""}><span>{k}</span><div><i style={{ width: `${(v / 20) * 100}%` }} /></div><b>{v.toFixed(1)}</b></li>)}
      </ul>
      <p>95% interval for life expectancy at birth in The Gambia, in years.</p>
    </figure>
  );
}

/** The national result of 5 December 2026, from the same file the dashboard reads. */
const TOTALS = feed.national.votes as Record<string, number>;
const CAST = Object.values(TOTALS).reduce((a, b) => a + b, 0);
const SHARES = CANDIDATES_2026.map((c) => [c.name, (100 * TOTALS[c.key]) / CAST] as [string, number]).sort((a, b) => b[1] - a[1]);
export function VoteBars() {
  const top = SHARES.slice(0, 4), rest = SHARES.slice(4).reduce((a, [, v]) => a + v, 0);
  return (
    <figure data-in className="rows">
      <figcaption>Presidential election, December 2026, % of valid votes</figcaption>
      <ul>
        {[...top, [`${SHARES.length - 4} others`, rest] as [string, number]].map(([name, v], i) => (
          <li key={name} className={i ? "" : "mine"} style={n(i)}><span>{name}</span><div><i style={{ width: `${v * 2}%` }} /></div><b>{v.toFixed(1)}</b></li>
        ))}
      </ul>
      <p>{CAST.toLocaleString("en-GB")} valid votes, all 53 constituencies.</p>
    </figure>
  );
}
