/**
 * A case study, laid out as a sequence of wide bands instead of a column of
 * prose. The project's own visual comes straight after the title; the system
 * can be taken apart; each decision puts the call next to its reason; and what
 * broke gets a section of its own ground.
 *
 * `standalone` pages carry their own navigation so they can be shared alone.
 */

import Link from "next/link";
import { Cover } from "@/components/Cover";
import { Drawn } from "@/components/BalisaDrawings";
import { ElectionFold } from "@/components/ElectionFold";
import { Footer } from "@/components/Footer";
import { Mermaid } from "@/components/Mermaid";
import { Nav } from "@/components/Nav";
import { OnThisPage } from "@/components/OnThisPage";
import { Showpiece } from "@/components/viz/Showpiece";
import { SystemMap } from "@/components/viz/SystemMap";
import { architectureFor, type Drawing } from "@/lib/architecture";
import { CASE_STUDIES, type CaseStudy, type Decision, type Why } from "@/lib/case-studies";
import { PROJECTS, type Project } from "@/lib/projects";
import { LIMITS } from "@/lib/limits";
import { SYSTEMS } from "@/lib/systems";


const ORDER = ["gambia-population-projection", "gambia-legal-aid", "election-night", "balisa", "nova", "ayat", "life-insurance-risk"];

/** Long studies open with the main decisions; the rest are one click away. */
const SHOWN = 4;
const WRAP = "mx-auto w-full max-w-shell px-5 sm:px-[4vw]";

export function CaseStudyView({ project, study }: { project: Project; study: CaseStudy; standalone: boolean }) {
  const slug = project.slug;
  const arch = architectureFor(slug);
  const system = SYSTEMS[slug];
  const limit = LIMITS[slug];
  const order = ORDER.filter((s) => CASE_STUDIES[s]);
  const previous = PROJECTS.find((p) => p.slug === order[(order.indexOf(slug) + order.length - 1) % order.length])!;
  const next = PROJECTS.find((p) => p.slug === order[(order.indexOf(slug) + 1) % order.length])!;

  const stops: [string, string][] = [
    ["outcome", "Today"],
    ...(system || arch ? ([["architecture", "System"]] as [string, string][]) : []),
    ["decisions", "Decisions"],
    ...(study.pivots.length ? ([["pivots", "What broke"]] as [string, string][]) : []),
    ["takeaway", "What I learned"]
  ];

  return (
    <div className="ui">
      <Nav />
      <main id="main">
        <header id="top"><Cover slug={slug} problem={study.problem} /></header>
        {slug !== "balisa" && <section data-room="ink" aria-label="What it produced">
          <div className={`${WRAP} py-12 sm:py-16`}><Showpiece slug={slug} /></div>
          {slug === "election-night" && <div id="election" className={`${WRAP} scroll-mt-20 pb-12 sm:pb-16`}><ElectionFold /></div>}
        </section>}

        <OnThisPage stops={stops} />

        {study.why && (
          <section id="why" data-room="ink">
            <div className={`${WRAP} pt-12 sm:pt-16`}>
              <Split title="What it does better" lead={study.why.need} />
              <Comparison {...study.why.compare} />
              <p className="mt-5 max-w-[60ch] text-[1rem] leading-[1.5] text-text-faint">{study.why.note}</p>
            </div>
          </section>
        )}

        <section id="outcome" data-room="ink" className="scroll-mt-16 lg:scroll-mt-28">
          <div className={`${WRAP} py-12 sm:py-16`}>
            <Split title="What it does today" lead={project.metric ? `${project.metric.replace(/ · (.)/g, (_, c: string) => `. ${c.toUpperCase()}`)}.` : ""} />
            <p className="mt-10 max-w-[46em] text-[clamp(1.1875rem,1.6vw,1.4375rem)] leading-[1.5] text-text">{project.description}</p>
            <ul className="mt-10 grid grid-cols-1 gap-x-14 border-t border-rule-strong md:grid-cols-2">
              {study.outcome.map((t) => (
                <li key={t} className="border-b border-rule py-5 text-[1.125rem] leading-[1.45] text-text">{t}</li>
              ))}
            </ul>
            {limit && (
              <p className="mt-10 max-w-[52ch] text-[1.125rem] leading-[1.5] text-text-secondary">
                <strong className="font-medium text-ink">Where it falls short. </strong>{limit}
              </p>
            )}
          </div>
        </section>

        {(system || arch) && (
          <section id="architecture" data-room="ink" className="scroll-mt-16 lg:scroll-mt-28">
            <div className={`${WRAP} py-12 sm:py-16`}>
              <Split title="How it fits together" lead={arch?.caption ?? ""} />
              <div className="mt-14">{system ? <SystemMap system={system} /> : arch && <Picture drawing={arch} />}</div>
              {arch?.more?.map((d) => (
                <div key={d.title} className="mt-16">
                  <h3 className="text-[1.5rem] font-medium leading-snug text-ink">{d.title}</h3>
                  <Picture drawing={d} />
                </div>
              ))}
              {arch?.trace && (
                <figure className="trace">
                  <h3>{arch.trace.title}</h3>
                  <ol>
                    {arch.trace.lines.map(([at, did, shows]) => (
                      <li key={at} className={shows ? "on" : undefined}><span>{at}</span><p>{did}{shows && <b>{shows}</b>}</p></li>
                    ))}
                  </ol>
                  <figcaption>{arch.trace.caption}</figcaption>
                </figure>
              )}
              {arch?.log && (
                <div className="mt-16">
                  <h3 className="text-[1.5rem] font-medium leading-snug text-ink">{arch.log.title}</h3>
                  <figure className="my-6">
                    <pre tabIndex={0} className="data overflow-x-auto rounded-[20px] bg-surface px-5 py-6 text-[0.9375rem] leading-relaxed">{arch.log.lines.join("\n")}</pre>
                    <figcaption className="mt-3 text-[1rem] text-text-faint">{arch.log.caption}</figcaption>
                  </figure>
                </div>
              )}
            </div>
          </section>
        )}

        <section id="decisions" data-room="ink" className="scroll-mt-16 lg:scroll-mt-28">
          <div className={`${WRAP} py-12 sm:py-16`}>
            <H2>The decisions that shaped it</H2>
            <Decisions items={study.decisions.slice(0, SHOWN)} />
            {study.decisions.length > SHOWN && (
              <details>
                <summary className="link mt-6 cursor-pointer list-none">
                  {study.decisions.length - SHOWN} more {study.decisions.length - SHOWN === 1 ? "decision" : "decisions"}
                </summary>
                <Decisions items={study.decisions.slice(SHOWN)} />
              </details>
            )}
            {study.constraints.length > 0 && (
              <div className="mt-20 grid grid-cols-1 gap-x-14 gap-y-6 lg:grid-cols-12">
                <h3 className="text-[1.5rem] font-medium leading-tight text-ink lg:col-span-4">What I had to work within</h3>
                <ul className="lg:col-span-8">
                  {study.constraints.map((t) => (
                    <li key={t} className="border-b border-rule py-4 text-[1.125rem] leading-[1.45] text-text-secondary first:pt-0">{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {study.pivots.length > 0 && (
          <section id="pivots" data-room="ink" className="scroll-mt-16 lg:scroll-mt-28">
            <div className={`${WRAP} py-12 sm:py-16`}>
              <H2>What broke, and what I changed</H2>
              <ol className="mt-12 grid grid-cols-1 gap-x-14 gap-y-12 lg:grid-cols-2">
                {study.pivots.map((t) => {
                  const [head, ...rest] = t.split(/(?<=[.!?])\s+/);
                  return (
                    <li key={t} className="border-t border-rule-strong pt-5">
                      <p className="text-[clamp(1.25rem,1.7vw,1.5rem)] font-medium leading-[1.28] text-ink">{head}</p>
                      {rest.length > 0 && <p className="mt-3 text-[1.0625rem] leading-[1.55] text-text-secondary">{rest.join(" ")}</p>}
                    </li>
                  );
                })}
              </ol>
              {study.weaknesses.length > 0 && (
                <div className="mt-20 grid grid-cols-1 gap-x-14 gap-y-6 lg:grid-cols-12">
                  <h3 className="text-[1.5rem] font-medium leading-tight text-ink lg:col-span-4">What I did not know at the start</h3>
                  <ul className="lg:col-span-8">
                    {study.weaknesses.map((t) => (
                      <li key={t} className="border-b border-rule py-4 text-[1.125rem] leading-[1.5] text-text-secondary first:pt-0">{t}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}

        <section id="takeaway" data-room="ink" className="scroll-mt-16 lg:scroll-mt-28">
          <div className={`${WRAP} py-12 sm:py-16`}>
            <h2 className="text-[1.25rem] font-medium text-ink">What I learned</h2>
            <p className="mt-6 max-w-[26em] text-[clamp(1.625rem,3.4vw,3.125rem)] font-medium leading-[1.18] tracking-[-0.018em] text-ink">{study.takeaway}</p>
            <div className="mt-16 grid grid-cols-1 gap-x-14 gap-y-10 border-t border-rule-strong pt-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="text-[1.25rem] font-medium text-ink">What I would do next</h3>
                <p className="mt-3 text-[1.125rem] leading-[1.55] text-text">{study.regret}</p>
              </div>
              <div className="lg:col-span-5">
                <h3 className="text-[1.25rem] font-medium text-ink">Built with</h3>
                <p className="mt-3 text-[1.125rem] leading-[1.55] text-text">{project.tech.join(", ")}</p>
                <details className="mt-4">
                  <summary className="link cursor-pointer list-none">Sources and reading</summary>
                  <ul className="mt-2">
                    {study.research.map((t) => (
                      <li key={t} className="border-b border-rule py-3 text-[1.0625rem] leading-[1.5] text-text-secondary">{t}</li>
                    ))}
                  </ul>
                </details>
              </div>
            </div>
          </div>
        </section>

        <nav aria-label="Other projects" className="border-t border-rule">
          <div className={`${WRAP} grid grid-cols-1 gap-x-12 gap-y-6 py-10 sm:grid-cols-[1fr_auto_1fr] sm:items-end`}>
            <Link href={`/case-studies/${previous.slug}/`} className="group">
              <span className="block text-[1rem] text-text-secondary">Previous</span>
              <span className="display mt-1 block text-[clamp(1.16rem,1.61vw,1.5rem)] transition-colors group-hover:text-here">{previous.title}</span>
            </Link>
            <Link href="/work" className="link justify-self-start sm:justify-self-center">All work</Link>
            <Link href={`/case-studies/${next.slug}/`} className="group sm:text-right">
              <span className="block text-[1rem] text-text-secondary">Next</span>
              <span className="display mt-1 block text-[clamp(1.16rem,1.61vw,1.5rem)] transition-colors group-hover:text-here">{next.title}</span>
            </Link>
          </div>
        </nav>
      </main>
      <Footer />
    </div>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="display text-[clamp(1.87rem,4.23vw,3.62rem)]">{children}</h2>;
}

function Split({ title, lead }: { title: string; lead: string }) {
  return (
    <div className="grid grid-cols-1 items-end gap-x-14 gap-y-5 lg:grid-cols-12">
      <div className="lg:col-span-7"><H2>{title}</H2></div>
      <p className="text-[1.125rem] leading-[1.5] text-text-secondary lg:col-span-5">{lead}</p>
    </div>
  );
}

/** The call on the left, the reason on the right, so the calls can be read alone. */
function Decisions({ items }: { items: Decision[] }) {
  return (
    <ol className="mt-10 border-t border-rule-strong">
      {items.map((d) => (
        <li key={d.call} className="grid grid-cols-1 gap-x-14 gap-y-3 border-b border-rule py-9 lg:grid-cols-12">
          <h3 className="text-[clamp(1.375rem,2.1vw,1.875rem)] font-medium leading-[1.16] tracking-[-0.012em] text-ink lg:col-span-5">{d.call}</h3>
          <p className="max-w-[62ch] text-[1.125rem] leading-[1.55] text-text-secondary lg:col-span-7">{d.reason}</p>
        </li>
      ))}
    </ol>
  );
}

/** A table on a wide screen; on a phone each row becomes a short labelled block. */
function Comparison({ headers, rows }: Why["compare"]) {
  return (
    <table className="mt-8 block w-full text-left ui text-[1.125rem] leading-[1.45] md:table">
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-rule-strong">
          {headers.map((h) => (
            <th key={h} scope="col" className="w-1/3 py-4 text-[1.125rem] pr-6 align-bottom ui font-medium text-ink">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map(([what, before, now]) => (
          <tr key={what} className="block border-b border-rule py-4 md:table-row md:py-0">
            <th scope="row" className="ui block font-medium text-ink md:table-cell md:py-5 md:pr-10 md:align-top">{what}</th>
            <td className="mt-2 block text-text-secondary md:table-cell md:py-5 md:pr-10 md:align-top">
              <span className="block ui text-[0.9375rem] font-medium text-ink md:hidden">{headers[1]}</span>
              {before}
            </td>
            <td className="mt-2 block text-ink md:table-cell md:py-5 md:align-top">
              <span className="block ui text-[0.9375rem] font-medium text-ink md:hidden">{headers[2]}</span>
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
