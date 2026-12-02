import Link from "next/link";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import { PAPERS } from "@/lib/papers";

/**
 * The research, on the homepage.
 *
 * Before this the papers were one click away behind a nav label, which is the
 * wrong place for the thing an admissions committee or a research supervisor
 * is looking for first. Each paper is reduced to its title and its finding;
 * the summaries stay on /papers.
 *
 * The status line is not optional. These are unrefereed manuscripts, and the
 * section says so before a reader reaches the first title.
 */
const INTERESTS = [
  "Forecast uncertainty where the data is reconstructed or sparse",
  "Whether models and their intervals transfer across borders",
  "Bayesian demography and mortality modelling",
  "Validation that holds up out of time, not just out of sample",
  "Retrieval systems that can say they do not know"
];

export function ResearchPreview() {
  return (
    <section
      aria-labelledby="research-heading"
      className="mx-auto w-full max-w-shell border-t border-border px-6 py-20 sm:px-10"
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="label">Research</p>
          <h2
            id="research-heading"
            className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]"
          >
            One question, three datasets
          </h2>
          <p className="mt-5 text-[15px] leading-relaxed text-text-secondary">
            Does a model, or the uncertainty it reports, survive being moved to
            a country it was not fitted on? Three working papers test that on
            mortality, satellite poverty estimates and cough audio. Two of the
            three did not find what they set out to find, and say so.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.11em] text-text-secondary">
            Working papers · unrefereed · not yet submitted
          </p>

          <h3 className="mt-10 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
            What I want to work on next
          </h3>
          <ul className="mt-4 space-y-2.5">
            {INTERESTS.map((i) => (
              <li
                key={i}
                className="flex gap-3 text-[15px] leading-snug text-text-secondary"
              >
                <span aria-hidden="true" className="mt-[0.55em] h-px w-3 shrink-0 bg-rule-strong" />
                {i}
              </li>
            ))}
          </ul>
        </div>

        <ol className="lg:col-span-7">
          {PAPERS.map((paper) => (
            <li key={paper.slug} className="border-t border-rule py-7 first:border-t-0 first:pt-0 lg:first:pt-1">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                <span>{paper.year}</span>
                <span aria-hidden="true">·</span>
                <span>{paper.pages} pp.</span>
                {paper.badges?.map((b) => (
                  <span key={b} className="text-accent">
                    · {b}
                  </span>
                ))}
              </div>
              <h3 className="mt-3 text-[18px] font-medium leading-snug text-ink">
                {paper.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
                {paper.finding}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
                <a
                  href={paper.pdf}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1.5 text-text transition-colors hover:text-accent"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  PDF
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                {paper.repo && !paper.repoPrivate && (
                  <a
                    href={paper.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-accent"
                  >
                    Code
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                {paper.articleUrl && (
                  <Link
                    href={paper.articleUrl}
                    className="inline-flex items-center gap-1.5 text-text-secondary transition-colors hover:text-accent"
                  >
                    Long-form article
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-12">
        <Link
          href="/papers"
          className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink link-underline"
        >
          Full abstracts and methods
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
