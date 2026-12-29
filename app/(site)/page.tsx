import Link from "next/link";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";
import { Hero } from "@/components/home/Hero";
import { Panels } from "@/components/home/Panels";
import { OutOfTime } from "@/components/viz/OutOfTime";
import { PAPERS } from "@/lib/papers";

/** Who, six pieces of work, one thing to try, two papers. Nothing else. */
export default function HomePage() {
  return (
    <>
      <LegacyHashRedirect />
      <Hero />
      <Panels />

      <section aria-label="Try the question yourself" data-room="ink" className="relative">
        <div className="mx-auto w-full max-w-shell px-5 py-28 sm:px-10 sm:py-44">
          <p className="mb-14 max-w-[24em] text-[clamp(1.375rem,2.5vw,2.25rem)] font-medium leading-[1.28] tracking-[-0.03em] text-ink">
            This is the question behind all of it. A model learns up to a year you choose. Was it right about what came next?
          </p>
          <OutOfTime />
        </div>
      </section>

      <section id="research" data-room="ink" className="relative">
        <div className="mx-auto w-full max-w-shell px-5 pb-28 sm:px-10 sm:pb-44">
          <h2 className="display settle text-[clamp(3.905rem,11.36vw,10.65rem)]">Research</h2>
          <span className="redline mt-12" />
          <ul>
            {PAPERS.map((p) => (
              <li key={p.slug} className="border-b border-rule-strong">
                <Link href={`/papers/#${p.slug}`} className="group grid grid-cols-1 gap-x-12 gap-y-3 py-9 lg:grid-cols-12">
                  <h3 className="text-[clamp(1.375rem,2.3vw,2.125rem)] font-medium leading-[1.18] tracking-[-0.03em] text-ink transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-x-3 lg:col-span-9">{p.title}</h3>
                  <p className="text-[1rem] text-text-secondary lg:col-span-3 lg:text-right">Working paper, {p.year}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
