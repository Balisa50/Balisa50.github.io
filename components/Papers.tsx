"use client";

import { ArrowUpRight, FileText, Github, Lock, BookOpen } from "lucide-react";
import { PAPERS } from "@/lib/papers";
import { SectionReveal } from "./SectionReveal";

/**
 * Working papers.
 *
 * Deliberately not styled as cards. The projects grid already uses cards, and
 * repeating them here would say these are more of the same. A paper is a
 * document, so the row reads as one: finding first, then the summary, then
 * where to get it.
 *
 * The heading says "Working Papers" and the note under it says unrefereed. Both
 * are load-bearing. Two of the three report results that did not support their
 * own hypotheses, which is worth showing rather than hiding, but only if the
 * status of the work is stated plainly in the same breath.
 */
export function Papers() {
  if (PAPERS.length === 0) return null;

  return (
    <section
      id="papers"
      className="relative mx-auto w-full max-w-shell scroll-mt-20 px-6 py-20 sm:px-10 md:py-28"
      aria-labelledby="papers-heading"
    >
      <div className="mb-16 flex flex-col items-start gap-3 md:mb-20">
        <span className="label inline-flex items-center gap-2">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Research statement
        </span>
        <h1
          id="papers-heading"
          className="display mt-3 max-w-3xl text-[clamp(2.25rem,5vw,3.75rem)]"
        >
          Do models built elsewhere hold in West Africa?
        </h1>

        <div className="mt-8 grid w-full grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-2">
          <div className="measure space-y-4 text-[1.0625rem] leading-[1.75] text-text">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
              The question
            </h2>
            <p>
              Countries with little data of their own often rely on models
              fitted somewhere else: life tables reconstructed from neighbours,
              poverty maps trained on other countries&apos; surveys, screening
              tools validated in other clinics. The numbers those models report,
              including how uncertain they are, are rarely checked in the place
              they are used. My research checks them.
            </p>
            <h2 className="pt-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
              What I have found so far
            </h2>
            <p>
              In three studies the answer has been &ldquo;not as well as
              reported&rdquo;. Mortality forecasts for countries with incomplete
              death registration give intervals three to five years wide where the UN
              gives twenty, because reconstruction smooths away the variation
              the model learns its uncertainty from. Prediction intervals for
              satellite poverty estimates hold on average across West Africa
              but not for any single country. And removing a recording-site
              bias from cough audio did not reveal a disease signal underneath.
            </p>
          </div>
          <div className="measure space-y-4 text-[1.0625rem] leading-[1.75] text-text">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
              How the studies are run
            </h2>
            <p>
              Each study holds out data the model never saw, usually an entire
              country. Where possible the hypotheses and pass thresholds are
              written down before the analysis, and the code is published.
              Results that go against the hypothesis are reported in full.
            </p>
            <h2 className="pt-4 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
              Where I want to take it
            </h2>
            <p>
              The next step is to tell in advance when a model will transfer and
              when it will not, and to report uncertainty that remains reliable for
              countries with sparse or reconstructed data. I would like to study
              this through Bayesian hierarchical models that share information
              across countries, and through methods for distribution shift.
            </p>
          </div>
        </div>

        <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.11em] text-text-secondary">
          Three working papers · unrefereed · not yet submitted
        </p>
      </div>

      <SectionReveal>
      <ol className="flex flex-col">
        {PAPERS.map((paper, i) => (
          <li
            key={paper.slug}
            className="border-t border-rule py-8 first:border-t-0 first:pt-0 md:py-10"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-baseline gap-4">
                <span
                  className="font-mono text-xs tabular-nums text-text-secondary"
                  aria-hidden="true"
                >
                  {String(PAPERS.length - i).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs text-text-secondary">
                  {paper.year} &middot; {paper.pages} pages
                </span>
              </div>

              <h3 className="max-w-4xl text-balance text-lg font-medium leading-snug text-ink md:text-xl">
                {paper.title}
              </h3>

              <p className="max-w-3xl border-l-2 border-cyan/40 pl-4 text-[15px] leading-relaxed text-ink">
                {paper.finding}
              </p>

              <p className="max-w-3xl text-sm leading-relaxed text-text-secondary">
                {paper.summary}
              </p>

              {paper.badges && paper.badges.length > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Paper attributes">
                  {paper.badges.map((b) => (
                    <li
                      key={b}
                      className="border border-cyan/30 bg-cyan/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan"
                    >
                      {b}
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                {paper.pdf && (
                  <a
                    href={paper.pdf}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-1.5 text-sm text-ink transition hover:text-cyan"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Read the PDF
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {paper.repo && !paper.repoPrivate && (
                  <a
                    href={paper.repo}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group inline-flex items-center gap-1.5 text-sm text-text-secondary transition hover:text-cyan"
                  >
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    Code
                    <ArrowUpRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                )}
                {paper.repoPrivate && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-text-secondary opacity-70">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Code private
                  </span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
      </SectionReveal>
    </section>
  );
}
