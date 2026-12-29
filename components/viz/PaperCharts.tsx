import sigma from "@/lib/viz/sigma.json";
import cough from "@/lib/viz/cough.json";

/**
 * Thirty countries: how much year-to-year variation is left in the mortality
 * series a forecast learns from. Blue: deaths are registered. Ochre: the series
 * is reconstructed. Medians 2.95 and 1.02, as reported in the paper.
 */
export function SigmaChart() {
  const rows = sigma as [string, boolean, number][];
  const top = 4.4;
  const med = (reg: boolean) => {
    const v = rows.filter((r) => r[1] === reg).map((r) => r[2]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  return (
    <figure>
      <figcaption className="ui text-[1.125rem] font-semibold leading-snug text-ink">
        Where deaths are not fully registered, the past looks calmer than it was
      </figcaption>
      <div className="mt-6 space-y-7">
        {[true, false].map((reg) => (
          <div key={String(reg)}>
            <p className={`ui text-[0.9375rem] font-medium ${reg ? "here" : "elsewhere"}`}>
              {reg ? "Complete registration" : "Reconstructed series"}, median <span className="data">{med(reg).toFixed(2)}</span>
            </p>
            <div className="relative mt-2 h-11 border-b border-rule-strong">
              {rows.filter((r) => r[1] === reg).map(([name, , v]) => (
                <span
                  key={name}
                  title={`${name}, ${v}`}
                  className={`absolute bottom-0 w-[3px] ${name === "Gambia" ? "h-11 bg-ink" : reg ? "h-7 bg-here" : "h-7 bg-elsewhere"}`}
                  style={{ left: `${(v / top) * 100}%` }}
                >
                  {name === "Gambia" && <span className="ui absolute left-2 top-0 whitespace-nowrap text-[0.875rem] font-semibold text-ink">The Gambia</span>}
                </span>
              ))}
              <span className={`absolute -bottom-2 h-4 w-4 -translate-x-1/2 rounded-full border-[3px] border-background ${reg ? "bg-here" : "bg-elsewhere"}`} style={{ left: `${(med(reg) / top) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="data mt-3 flex justify-between text-[0.8125rem] text-text-faint" aria-hidden="true"><span>0</span><span>1.1</span><span>2.2</span><span>3.3</span><span>4.4</span></div>
      <p className="mt-1 text-[0.9375rem] text-text-faint">Year-to-year variation (innovation standard deviation), one mark per country</p>
    </figure>
  );
}

const COUNTRY: Record<string, string> = { AR: "Argentina", BR: "Brazil", CH: "Switzerland", ES: "Spain", FR: "France", IR: "Iran", TR: "Türkiye", US: "United States", UZ: "Uzbekistan" };

/** Nine countries, each held out in turn: before and after the site was removed. */
export function CoughChart() {
  const rows = cough as [string, number, number, number, number, number][];
  const lo = 0.3;
  const hi = 0.8;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  return (
    <figure>
      <figcaption className="ui text-[1.125rem] font-semibold leading-snug text-ink">
        Knowing only the country beats listening to the cough, in all nine
      </figcaption>
      <div className="relative mt-10">
        <span className="absolute -top-1 bottom-0 border-l border-rule-strong" style={{ left: `${x(0.5)}%` }}>
          <span className="ui absolute bottom-full left-0 -translate-x-1/2 whitespace-nowrap pb-0.5 text-[0.8125rem] text-text-faint">chance</span>
        </span>
        <span className="absolute -top-1 bottom-0 border-l-[3px] border-ink" style={{ left: `${x(0.741)}%` }}>
          <span className="ui absolute bottom-full right-0 translate-x-1/4 whitespace-nowrap pb-0.5 text-[0.8125rem] font-semibold text-ink">country only, <span className="data">0.741</span></span>
        </span>
        <ul>
          {rows.map(([s, n, a, b]) => (
            <li key={s} className="relative h-8 border-b border-rule">
              <span className="sr-only">{COUNTRY[s]}, {n} recordings: {a} before, {b} after</span>
              <span aria-hidden="true" className="ui absolute left-0 top-1/2 -translate-y-1/2 text-[0.875rem] text-text-secondary">{s}</span>
              <span className="absolute top-1/2 h-[2px] -translate-y-1/2 bg-rule-strong" style={{ left: `${x(Math.min(a, b))}%`, width: `${Math.abs(b - a) * 200}%` }} />
              <span className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-elsewhere" style={{ left: `${x(a)}%` }} />
              <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-here" style={{ left: `${x(b)}%` }} />
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-[0.9375rem] text-text-faint">
        AUC on the held-out country, <span className="elsewhere">before</span> and <span className="here">after</span> removing the recording site. Average moves from 0.464 to 0.489, p = 0.359.
      </p>
    </figure>
  );
}
