import type { Metadata } from "next";
import Link from "next/link";
import { CoughChart, SigmaChart } from "@/components/viz/PaperCharts";
import { PAPERS } from "@/lib/papers";
import { RECORD } from "@/lib/papers-record";

export const metadata: Metadata = {
  title: "Research",
  description:
    "Two working papers by Abdoulie Balisa, on mortality forecasts and cough-audio screening, and the question they share. Not peer reviewed."
};

const NEXT = [
  "Telling in advance when a model will transfer, and when it will not",
  "Honest forecast intervals where the data is sparse or reconstructed",
  "Bayesian demography, mortality and survival modelling",
  "Validation out of time, not only out of sample",
  "AI systems that can say they do not know"
];

/** A publication record: status first, then each paper in the order a reviewer reads. */
export default function PapersPage() {
  return (
    <>
      <section data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 pb-20 pt-16 sm:px-10 sm:pb-28 sm:pt-24">
          <h1 className="display max-w-[14ch] text-[clamp(3.905rem,11.928vw,11.36rem)]">
            Do models built <span className="elsewhere">elsewhere</span> hold <span className="here">here?</span>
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
                In both studies so far the answer has been &ldquo;not as well as reported&rdquo;. Each one holds out data
                the model never saw, such as a whole country or a run of recent years, and reports the result even when
                it goes against the hypothesis.
              </p>
            </div>
            <div className="lg:col-span-5">
              <h2 className="ui border-t-2 border-ink pt-3 text-[1.125rem] font-semibold text-ink">What I want to work on</h2>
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
        <div className="mx-auto w-full max-w-shell px-5 sm:px-10">
          <p className="ui border-b border-rule py-6 text-[1.0625rem] font-medium text-text">
            Two working papers. Neither is peer reviewed, and neither has been submitted yet.
          </p>
          {PAPERS.map((p) => {
            const r = RECORD[p.slug];
            return (
              <article key={p.slug} id={p.slug} className="scroll-mt-20 border-b border-rule-strong py-16 last:border-0 sm:py-24">
                <h2 className="max-w-[30ch] text-[clamp(1.875rem,4vw,3.5rem)] leading-[1.1] text-ink">{p.title}</h2>
                <p className="ui mt-5 text-[1rem] text-text-secondary">
                  Abdoulie Balisa, <span className="data">{p.year}</span>. Working paper, <span className="data">{p.pages}</span> pages.
                </p>
                <div className="mt-2 flex flex-wrap gap-x-7">
                  <a href={p.pdf} target="_blank" rel="noreferrer noopener" className="link">Read the PDF</a>
                  {p.repo && !p.repoPrivate && <a href={p.repo} target="_blank" rel="noreferrer noopener" className="link">Code</a>}
                  {p.articleUrl && <Link href={`${p.articleUrl}/`} className="link">Plain-language article</Link>}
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
                  <div className="lg:col-span-6">{p.slug.includes("cough") ? <CoughChart /> : <SigmaChart />}</div>
                </div>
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
