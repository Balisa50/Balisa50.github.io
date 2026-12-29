import Link from "next/link";
import { ViewTransition } from "react";
import { PROJECTS } from "@/lib/projects";
import { DependentBars, PopulationBars, VoteBars } from "./Graphs";
import { LiveLink } from "./home/LiveLink";
import { Reel } from "./Reel";

/** Two recordings of each app that is shown twice, so Home and Work never show the same screen. */
const REELS: Record<string, [string, string]> = {
  balisa: ["balisa", "balisa-2"],
  "gambia-legal-aid": ["gambia-legal-aid", "gambia-legal-aid-2"],
  nova: ["nova", "nova-2"],
  "election-night": ["election", "election"],
  ayat: ["ayat", "ayat"],
  "life-insurance-risk": ["life", "life"]
};

/** What the reader is looking at, where the recording itself does not say. */
const NOTES: Record<string, [string, string]> = {
  balisa: [
    "A real run on a practice page, with the order typed in and the waiting cut out. Balisa had added one task twice, noticed, and started again; this is the second go.",
    "A real run in a practice bookshop, with the order typed in and the waiting cut out."
  ]
};

/** The projects at work, each in a window of its own. The first takes the full width; the rest step from side to side. */
export function Wall({ slugs, home }: { slugs: string[]; home?: boolean }) {
  const H = home ? "h3" : "h2";
  return (
    <div className="wall">
      {slugs.map((slug) => {
        const p = PROJECTS.find((x) => x.slug === slug)!, href = `/case-studies/${slug}/`;
        return (
          <article key={slug} id={slug} className="win">
            <div className="win-view">
              {home && slug === "election-night" ? <VoteBars /> : REELS[slug] ? <Reel name={REELS[slug][home ? 0 : 1]} title={p.title} /> : home ? <PopulationBars /> : <DependentBars />}
              <Link href={href} tabIndex={-1} aria-hidden="true" className="win-cover" />
            </div>
            <H className="display"><Link href={href}><ViewTransition name={`title-${slug}`} share="morph" default="none"><span>{p.title}</span></ViewTransition></Link></H>
            <p>{p.tagline}.</p>
            {NOTES[slug] && <p className="win-note">{NOTES[slug][home ? 0 : 1]}</p>}
            <p className="win-links">
              <Link href={href}>How it works<span className="sr-only">: {p.title}</span></Link>
              {p.demo && !p.demo.includes("#") && <LiveLink href={p.demo} title={p.title} />}
              {p.github && !p.codePrivate && <a href={p.github} target="_blank" rel="noreferrer noopener">Code<span className="sr-only"> for {p.title}, opens in a new tab</span></a>}
            </p>
          </article>
        );
      })}
    </div>
  );
}
