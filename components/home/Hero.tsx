import Image from "next/image";
import Link from "next/link";
import { PROFILE } from "@/lib/projects";

/**
 * The past comes in from the left and a thousand futures leave on the right.
 *
 * The lines are data, not decoration: The Gambia's estimated population since
 * the 1960s, the UN's projection (dashed), and the 1,000 futures simulated from
 * the 2024 census, all drawn from the files the chart further down uses.
 */
export function Hero() {
  return (
    <section aria-label="Introduction" className="relative -mt-16 h-[max(100svh,38rem)] overflow-hidden bg-background">
      <Image
        src="/img/futures.webp"
        alt="A line for The Gambia's population since the 1960s, which splits into a thousand simulated futures"
        width={1920}
        height={1020}
        priority
        sizes="100vw"
        className="futures absolute inset-x-0 bottom-[24%] top-[12%] h-[64%] w-full max-w-none object-fill sm:bottom-0 sm:top-0 sm:h-full"
      />
      <Image
        src="/img/portrait.webp"
        alt="Abdoulie Balisa"
        width={1056}
        height={930}
        priority
        sizes="(min-width: 640px) 90vh, 130vw"
        className="arrive absolute bottom-[20%] left-1/2 h-auto w-[132vw] max-w-none -translate-x-[54%] sm:bottom-[8%] sm:h-[84%] sm:w-auto"
      />
      <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-background from-20% via-background/70 via-50% to-transparent" aria-hidden="true" />

      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-shell px-5 pb-7 sm:px-10 sm:pb-9">
          <h1 className="display -mx-10 whitespace-nowrap text-center text-[13.1vw] !leading-[0.95] tracking-[-0.055em] min-[1760px]:text-[14.4rem]">
            {PROFILE.fullName}
          </h1>
          <div className="mt-4 flex flex-col justify-between gap-x-12 gap-y-3 sm:mt-5 lg:flex-row lg:items-end">
            <p className="max-w-[38rem] text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.42] text-text">
              Many of the models used to make decisions in West Africa were built on data from somewhere else. I ask
              whether they still hold here.
            </p>
            <div className="flex flex-wrap gap-x-7">
              <Link href="#work" className="link">See the work</Link>
              <Link href="/papers" className="link">Research</Link>
              <a href={PROFILE.cv} download className="link">CV</a>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 top-20 sm:top-28">
        <p className="mx-auto w-full max-w-shell px-5 text-[1rem] leading-[1.45] text-text-secondary sm:px-10">
          Statistical AI engineer
          <br />
          Applied researcher
          <br />
          Systems builder
        </p>
      </div>
    </section>
  );
}
