import { CENSUS, CENTRAL, project, type Ages as People, type Choices } from "@/lib/projection";
import { Results } from "@/components/Source";

let in2074: People = CENSUS;
const end = project(CENTRAL, undefined, 0, (a) => { in2074 = a; }).at(-1)!;

const sum = (v: number[], from: number, to: number) => v.slice(from, to).reduce((a, b) => a + b, 0);
const both = (p: People, from = 0, to = 101) => sum(p.f, from, to) + sum(p.m, from, to);
const m2 = (v: number) => (v / 1e6).toFixed(2);
/** Out of every 100 people. */
const share = (p: People, from: number, to = 101) => Math.round((100 * both(p, from, to)) / both(p));

/** Five years to a row, everyone from 85 up in the last one. The oldest are on top. */
const ROWS = Array.from({ length: 18 }, (_, i) => (17 - i) * 5);
const upTo = (a: number) => (a === 85 ? 101 : a + 5);
const widest = Math.max(...[CENSUS, in2074].flatMap((p) => ROWS.flatMap((a) => [sum(p.f, a, upTo(a)), sum(p.m, a, upTo(a))])));

function Year({ year, people, from, children }: { year: number; people: People; from: number; children: React.ReactNode }) {
  const bar = (v: number[], a: number) => <i style={{ width: `${(100 * sum(v, a, upTo(a))) / widest}%` }} />;
  return (
    <figure>
      <h3>{year}<span>{m2(both(people))} million people</span></h3>
      <div aria-hidden="true">
        <p className="ages-row ages-head"><span>Men</span><span>Age</span><span>Women</span></p>
        {ROWS.map((a) => (
          <div key={a} className={`ages-row ${a >= from && a < from + 10 ? "on" : ""}`}>{bar(people.m, a)}<span>{a === 85 ? "85+" : `${a}\u2013${a + 4}`}</span>{bar(people.f, a)}</div>
        ))}
      </div>
      <p>{children}</p>
    </figure>
  );
}

/** Everyone in the country by age, at the census and at the end of the projection. */
export function Ages() {
  return (
    <section id="ages" className="ages scroll-mt-32">
      <h2>Today&rsquo;s children, fifty years on</h2>
      <p>Everyone in The Gambia, by age. The <mark>children under ten</mark> in 2024 are the people in their fifties in 2074.</p>
      <div className="ages-pair">
        <Year year={2024} people={CENSUS} from={0}><strong>{share(CENSUS, 0, 15)} in every 100 people</strong> are under 15, and {share(CENSUS, 65)} are 65 or older.</Year>
        <Year year={2074} people={in2074} from={50}><strong>{share(in2074, 0, 15)} in every 100 people</strong> are under 15, and {share(in2074, 65)} are 65 or older.</Year>
      </div>
      <p className="ages-note">2024 is the census count. 2074 is my central projection. Both use the same scale.</p>
    </section>
  );
}

const CASES: [string, Partial<Choices>][] = [
  ["My projection", {}],
  ["Start from the UN\u2019s 2.79 million", { start: "un" }],
  ["Women have 2.5 children in 2074", { births: 2.5 }],
  ["Death rates stop falling", { health: 0 }],
  ["As many people arrive as leave", { moving: 0 }]
];

/** The same engine with one assumption changed at a time. */
export function WhatIf() {
  const rows = CASES.map(([name, c]) => {
    const t = project({ ...CENTRAL, ...c }).at(-1)!.total, d = (t - end.total) / 1e6;
    return [name, m2(t), Math.abs(d) < 0.005 ? "" : `${d > 0 ? "+" : "\u2212"}${Math.abs(d).toFixed(2)}`];
  });
  return <Results title="One assumption changed at a time" head={["What changes", "People in 2074, millions", "Difference"]} rows={rows} note={`My projection has women having ${CENTRAL.births.toFixed(1)} children on average in 2074. Starting from a different count moves the answer more than any of the other changes here.`} />;
}
