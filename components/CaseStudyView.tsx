/**
 * Shared renderer for a generated case study.
 *
 * `standalone` decides the chrome at build time (no client detection needed):
 * - false → full page with "Back to work", live/repo/article buttons, and the
 *   bottom "All projects" nav. Used by /projects/[slug].
 * - true  → a clean, shareable artifact: title + content + a minimal credit
 *   footer, nothing that links back into the portfolio. Used by
 *   /case-studies/[slug].
 */

import Link from "next/link";
import { ArrowLeft, ArrowRight, Github, ExternalLink, Linkedin, BookOpen, Lock } from "lucide-react";
import type { Project } from "@/lib/projects";
import { PROFILE } from "@/lib/projects";
import type { CaseStudy, Decision, Why } from "@/lib/case-studies";
import { architectureFor, type Drawing } from "@/lib/architecture";
import { Drawn } from "@/components/BalisaDrawings";
import { Mermaid } from "@/components/Mermaid";


export function CaseStudyView({
  project,
  study,
  standalone,
}: {
  project: Project;
  study: CaseStudy;
  standalone: boolean;
}) {
  // A diagram exists for most projects, not all. The section and its contents
  // entry are both gated on it rather than rendering an empty heading.
  const arch = architectureFor(project.slug);

  // Contents rail: only list sections that actually render.
  const toc: Array<[string, string]> = [
    ["problem", "The problem"],
    ...(study.why ? ([["why", "Why it matters"]] as Array<[string, string]>) : []),
    ["outcome", "What it does today"],
    ...(arch ? ([["architecture", "Architecture"]] as Array<[string, string]>) : []),
    ["constraints", "Constraints"],
    ["decisions", "Decisions"],
    ...(study.pivots.length ? ([["pivots", "What broke"]] as Array<[string, string]>) : []),
    ...(study.weaknesses.length ? ([["weaknesses", "What I didn't know"]] as Array<[string, string]>) : []),
    ["next", "What's next"],
    ["takeaway", "What I learned"],
  ];

  const no = (id: string) => String(toc.findIndex(([x]) => x === id) + 1).padStart(2, "0");

  return (
    <main className="relative min-h-screen bg-background text-text-primary">
      {!standalone && (
        <Link
          href="/#projects"
          className="absolute left-6 top-5 z-30 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary transition hover:text-ink"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to work
        </Link>
      )}

      <div className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 pb-24 pt-24 md:pt-28">
        {/* Header, full width */}
        <header className="border-b border-rule pb-10">
          <p className="font-mono text-xs uppercase tracking-[0.32em] text-cyan/85">
            Case study
          </p>
          <h1 className="mt-4 max-w-[20ch] text-balance text-[clamp(2.25rem,6vw,4.25rem)] font-semibold leading-[1.04] tracking-tight">
            {project.title}
          </h1>
          <p className="mt-4 max-w-[60ch] text-pretty text-lg italic text-text-secondary">
            {project.tagline}
          </p>

          <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5">
            {project.tech.map((t) => (
              <li key={t} className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                {t}
              </li>
            ))}
          </ul>

          {!standalone && (
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-cyan transition hover:text-ink">
                  <ExternalLink className="h-3.5 w-3.5" /> Open the live app
                </a>
              )}
              {project.github && !project.codePrivate && (
                <a href={project.github} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-text-secondary transition hover:text-ink">
                  <Github className="h-3.5 w-3.5" /> Source on GitHub
                </a>
              )}
              {project.codePrivate && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-text-secondary opacity-70">
                  <Lock className="h-3.5 w-3.5" /> Source private
                </span>
              )}
              {project.articleUrl && (
                <a href={project.articleUrl} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-text-secondary transition hover:text-ink">
                  <ExternalLink className="h-3.5 w-3.5" /> Read the article
                </a>
              )}
            </div>
          )}
        </header>

        {/* Body: sticky contents rail + main column */}
        <div className="mt-4 lg:grid lg:grid-cols-[190px_minmax(0,78ch)] lg:justify-center lg:gap-16">
          <nav aria-label="Contents" className="hidden lg:block">
            <div className="sticky top-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-text-secondary">Contents</p>
              <ol className="mt-4 space-y-2.5">
                {toc.map(([id, label], i) => (
                  <li key={id}>
                    <a href={`#${id}`} className="block text-[13px] leading-snug text-text-secondary transition hover:text-cyan">
                      <span className="font-mono text-text-faint">{String(i + 1).padStart(2, "0")}</span> {label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="min-w-0">
            <Section id="problem" label={no("problem")} title="The problem">
              <p className="max-w-[78ch] text-pretty text-[17px] leading-relaxed text-text-secondary md:text-[18.5px]">
                {study.problem}
              </p>
            </Section>

            {study.why && (
              <Section id="why" label={no("why")} title="Why it matters, and what it does better">
                <p className="max-w-[78ch] text-pretty text-[17px] leading-relaxed text-text-secondary md:text-[18.5px]">
                  {study.why.need}
                </p>
                <Comparison {...study.why.compare} />
                <p className="mt-4 max-w-[78ch] text-[14px] leading-relaxed text-text-secondary">{study.why.note}</p>
              </Section>
            )}

            <Section id="outcome" label={no("outcome")} title="What it does today">
              <ul className="max-w-[78ch] space-y-2">
                {study.outcome.map((o, i) => (
                  <li key={i} className="flex gap-3 text-base leading-relaxed text-text-secondary">
                    <span className="mt-2 inline-block h-1 w-3 shrink-0 rounded-full bg-cyan/80" />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </Section>

            {arch && (
              <Section id="architecture" label={no("architecture")} title="How it fits together">
                <Picture drawing={arch} />
                {arch.more?.map((d) => (
                  <div key={d.title} className="mt-12">
                    <h3 className="text-lg font-semibold leading-snug text-ink md:text-xl">{d.title}</h3>
                    <Picture drawing={d} />
                  </div>
                ))}
                {arch.log && (
                  <div className="mt-12">
                    <h3 className="text-lg font-semibold leading-snug text-ink md:text-xl">{arch.log.title}</h3>
                    <figure className="my-6">
                      <pre
                        tabIndex={0}
                        className="overflow-x-auto border-y border-rule bg-white px-4 py-5 font-mono text-[12.5px] leading-relaxed text-text-primary"
                      >
                        {arch.log.lines.join("\n")}
                      </pre>
                      <figcaption className="mt-3 text-[13px] leading-relaxed text-text-secondary">{arch.log.caption}</figcaption>
                    </figure>
                  </div>
                )}
              </Section>
            )}

            <Section id="constraints" label={no("constraints")} title="What I couldn't do">
              <ul className="max-w-[78ch] space-y-2">
                {study.constraints.map((c, i) => (
                  <li key={i} className="flex gap-3 text-base leading-relaxed text-text-secondary">
                    <span className="mt-2 inline-block h-1 w-3 shrink-0 rounded-full bg-cyan/60" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="decisions" label={no("decisions")} title="The decisions that shaped it">
              <Decisions items={study.decisions.slice(0, SHOWN)} from={0} />
              {study.decisions.length > SHOWN && (
                <details className="mt-7 max-w-[78ch]">
                  <summary className="cursor-pointer text-base font-semibold text-ink">
                    {study.decisions.length - SHOWN} more {study.decisions.length - SHOWN === 1 ? "decision" : "decisions"}
                  </summary>
                  <div className="mt-7">
                    <Decisions items={study.decisions.slice(SHOWN)} from={SHOWN} />
                  </div>
                </details>
              )}
            </Section>

            {study.pivots.length > 0 && (
              <Section id="pivots" label={no("pivots")} title="What broke and how I changed course">
                <ul className="max-w-[78ch] space-y-4">
                  {study.pivots.map((p, i) => (
                    <li key={i} className="border-l-2 border-pink/40 py-1 pl-5 text-[15px] leading-relaxed text-text-secondary">
                      {p}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            {study.weaknesses.length > 0 && (
              <Section id="weaknesses" label={no("weaknesses")} title="What I didn't know, and how I learned">
                <ul className="max-w-[78ch] space-y-4">
                  {study.weaknesses.map((w, i) => (
                    <li key={i} className="border-l-2 border-violet-400/40 py-1 pl-5 text-[15px] leading-relaxed text-text-secondary">
                      {w}
                    </li>
                  ))}
                </ul>
              </Section>
            )}

            <Section id="next" label={no("next")} title="What's next">
              <p className="max-w-[78ch] text-pretty text-[17px] leading-relaxed text-text-secondary md:text-[18.5px]">
                {study.regret}
              </p>
            </Section>

            <details id="research" className="mt-14 max-w-[78ch] scroll-mt-24 border-y border-rule py-4">
              <summary className="cursor-pointer text-base font-semibold text-ink">Sources and background reading</summary>
              <div className="mt-4">
              <ul className="space-y-3">
                {study.research.map((r, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-text-secondary">
                    <span className="mt-2 inline-block h-1 w-3 shrink-0 rounded-full bg-violet-400/60" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
              </div>
            </details>

            <section id="takeaway" className="mt-16 scroll-mt-24 border-l-2 border-cyan/40 pl-6 md:pl-8">
              <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-cyan/85">What I learned</p>
              <p className="mt-3 max-w-[60ch] text-balance text-xl font-medium leading-snug text-ink md:text-2xl">
                {study.takeaway}
              </p>
            </section>

            {!standalone && (
              <nav className="mt-16 flex flex-col gap-3 border-t border-rule pt-8 sm:flex-row sm:items-center sm:justify-between">
                <Link href="/#projects" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.22em] text-text-secondary transition hover:text-ink">
                  <ArrowLeft className="h-3 w-3" /> All projects
                </Link>
                <Link href="/#contact" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.22em] text-text-secondary transition hover:text-ink">
                  Talk to me about this <ArrowRight className="h-3 w-3" />
                </Link>
              </nav>
            )}
          </article>
        </div>
      </div>

      {standalone && <StandaloneCredit />}
    </main>
  );
}

/** Long studies open with the main decisions; the rest are one click away. */
const SHOWN = 4;

function Decisions({ items, from }: { items: Decision[]; from: number }) {
  return (
    <ol className="max-w-[78ch] space-y-7">
      {items.map((d, i) => (
        <li key={i} className="border-l-2 border-cyan/25 pl-5 md:pl-6">
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan/85">
            Decision {String(from + i + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-1.5 text-lg font-semibold leading-snug text-ink md:text-xl">{d.call}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">{d.reason}</p>
        </li>
      ))}
    </ol>
  );
}

/** A table on a wide screen; on a phone each row becomes a short labelled block. */
function Comparison({ headers, rows }: Why["compare"]) {
  return (
    <table className="mt-8 block w-full text-left text-[15px] leading-relaxed md:table">
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-ink">
          {headers.map((h) => (
            <th key={h} scope="col" className="w-1/3 py-3 pr-6 align-bottom font-semibold text-ink">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map(([what, before, now]) => (
          <tr key={what} className="block border-b border-rule py-4 md:table-row md:py-0">
            <th scope="row" className="block font-semibold text-ink md:table-cell md:py-4 md:pr-6 md:align-top">{what}</th>
            <td className="mt-2 block text-text-secondary md:table-cell md:py-4 md:pr-6 md:align-top">
              <span className="block text-[13px] font-semibold text-ink md:hidden">{headers[1]}</span>
              {before}
            </td>
            <td className="mt-2 block text-ink md:table-cell md:py-4 md:align-top">
              <span className="block text-[13px] font-semibold text-ink md:hidden">{headers[2]}</span>
              {now}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Picture({ drawing }: { drawing: Drawing }) {
  if (drawing.drawn) return <Drawn name={drawing.drawn} caption={drawing.caption} />;
  return drawing.chart ? <Mermaid chart={drawing.chart} caption={drawing.caption} /> : null;
}

function Section({
  id,
  label,
  title,
  children,
}: {
  id: string;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-14 scroll-mt-24 first:mt-0">
      <header className="mb-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-cyan/85">{label}</p>
        <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink md:text-3xl">{title}</h2>
      </header>
      {children}
    </section>
  );
}

/** Minimal credit + socials for standalone share pages. No links back into the portfolio nav. */
export function StandaloneCredit() {
  const link =
    "inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary transition hover:text-cyan";
  return (
    <footer className="mx-auto w-full max-w-[1280px] px-6 sm:px-10 pb-20">
      <div className="border-t border-rule pt-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-text-secondary">
          Built by <span className="text-ink">{PROFILE.name}</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" className={link}>
            <Linkedin className="h-3.5 w-3.5" aria-hidden="true" /> LinkedIn
          </a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer noopener" className={link}>
            <Github className="h-3.5 w-3.5" aria-hidden="true" /> GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
