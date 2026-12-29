import Link from "next/link";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";
import { ProjectList } from "@/components/ProjectList";
import { Hero } from "@/components/home/Hero";
import { PAPERS } from "@/lib/papers";

const WRAP = "mx-auto w-full max-w-shell px-5 sm:px-10";

/** Who, the work, the papers. */
export default function HomePage() {
  return (
    <>
      <LegacyHashRedirect />
      <Hero />
      <section id="work" className="scroll-mt-16">
        <div className={`${WRAP} py-12 sm:py-16`}>
          <h2 className="display mb-6 text-[clamp(2.5rem,5vw,4.5rem)]">Work</h2>
          <ProjectList />
        </div>
      </section>
      <section id="research" className="scroll-mt-16">
        <div className={`${WRAP} pb-16 pt-4 sm:pb-24`}>
          <h2 className="display mb-6 text-[clamp(2.5rem,5vw,4.5rem)]">Research</h2>
          <ul className="border-t border-rule-strong">
            {PAPERS.map((p) => (
              <li key={p.slug} className="border-b border-rule-strong">
                <Link href={`/papers/#${p.slug}`} className="group flex flex-col justify-between gap-x-12 gap-y-1 py-5 lg:flex-row lg:items-baseline">
                  <h3 className="max-w-[46rem] text-[clamp(1.125rem,1.5vw,1.375rem)] font-medium leading-[1.3] text-ink underline-offset-4 group-hover:underline">{p.title}</h3>
                  <p className="shrink-0 text-[1rem] text-text-secondary">Working paper, {p.year}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
