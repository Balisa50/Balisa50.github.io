import Link from "next/link";
import { Printed, Results } from "@/components/Source";
import { Ages, WhatIf } from "@/components/viz/Ages";
import { SystemMap } from "@/components/viz/SystemMap";
import { SYSTEMS } from "@/lib/systems";
import oot from "@/lib/viz/oot.json";
import { code, Frame, Out } from "./Frame";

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

export function Population() {
  const slug = "gambia-population-projection";
  return (
    <Frame slug={slug} name="population" onward={<>Why my range for life expectancy is so much narrower than the UN&rsquo;s became <Link href="/papers/#reconstructed-mortality-uncertainty">one of my two papers</Link>.</>}>
      <p className="cs-lead">
        How many classrooms, clinics and pensions will The Gambia need? Those plans rest on a population projection, and the
        UN&rsquo;s was finished before the 2024 census came out. I built another from the census itself.
      </p>
      <p className="cs-go"><Link href="/research/gambia-2074/" className="pill solid">Read the article</Link><Out href={code(slug)}>See the code</Out></p>

      <section><Ages /></section>

      <section id="three-numbers">
        <h2>4.66 million, or 5.35?</h2>
        <p>The first is my projection for 2074. The second is the UN&rsquo;s. They start from different counts.</p>
        <div className="cs-wide">
          <Results
            title="The Gambia in 2074, millions of people"
            head={["", "2074", "Starts from", "What it is"]}
            rows={[
              ["From the census", "4.66", "The 2024 census, 2.42 million", "My projection. In 95 of every 100 simulated futures it lands between 4.35 and 4.98."],
              ["From the UN's estimate", "5.35", "2.79 million in 2024", "The UN's published medium projection."]
            ]}
            best={(r, i) => i === 1 && r[0] === "From the census"}
          />
        </div>
        <p>
          Fewer people at the start means fewer mothers, and fewer children every year after that. That is most of the gap
          between 4.66 and 5.35. I noticed it halfway through: the UN&rsquo;s figure for 2023, 2.73 million, is about 13% above what the
          census counted a year later. So I started again from the count.
        </p>
        <div className="cs-wide"><WhatIf /></div>
      </section>

      <section>
          <h2>Can the engine be trusted?</h2>
          <p>
            Before using my own inputs I gave it the UN&rsquo;s, to see if it would reach the UN&rsquo;s answer. It came within 1%
            every year. This run is only a check on the arithmetic, so its 5.30 million is not a forecast of mine.
          </p>
        <div className="cs-wide max-w-[44rem]"><Printed command="python src/projection.py" lines={CHECK} note="“Ours” is my engine running on the UN's inputs. WPP is the UN's own figure." /></div>
      </section>

      <section>
        <h2>Hiding thirteen years from it</h2>
        <p>
          There are not enough registered deaths in The Gambia to build a national series, so I use the UN&rsquo;s
          reconstruction of the death rates. Before trusting a forecast to 2074, I fitted the model to 2010 only and asked
          it for the years I already had.
        </p>
        <Results
          title="Life expectancy at birth, fitted to 2010"
          head={["Year", "Forecast", "UN estimate", "95% range"]}
          rows={BACK}
          note="It misses by 0.65 years on average, and the estimate is inside the range in all thirteen years. Fitted only to 1980, the same model misses by 4.43 years."
        />
      </section>

      <section>
        <h2>The model that would not settle</h2>
        <p>
          I compared three versions of one idea. Lee and Carter (1992) split mortality into an age pattern and one trend.
          The Bayesian version counts deaths, after Brouhns, Denuit and Vermunt (2002), and carries the doubt in every
          parameter into the forecast. The third, from Li and Lee (2005), forecasts The Gambia together with seven
          neighbours so that it cannot drift away from them.
        </p>
        <p>
          It was my first time fitting this in a fully Bayesian way, and the chains refused to mix. The age pattern and the
          trend were trading off against each other. Fixing the age pattern at the average of the observed rates, which is
          how Lee and Carter define it, took r-hat from about 1.02 to 1.010. In 2074 the three models agree on life
          expectancy to within about 0.8 years.
        </p>
        <div className="cs-wide"><SystemMap system={SYSTEMS[slug]} /></div>
        <p>
          Some of it was less scholarly. The UN&rsquo;s data service wanted a key I did not have, until I found that its own
          team publishes the same series on GitHub, which I could pin to one version. Then my laptop ran down to 50 MB of
          disk, so the big files are read as a stream and only The Gambia&rsquo;s rows are kept.
        </p>
      </section>

      <section>
        <h2>What the range leaves out</h2>
        <p>
          A census can miss people too. Migration follows one central path. And the death rates are themselves a
          reconstruction, so the true range is probably wider than the one I give. The Farafenni and Basse surveillance
          sites have recorded real deaths for decades. Checking against their life tables is the next thing to do.
        </p>
      </section>
    </Frame>
  );
}
