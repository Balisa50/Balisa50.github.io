import Image from "next/image";
import Link from "next/link";
import { PROFILE } from "@/lib/projects";

/** Who this is, how the work is done and where it is going. */
export function About() {
  return (
    <>
      <section data-room="ink" className="relative -mt-16 overflow-hidden">
        <div className="mx-auto grid w-full max-w-shell grid-cols-1 items-end gap-x-14 px-5 sm:px-10 lg:min-h-[100svh] lg:grid-cols-12">
          <div className="relative z-10 pb-20 pt-6 lg:col-span-7 lg:col-start-6 lg:pb-24 lg:pt-36">
            <h1 className="display text-[clamp(2.5rem,5.6vw,5.5rem)] !leading-[1.02]">I turn statistical theory into tools that people can check.</h1>
            <div className="mt-10 max-w-[36rem] space-y-5 text-[1.1875rem] leading-[1.55] text-text-secondary">
              <p>
                I am in the final year of a BSc in Statistics at KNUST in Kumasi, as a Mastercard Foundation Scholar. I
                am from The Gambia, and most of what I build starts from a question about it that I could not answer
                with what already existed.
              </p>
              <p>
                The Gambia&apos;s population figures came from a UN projection set before the 2024 census, so I built an
                independent one to see what a different method would give. Banks cannot share customer data, so I built
                an engine that makes realistic records without it. Legal questions are costly to ask, so I built a
                system that answers from the Acts themselves and shows the exact words.
              </p>
            </div>
          </div>
          <Image src="/img/portrait.webp" alt="Abdoulie Balisa" width={1056} height={930} priority sizes="(min-width: 1024px) 50vw, 110vw" className="-order-1 mt-16 h-auto w-full lg:absolute lg:-left-[7%] lg:bottom-0 lg:order-none lg:mt-0 lg:h-[82%] lg:w-[54%] lg:object-contain lg:object-[0%_100%]" />
        </div>
      </section>

      <section data-room="light">
        <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-x-16 gap-y-14 px-5 py-20 sm:px-10 sm:py-28 lg:grid-cols-2">
          <div>
            <h2 className="display text-[clamp(1.875rem,3.6vw,3.25rem)]">How I work</h2>
            <div className="prose-body measure mt-6 space-y-5 text-text-secondary">
              <p>
                I care more about whether a number can be trusted than about how good it looks. In practice that means a
                test on data the model never saw, an interval next to every forecast, and a written note when a result
                does not hold. One of my two working papers reports a negative result, and I would rather publish that
                than tune until something is significant.
              </p>
              <p>
                I also build the software around the model, because a forecast nobody can open is not much use to the
                people it is about.
              </p>
            </div>
          </div>
          <div>
            <h2 className="display text-[clamp(1.875rem,3.6vw,3.25rem)]">Where it is going</h2>
            <div className="prose-body measure mt-6 space-y-5 text-text-secondary">
              <p>
                One question runs through both papers: does a model, and the uncertainty it reports, still hold when it
                is used in a country it was not built for? I intend to keep working on it, with more depth in Bayesian
                methods and in mortality and risk modelling. Alongside my coursework I am studying for the actuarial
                exams.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-7">
              <a href={PROFILE.cv} download className="link">Download the CV</a>
              <Link href="/papers" className="link">Read the papers</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
