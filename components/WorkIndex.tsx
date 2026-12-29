import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { PICTURE } from "./Cover";
import { PROJECTS } from "@/lib/projects";

const ORDER: [string, string][] = [
  ["gambia-population-projection", "lg:col-span-7"],
  ["gambia-legal-aid", "lg:col-span-5"],
  ["nova", "lg:col-span-5"],
  ["election-night", "lg:col-span-7"],
  ["ayat", "lg:col-span-7"],
  ["life-insurance-risk", "lg:col-span-5"]
];

/** The work as pictures. Each one opens its case study. */
export function WorkIndex() {
  return (
    <ul className="grid grid-cols-1 gap-3 lg:grid-cols-12">
      {ORDER.map(([slug, span]) => {
        const p = PROJECTS.find((x) => x.slug === slug)!;
        return (
          <li key={slug} className={span}>
            <Link href={`/case-studies/${slug}/`} className="group relative flex h-[26rem] flex-col justify-end overflow-hidden bg-surface sm:h-[34rem]">
              <Image src={`/img/${slug}.jpg`} alt={PICTURE[slug]} width={1760} height={1100} sizes="(min-width: 1024px) 58vw, 96vw" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-[opacity,transform] duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04] group-hover:opacity-100" />
              <span className="cover-shade" aria-hidden="true" />
              <span className="relative p-6 sm:p-9">
                <ViewTransition name={`title-${slug}`} share="morph" default="none">
                  <span className="display block text-[clamp(2rem,3.9vw,3.75rem)]">{p.title}</span>
                </ViewTransition>
                <span className="mt-3 block max-w-[30rem] text-[1.0625rem] leading-[1.4] text-text">{p.tagline}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
