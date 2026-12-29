"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { PICTURE } from "./Cover";
import { PROJECTS } from "@/lib/projects";

const ORDER = ["gambia-population-projection", "gambia-legal-aid", "election-night", "nova", "ayat", "life-insurance-risk"];

/**
 * Every project on one screen: read the names, look at a picture, open one.
 * The picture beside the list belongs to whichever row is under the pointer.
 */
export function ProjectList() {
  const [on, setOn] = useState(ORDER[0]);
  return (
    <div className="grid grid-cols-1 gap-x-14 lg:grid-cols-12">
      <ul className="border-t border-rule-strong lg:col-span-7">
        {ORDER.map((slug) => {
          const p = PROJECTS.find((x) => x.slug === slug)!;
          return (
            <li key={slug} className="border-b border-rule-strong">
              <Link
                href={`/case-studies/${slug}/`}
                onMouseEnter={() => setOn(slug)}
                onFocus={() => setOn(slug)}
                className="group flex items-center gap-5 py-4 lg:py-[1.125rem]"
              >
                <Image src={`/img/${slug}.jpg`} alt="" width={1760} height={1100} sizes="112px" className="h-[4.75rem] w-28 shrink-0 object-cover lg:hidden" />
                <span className="min-w-0 flex-1">
                  <span className="display block text-[clamp(1.75rem,3.1vw,2.75rem)] text-ink transition-colors duration-150 lg:group-hover:text-red-text">{p.title}</span>
                  <span className="mt-1.5 block text-[1rem] leading-[1.35] text-text-secondary">{p.tagline}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="relative hidden bg-surface lg:col-span-5 lg:block">
        {ORDER.map((slug) => (
          <Image key={slug} src={`/img/${slug}.jpg`} alt={on === slug ? PICTURE[slug] : ""} aria-hidden={on !== slug} width={1760} height={1100} sizes="42vw" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${on === slug ? "opacity-100" : "opacity-0"}`} />
        ))}
      </div>
    </div>
  );
}
