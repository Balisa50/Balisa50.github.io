import type { Metadata } from "next";
import Link from "next/link";
import { WidthBars } from "@/components/Graphs";
import { Code, Results } from "@/components/Source";
import { PAPERS, type Paper } from "@/lib/papers";
import cough from "@/lib/viz/cough.json";
import sigma from "@/lib/viz/sigma.json";

export const metadata: Metadata = {
  alternates: { canonical: "/papers/" },
  title: "Research",
  description:
    "Two working papers by Abdoulie Balisa, on mortality forecasts and cough-audio screening, and the question they share. Not peer reviewed."
};

const COUNTRY: Record<string, string> = { AR: "Argentina", BR: "Brazil", CH: "Switzerland", ES: "Spain", FR: "France", IR: "Iran", TR: "Türkiye", US: "United States", UZ: "Uzbekistan" };
const group = (reg: boolean) => (sigma as [string, boolean, number][]).filter((r) => r[1] === reg).sort((a, b) => b[2] - a[2]);
const PAIRS = group(true).map(([n, , v], i) => {
  const [m, , w] = group(false)[i];
  return [n, v.toFixed(2), m === "Gambia" ? "The Gambia" : m, w.toFixed(2)];
});

const NEXT = [
  "Forecast uncertainty where the data is reconstructed or sparse",
  "Whether models and their intervals transfer across borders",
  "Bayesian demography and mortality modelling",
  "Validation that holds up out of time, not just out of sample",
  "Retrieval systems that can say they do not know"
];

const mortality = PAPERS.find((p) => p.slug.includes("mortality"))!, coughs = PAPERS.find((p) => p.slug.includes("cough"))!;

function Head({ p }: { p: Paper }) {
  return (
    <>
      <h2>{p.title}</h2>
      <p className="paper-line">Working paper, {p.year}, {p.pages} pages</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={p.pdf} target="_blank" rel="noreferrer noopener" className="pill solid">Read the PDF</a>
        {p.repo && <a href={p.repo} target="_blank" rel="noreferrer noopener" className="pill">See the code</a>}
        {p.articleUrl && <Link href={`${p.articleUrl}/`} className="pill">Plain-language article</Link>}
      </div>
    </>
  );
}

function Abstract({ p }: { p: Paper }) {
  return (
    <details className="mt-12 max-w-[72ch]">
      <summary className="link cursor-pointer list-none">Abstract</summary>
      <p className="mt-3 text-[1.0625rem] leading-[1.6] text-text-secondary">{p.summary}</p>
      <p className="mt-3 text-[1rem] text-text-faint">Methods: {p.methods.join(", ")}.</p>
    </details>
  );
}

/** Both papers, each told the way its own argument runs. */
export default function PapersPage() {
  return (
    <>
      <section data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 pb-20 pt-16 sm:px-[4vw] sm:pb-28 sm:pt-24">
          <h1 className="display max-w-[14ch] text-[clamp(2.58rem,7.4vw,6.82rem)]">
            Does a model still work in a country <span className="here">it was not built for?</span>
          </h1>
          <div className="mt-14 grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-12">
            <div className="prose-body space-y-5 text-text lg:col-span-7">
              <p>
                Countries with little data of their own often rely on models fitted somewhere else: life tables
                reconstructed from neighbours, screening tools validated in other clinics. The numbers those models report, including how uncertain they are, are not always checked where they are used.
              </p>
              <p>
                In both studies my first explanation did not hold up. I thought The Gambia&rsquo;s forecasts were so
                sure of themselves because its death records had been rebuilt and smoothed. Tested in thirty countries,
                that explained little of it. And removing a recording-site bias from cough audio did not reveal a
                disease signal underneath.
              </p>
              <p>
                Each study holds out data the model never saw, such as an entire country or a run of recent years. The code is published.
              </p>
              <p>
                The next step is to tell in advance when a model will transfer and when it will not, and to report uncertainty
                that remains reliable for countries with sparse or reconstructed data. I would like to
                study this through Bayesian hierarchical models that share information across countries, and through
                methods for distribution shift.
              </p>
            </div>
            <div className="lg:col-span-5">
              <h2 className="ui border-t border-rule-strong pt-3 text-[1.125rem] font-semibold text-ink">What I want to work on next</h2>
              <ul className="mt-3">
                {NEXT.map((n) => (
                  <li key={n} className="border-b border-rule py-2.5 text-[1.0625rem] leading-snug text-text-secondary">{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 sm:px-[4vw]">
          <p className="ui border-b border-rule py-6 text-[1.0625rem] font-medium text-text">
            Two working papers. Neither is peer reviewed, and neither has been submitted yet.
          </p>
          <article id={mortality.slug} className="paper">
            <Head p={mortality} />
            <p className="paper-say">Ask my models how long Gambians will live in 2074 and they give a range two to five years wide. The UN gives twenty. Where did all that doubt go?</p>
            <ol className="tried">
              <li><b>Do the UN&rsquo;s own revisions disagree?</b>They do, a little. Carrying that through widens my range by 6% at most.</li>
              <li><b>Is the trend itself unstable?</b>No. Measured over different stretches of years, it moves no more than its own error.</li>
              <li><b>Is a long-run ceiling missing?</b>That is some of it, about 14%.</li>
              <li><b>Is the history too smooth?</b>Only a little. I was fairly sure this was the answer, since the past is rebuilt by a model where deaths are not all registered, and the bad years are smoothed away. The test below did not bear it out.</li>
            </ol>
            <div className="paper-cols">
              <div className="paper-text">
                <h3>Thirty countries, side by side</h3>
                <p>A forecast learns how uncertain to be from how much its history jumps from year to year. I measured that jump for thirty countries. Where deaths are registered the median is 2.95. Where the series is rebuilt it is 1.02, and The Gambia sits exactly there.</p>
                <h3>Then the direct test</h3>
                <p>If smoothing were the reason, the forecast ranges themselves should be much narrower where the past is rebuilt. They are only a little narrower, and that could be chance. Most of the difference, 79%, comes from the other side: the UN gives wider ranges to those countries.</p>
                <p>The UN&rsquo;s range was the wider one in all thirty, even where every death is registered.</p>
                <p>I also ran two tests on years the model had not seen. For The Gambia alone, fitted up to 2010, its 95% range held in all 13 years that followed. The harder one used all thirty countries, fitted only up to 1990. Over the next 29 years The Gambia was inside its range every time, but the average was 73% of years where deaths are registered and 51% where they are rebuilt. The Gambia passing both does not make the method safe.</p>
                <p>Which range is right for The Gambia is still open. The two groups also differ in income and age, so this cannot be put down to registration alone.</p>
                <Results
                  title="Range widths in years, typical country"
                  head={["", "Registered", "Rebuilt", "The Gambia"]}
                  rows={[["United Nations", "5.56", "9.22", "9.39"], ["My model", "2.81", "2.43", "2.37"], ["UN divided by mine", "1.92", "3.85", "3.96"]]}
                  best={(r, i) => i > 0 && r[0] === "UN divided by mine"}
                  note="Medians of 15 countries in each group, averaged over forecasts of 1, 10, 25 and 50 years."
                />
              </div>
              <Results
                title="Yearly movement in death rates, 30 countries"
                head={["Deaths registered", "\u03c3", "Series rebuilt", "\u03c3"]}
                rows={PAIRS}
                best={(r, i) => i > 1 && (r[2] === "The Gambia")}
                note="Innovation standard deviation of a Lee-Carter fit, 1950 to 2019. Uganda and Sierra Leone lived through large mortality shocks that survive the rebuilding."
              />
            </div>
            <div className="mt-16"><WidthBars /></div>
            <Abstract p={mortality} />
          </article>

          <article id={coughs.slug} className="paper">
            <Head p={coughs} />
            <div className="paper-cols">
              <Results
                title="AUC in each country, held out one at a time"
                head={["Held out", "People", "Original", "Site removed"]}
                rows={(cough as [string, number, number, number][]).map(([s, n, a, b]) => [COUNTRY[s], n, a.toFixed(3), b.toFixed(3)]).concat([["Mean", "", "0.464", "0.489"]])}
                best={(r, i) => i > 1 && Number(r[i]) > 0.5}
                note="Gold is better than guessing, which is 0.5. Knowing the country alone gives 0.741."
              />
              <div className="paper-text">
                <p>Programs that listen for illness in a cough do well where they were trained and badly in a new clinic. One explanation is that they learn the recording device instead of the illness. If so, taking the device away should leave the illness behind.</p>
                <p>So I trained a network while punishing it for knowing where each cough was recorded. Then a second model tried to recover the place from what the network had learned, to check that it was really gone. In eight of nine countries it was.</p>
                <p><strong>The illness did not appear.</strong> The score went from 0.464 to 0.489, which could easily be chance (p = 0.359). Guessing from the country alone, without listening to any cough, scores 0.741.</p>
                <p>These are COVID-19 coughs from the COUGHVID collection. People reported their own illness, and an expert had checked only 4% of the recordings. Country stands in for device. So the result is about this collection, and it says nothing about tuberculosis.</p>
              </div>
            </div>
            <div className="mt-16"><Code name="cough" mark={[[42, 44]]} note="The layer that makes the network forget. Going forward it changes nothing. Going back, it flips the sign, so the network is punished for knowing where a cough was recorded." /></div>
            <Abstract p={coughs} />
          </article>
        </div>
      </div>
    </>
  );
}
