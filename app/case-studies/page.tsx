import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { CASE_STUDIES } from "@/lib/case-studies";
import { PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Case studies",
  description: "How each project was built: the problem, the decisions, what broke and what I would do differently."
};

export default function CaseStudiesPage() {
  const studies = PROJECTS.filter((p) => CASE_STUDIES[p.slug]);
  return (
    <>
      <Nav />
      <main id="main" data-room="light">
        <div className="mx-auto w-full max-w-shell px-5 pb-24 pt-16 sm:px-10 sm:pb-32 sm:pt-24">
          <h1 className="display text-[clamp(2.75rem,8.4vw,8rem)]">How I built them</h1>
          <p className="prose-body measure mt-6 text-text-secondary">
            Each study covers the problem, the decisions that shaped the system, what broke, and what I did not know
            going in.
          </p>
          <ul className="mt-14 border-t-2 border-ink">
            {studies.map((p) => (
              <li key={p.slug} className="border-b border-rule-strong">
                <Link href={`/case-studies/${p.slug}/`} className="group grid grid-cols-1 items-baseline gap-x-12 gap-y-1 py-7 lg:grid-cols-12">
                  <ViewTransition name={`title-${p.slug}`} share="morph" default="none">
                    <h2 className="display text-[clamp(1.875rem,4vw,3.5rem)] transition-colors group-hover:text-here lg:col-span-6">{p.title}</h2>
                  </ViewTransition>
                  <p className="text-[1.125rem] leading-snug text-text-secondary lg:col-span-6">{p.tagline}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </>
  );
}
