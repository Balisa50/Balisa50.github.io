import type { Metadata } from "next";
import Link from "next/link";
import { WidthBars } from "@/components/Graphs";
import { Code, Results } from "@/components/Source";
import { PAPERS } from "@/lib/papers";
import { RECORD } from "@/lib/papers-record";
import cough from "@/lib/viz/cough.json";
import sigma from "@/lib/viz/sigma.json";

export const metadata: Metadata = {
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

/** A publication record: status first, then each paper in the order a reviewer reads. */
export default function PapersPage() {
  return (
    <>
      <section data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 pb-20 pt-16 sm:px-[4vw] sm:pb-28 sm:pt-24">
          <h1 className="display max-w-[14ch] text-[clamp(2.58rem,7.4vw,6.82rem)]">
            Do models built elsewhere hold in <span className="here">West Africa?</span>
          </h1>
          <div className="mt-14 grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-12">
            <div className="prose-body space-y-5 text-text lg:col-span-7">
              <p>
                Countries with little data of their own often rely on models fitted somewhere else: life tables
                reconstructed from neighbours, screening tools validated in other clinics. The numbers those models
                report, including how uncertain they are, are rarely checked in the place they are used. My research
                checks them.
              </p>
              <p>
                In both studies the answer has been &ldquo;not as well as reported&rdquo;. Mortality
                forecasts for countries with incomplete death registration give intervals three to five years wide where
                the UN gives twenty, because reconstruction smooths away the variation the model learns its uncertainty
                from. And removing a recording-site bias from cough audio did not reveal a disease signal underneath.
              </p>
              <p>
                Each study holds out data the model never saw, such as an entire country or a run of recent years. The
                code is published. Results that go against the hypothesis are reported in full.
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
          {PAPERS.map((p) => {
            const r = RECORD[p.slug];
            return (
              <article key={p.slug} id={p.slug} className="scroll-mt-20 border-b border-rule-strong py-16 last:border-0 sm:py-24">
                <h2 className="max-w-[30ch] display text-[clamp(1.75rem,3.4vw,3.25rem)] !leading-[1.08]">{p.title}</h2>
                <p className="ui mt-5 text-[1rem] text-text-secondary">
                  <span className="data">{p.year}</span>, <span className="data">{p.pages}</span> pages
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={p.pdf} target="_blank" rel="noreferrer noopener" className="pill solid">Read the PDF</a>
                  {p.repo && !p.repoPrivate && <a href={p.repo} target="_blank" rel="noreferrer noopener" className="pill">See the code</a>}
                  {p.articleUrl && <Link href={`${p.articleUrl}/`} className="pill">Plain-language article</Link>}
                </div>
                <div className="mt-12 grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-12">
                  <dl className="space-y-8 lg:col-span-6">
                    {([["Question", r.question], ["Method", r.method], ["Finding", p.finding], ["Limits", r.limits]] as const).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-[6.5rem_1fr]">
                        <dt className="ui pt-0.5 text-[1rem] font-semibold text-ink">{k}</dt>
                        <dd className={`leading-[1.52] ${k === "Finding" ? "text-[1.1875rem] text-ink" : "text-[1.0625rem] text-text-secondary"}`}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="lg:col-span-6">{p.slug.includes("cough") ? (
                    <Results
                      title="AUC in each country, held out one at a time"
                      head={["Held out", "People", "Original", "Site removed"]}
                      rows={(cough as [string, number, number, number][]).map(([s, n, a, b]) => [COUNTRY[s], n, a.toFixed(3), b.toFixed(3)]).concat([["Mean", "", "0.464", "0.489"]])}
                      best={(r, i) => i > 1 && Number(r[i]) > 0.5}
                      note="Gold is better than guessing, which is 0.5. Knowing the country alone gives 0.741."
                    />
                  ) : (
                    <Results
                      title="Yearly movement in death rates, 30 countries"
                      head={["Deaths registered", "\u03c3", "Series rebuilt", "\u03c3"]}
                      rows={PAIRS}
                      best={(r, i) => i > 1 && (r[2] === "The Gambia")}
                      note="Innovation standard deviation of a Lee-Carter fit, 1950 to 2019. Medians 2.95 and 1.02. Uganda and Sierra Leone lived through large mortality shocks that survive the rebuilding."
                    />
                  )}</div>
                </div>
                <div className="mt-14">{p.slug.includes("cough") ? <Code name="cough" mark={[[42, 44]]} note="The layer that makes the network forget. Going forward it changes nothing. Going back, it flips the sign, so the network is punished for knowing where a cough was recorded." /> : <WidthBars />}</div>
                <details className="group mt-12 max-w-[72ch]">
                  <summary className="link cursor-pointer list-none">Full abstract</summary>
                  <p className="mt-3 text-[1.0625rem] leading-[1.6] text-text-secondary">{p.summary}</p>
                  <p className="mt-3 text-[1rem] text-text-faint">Methods: {p.methods.join(", ")}.</p>
                </details>
              </article>
            );
          })}
        </div>
      </div>
    </>
  );
}
