import oot from "@/lib/viz/oot.json";
import { QuoteCheck } from "./QuoteCheck";
import { Shock } from "./Shock";
import { Code, Printed, Results } from "@/components/Source";

/** Printed by src/projection.py in the public repository. */
const CHECK = [
  "  year          ours           WPP   diff %",
  "  2030     3,149,576     3,160,605    -0.3%",
  "  2040     3,738,105     3,762,462    -0.6%",
  "  2050     4,300,578     4,328,827    -0.7%",
  "  2074     5,298,317     5,346,053    -0.9%"
];
const seen = new Map(oot.obs as [number, number][]);
const BACK = (oot.runs["2010"].rows as number[][]).filter(([y]) => y % 2 === 1).map(([y, mid, lo, hi]) => [y, mid.toFixed(1), seen.get(y)!.toFixed(1), `${lo.toFixed(1)} to ${hi.toFixed(1)}`]);

/** backend/benchmarks/results.json in the NOVA repository. */
const BENCH = [
  ["adult", "Quality", "0.821", "0.790"],
  ["news", "Quality", "0.785", "0.763"],
  ["insurance", "Quality", "0.877", "0.822"],
  ["adult", "Privacy distance", "1.61", "1.88"],
  ["news", "Privacy distance", "1.22", "1.74"],
  ["insurance", "Privacy distance", "1.49", "1.66"],
  ["adult", "Use for training", "0.592", "0.705"]
];

/** The working visual that belongs to a project, used on its room and its case study. */
export function Showpiece({ slug }: { slug: string }) {
  switch (slug) {
    case "gambia-population-projection":
      return (
        <>
          <p className="max-w-[60ch] text-[1.125rem] leading-[1.55] text-text-secondary">Out of a thousand simulated futures, ninety-five in every hundred end between 4.35 and 4.98 million in 2074. The gap to the UN comes from starting at the 2024 census, which counted 2.42 million.</p>
          <div className="mt-14 grid grid-cols-1 items-start gap-x-14 gap-y-14 lg:grid-cols-2">
            <Results
              title="Fitted to 2010, then asked about the next thirteen years"
              head={["Year", "Forecast", "UN estimate", "95% range"]}
              rows={BACK}
              note="Life expectancy at birth. The average miss is 0.65 years, and the estimate falls inside the range in all thirteen years. Fitted only to 1980, the same model misses by 4.43 years."
            />
            <Printed command="python src/projection.py" lines={CHECK} note="Given the UN's own inputs, my engine lands within 1% of the UN's answer." />
          </div>
        </>
      );
    case "election-night":
      return <Code name="election" mark={[]} note="How I settled the two 2021 records: try every set of switches where the sources differ, and keep the smallest one that matches the official total to the vote." />;
    case "gambia-legal-aid":
      return (
        <>
          <QuoteCheck />
        </>
      );
    case "nova":
      return (
        <>
        <div className="grid grid-cols-1 items-start gap-x-14 gap-y-14 lg:grid-cols-2">
          <Results
            title="My CTGAN against the standard library, SDV"
            head={["Dataset", "Measure", "Mine", "SDV"]}
            rows={BENCH}
            best={(r, i) => i > 1 && Number(r[i]) >= Number(r[5 - i])}
            note="Higher is better, and the better score is in gold. Quality is scored by SDV's own tool. SDV keeps more distance from the real records and gives more useful data for training. One seed, 3,000 rows, 100 epochs."
          />
          <Code name="nova" mark={[]} note="One piece of it: the penalty that keeps the critic stable, computed over groups of records instead of one at a time." />
        </div>
        </>
      );
    case "ayat":
      return (
        <>
          <Code name="ayat" mark={[]} note="The search. It compares the question with all 6,236 verses and stops at the first one that is not close enough. A question the text does not speak to comes back empty." />
        </>
      );
    case "life-insurance-risk":
      return <Shock />;
    default:
      return null;
  }
}
