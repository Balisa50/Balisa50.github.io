import Link from "next/link";
import { ViewTransition } from "react";
import { WORK } from "@/lib/cards";
import { PROJECTS } from "@/lib/projects";

/** The opening of a case study: its name, and the problem it began with. */
export function Cover({ slug, problem }: { slug: string; problem: string }) {
  const p = PROJECTS.find((x) => x.slug === slug)!;
  return (
    <div className="cover">
      <ViewTransition name={`title-${slug}`} share="morph" default="none"><h1 className="display">{p.title}</h1></ViewTransition>
      <div className="cover-words">
        <div>
          {WORK[slug] && <p className="methods">{WORK[slug].methods.join(", ")}</p>}
          <p className="cover-line">{p.tagline}.</p>
          <div className="cover-links">
            {p.demo && !p.demo.includes("#") && <a href={p.demo} target="_blank" rel="noreferrer noopener" className="pill solid">Open it</a>}
            {p.demo?.includes("#election") && <Link href="#election" className="pill solid">Open the dashboard</Link>}
            {p.articleUrl && <Link href={new URL(p.articleUrl).pathname + "/"} className="pill">Read the article</Link>}
            {p.github && !p.codePrivate && <a href={p.github} target="_blank" rel="noreferrer noopener" className="pill">See the code</a>}
          </div>
        </div>
        <section id="problem" aria-label="The problem"><p className="cover-problem">{problem}</p></section>
      </div>
    </div>
  );
}
