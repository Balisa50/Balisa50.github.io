import Image from "next/image";
import Link from "next/link";
import { type CSSProperties } from "react";
import { PICTURE } from "../Cover";
import { PROJECTS } from "@/lib/projects";

/** One line and one number each. The rest is a click away. */
const PANELS: [slug: string, line: string, figure: string, means: string][] = [
  ["gambia-population-projection", "How many people will live in The Gambia in fifty years?", "4.66m", "people in 2074, give or take 0.3 million"],
  ["gambia-legal-aid", "Ask about your rights. See the exact words of the law.", "2,543", "sections of Gambian law, every quote checked"],
  ["election-night", "Two records of one election disagreed. I made them add up.", "53 of 53", "constituencies matched to the vote"],
  ["nova", "Data a bank cannot share, made from scratch.", "92%", "as useful as the real records for training a model"],
  ["ayat", "The Qur'an, arranged by meaning.", "6,236", "verses you can turn in your hand"],
  ["life-insurance-risk", "What does a bad five years cost an insurer?", "5,000", "simulated futures, on made-up policies"]
];

export function Panels() {
  return (
    <div id="work" style={{ timelineScope: PANELS.map((_, i) => `--p${i}`).join(", ") } as CSSProperties}>
      <h2 className="sr-only">Work</h2>
      {PANELS.map(([slug, line, figure, means], i) => {
        const p = PROJECTS.find((x) => x.slug === slug)!;
        const next = i < PANELS.length - 1;
        return (
          <article key={slug} data-room="ink" className="panel" style={{ viewTimeline: `--p${i} block` } as CSSProperties}>
            <Link href={`/case-studies/${slug}/`} aria-label={`${p.title}: open the case study`} className="panel-in group block h-full" style={{ animationTimeline: next ? `--p${i + 1}` : "none" } as CSSProperties}>
              <span className="block h-full">
                <Image src={`/img/${slug}.jpg`} alt={PICTURE[slug]} width={1760} height={1100} sizes="100vw" className="panel-pic absolute inset-0 h-full w-full object-cover" style={{ animationTimeline: `--p${i}` } as CSSProperties} />
              </span>
              <span className="cover-shade" aria-hidden="true" />
              {/* Fills as you leave the project, like the bar under a film. */}
              <span className="absolute inset-x-0 bottom-0 z-10 h-1 bg-white/15" aria-hidden="true">
                <span className="panel-progress block h-full origin-left bg-red" style={{ animationTimeline: `--p${i}` } as CSSProperties} />
              </span>
              <span className="panel-words absolute inset-x-0 bottom-0" style={{ animationTimeline: `--p${i}` } as CSSProperties}>
                <span className="mx-auto grid w-full max-w-shell grid-cols-1 items-end gap-x-12 gap-y-6 px-5 pb-10 sm:px-10 sm:pb-14 lg:grid-cols-12">
                  <span className="lg:col-span-8">
                      <span className="display block text-[clamp(4.26rem,12.212vw,11.715rem)]">{p.title}</span>
                    <span className="mt-5 block max-w-[30rem] text-[clamp(1.1875rem,1.7vw,1.5rem)] leading-[1.32] tracking-[-0.018em] text-text">{line}</span>
                  </span>
                  <span className="flex items-end justify-between gap-8 border-t border-white/25 pt-4 lg:col-span-4">
                    <span>
                      <span className="block text-[clamp(1.75rem,2.6vw,2.5rem)] font-medium leading-none tracking-[-0.04em] text-ink">{figure}</span>
                      <span className="mt-2 block max-w-[17rem] text-[1rem] leading-[1.35] text-text-secondary">{means}</span>
                    </span>
                    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-11 w-11 shrink-0 text-ink transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-x-3">
                      <path d="M4 24h38M28 10l14 14-14 14" fill="none" stroke="currentColor" strokeWidth="2.5" />
                    </svg>
                  </span>
                </span>
              </span>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
