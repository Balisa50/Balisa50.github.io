/* eslint-disable @next/next/no-img-element */
import { Portrait } from "@/components/home/Portrait";

/** Who this is, how the work is done and where it is going. */
export function About() {
  return (
    <>
      <section data-room="ink" className="lit about-open">
        <Portrait scene="about" />
        <img src="/img/abdoulie.webp" alt="Abdoulie Balisa" width={1100} height={1386} className="lit-me" />
        <div className="mx-auto grid w-full max-w-shell grid-cols-1 items-end gap-x-14 px-5 sm:px-[4vw] lg:min-h-[100svh] lg:grid-cols-12">
          <div className="relative z-10 pb-20 pt-6 lg:col-span-7 lg:col-start-6 lg:pb-24 lg:pt-36">
            <h1 className="display text-[clamp(2.34rem,4.93vw,4.69rem)]">Statistics student. Systems builder.</h1>
            <p className="mt-6 max-w-[19em] [text-wrap:balance] text-[clamp(1.375rem,2vw,1.875rem)] font-medium leading-[1.3] text-here">I turn statistical theory into tools that people can check.</p>
            <div className="mt-10 max-w-[36rem] space-y-5 text-[1.1875rem] leading-[1.55] text-text-secondary">
              <p>
                I am in the final year of a BSc in Statistics at KNUST in Kumasi, as a Mastercard Foundation Scholar. I
                am from The Gambia, and most of what I build starts from a question about it that I could not answer
                with what already existed.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-[4vw] sm:py-28">
          <p className="about-lead">
            The Gambia&apos;s population figures came from a UN projection set before the 2024 census, so I built an
            independent Bayesian one to see what a different method would give. West African banks cannot share customer
            data, and rural borrowers were never recorded in the first place, so I built a synthetic-data engine that does
            not need a source dataset. Legal questions in The Gambia are expensive to ask, so I built a retrieval system
            over the statutes that cites the section or declines to answer.
          </p>
          <h2 className="display mt-24 text-[clamp(2.11rem,4.4vw,3.83rem)]">How I work</h2>
          <div className="measure mt-8 space-y-6 text-[1.1875rem] leading-[1.6] text-text-secondary">
            <p>
              I care more about whether a number can be trusted than about how good it looks. So before I believe a model
              I look for the test most likely to break it. The cough model was tried on nine countries, each one held out
              in turn, and it did not hold. One of my two working papers reports that negative result, and I would rather
              publish it than tune until something is significant.
            </p>
            <p>
              The mortality forecast had to predict 13 years I had hidden from it. It missed by 0.65 years on average, and
              the truth fell inside its 95% range every time. The insurance model was scored on the 30% of policies it had
              never seen. One variable broke an assumption, and its page says so.
            </p>
            <p>
              I also build the software around the model, in Python and TypeScript, because a forecast nobody can open is
              not much use to the people it is about. Most of what is here can be opened and tried, and the code is public
              where the data allows.
            </p>
          </div>
          <h2 className="display mt-24 text-[clamp(2.11rem,4.4vw,3.83rem)]">Where my work is going</h2>
          <p className="measure mt-8 text-[1.1875rem] leading-[1.6] text-text-secondary">
            One question runs through both of my papers: does a model, and the uncertainty it reports, still hold when it is
            used in a country it was not built for? It matters most in places like The Gambia, where models are often
            borrowed from elsewhere. I intend to keep working on it, with more depth in Bayesian methods and in mortality and
            risk modelling. Alongside my coursework I am studying for the actuarial exams.
          </p>
        </div>
      </section>
    </>
  );
}
