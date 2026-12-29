import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { PROJECTS } from "@/lib/projects";
import { CASE_STUDIES } from "@/lib/case-studies";

/** What each picture shows. The code is the project's own, shot at an angle. */
export const PICTURE: Record<string, string> = {
  "gambia-population-projection": "Code from independent_projection.py: births, migration and survival for one simulated year",
  "election-night": "Code from the reconciler, searching every set of corrections for the smallest that fits",
  "gambia-legal-aid": "The app answering a question about citizenship, with the words of the Constitution highlighted",
  nova: "Code from ctgan.py: setting up the generator and the discriminator",
  ayat: "The 6,236 verses of the Qur'an as points, placed by meaning",
  "life-insurance-risk": "Code from the Monte Carlo simulation of deaths and lapses"
};

const project = (slug: string) => PROJECTS.find((p) => p.slug === slug)!;

/** Full-height opening for a project: the picture, darkened, with its title over it. */
export function Cover({ slug, as: As = "h3", links = true }: { slug: string; as?: "h1" | "h3"; links?: boolean }) {
  const p = project(slug);
  return (
    <div data-room="ink" className="relative flex min-h-[78svh] flex-col justify-end overflow-hidden sm:min-h-[92svh]">
      <Image src={`/img/${slug}.jpg`} alt={PICTURE[slug]} width={1760} height={1100} sizes="100vw" priority={As === "h1"} className="cover-img" />
      <div className="cover-shade" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-shell px-5 pb-10 pt-40 sm:px-10 sm:pb-16">
        <ViewTransition name={`title-${slug}`} share="morph" default="none">
          <As className="display text-[clamp(3rem,9vw,8.5rem)] !leading-[0.94]">{p.title}</As>
        </ViewTransition>
        <div className="mt-6 grid grid-cols-1 items-end gap-x-12 gap-y-4 lg:grid-cols-12">
          <p className="max-w-[34rem] text-[clamp(1.1875rem,1.7vw,1.5rem)] leading-[1.35] tracking-[-0.018em] text-text lg:col-span-7">{p.tagline}</p>
          <div className="flex flex-wrap gap-x-7 lg:col-span-5 lg:justify-end">
            {links && CASE_STUDIES[slug] && <Link href={`/case-studies/${slug}/`} className="link">Case study</Link>}
            {p.demo && !p.demo.includes("#") && <a href={p.demo} target="_blank" rel="noreferrer noopener" className="link">Open it</a>}
            {p.demo?.includes("#election") && As === "h1" && <Link href="/#election" className="link">Open the dashboard</Link>}
            {p.articleUrl && <Link href={new URL(p.articleUrl).pathname + "/"} className="link">Article</Link>}
            {p.github && !p.codePrivate && <a href={p.github} target="_blank" rel="noreferrer noopener" className="link">Code</a>}
          </div>
        </div>
      </div>
    </div>
  );
}
