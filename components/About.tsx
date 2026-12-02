import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Mail } from "lucide-react";
import { PROFILE } from "@/lib/projects";

/**
 * Who this is, in the same editorial grid as the homepage.
 *
 * This section was the last one still dressed for the old dark theme: a
 * round avatar with a glow, three pill buttons, and a "Request the CV" link
 * that sent a recruiter to a contact page to ask for a file that was already
 * on the server. The CV is now a download, and the portrait is the one the
 * homepage uses.
 *
 * Nothing in the copy below is a claim the rest of the site does not show.
 */
export function About() {
  return (
    <section
      id="about"
      className="mx-auto w-full max-w-shell scroll-mt-20 px-6 pb-16 pt-28 sm:px-10 sm:pt-36"
      aria-labelledby="about-heading"
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">About</p>
          <h1
            id="about-heading"
            className="display mt-6 text-[clamp(2.25rem,5vw,3.75rem)]"
          >
            Statistics student. Systems builder.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-text-secondary">
            I turn statistical theory into tools that people can check.
          </p>

          <div className="measure mt-10 space-y-5 text-[1.0625rem] leading-[1.75] text-text">
            <p>
              I am in the final year of a BSc in Statistics at KNUST in Kumasi,
              as a Mastercard Foundation Scholar. I am from The Gambia, and most
              of what I build starts from a question about it that I could not
              answer with what already existed.
            </p>
            <p>
              The Gambia&apos;s population figures came from a UN projection set
              before the 2024 census, so I built an independent Bayesian one to
              see what a different method would give. West African banks cannot
              share customer data, and rural borrowers were never recorded in the
              first place, so I built a synthetic-data engine that does not need
              a source dataset. Legal questions in The Gambia are expensive to
              ask, so I built a retrieval system over the statutes that cites the
              section or declines to answer.
            </p>
          </div>

          <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
            How I work
          </h2>
          <div className="measure mt-4 space-y-5 text-[1.0625rem] leading-[1.75] text-text">
            <p>
              I care more about whether a number can be trusted than about how
              good it looks. In practice that means a held-out test the model
              never saw, an interval next to every forecast, and a written note
              when a result does not hold. Two of my three working papers report
              hypotheses that were not supported, and I would rather publish
              that than tune until something is significant.
            </p>
            <p>
              I also build the software around the model, in Python and
              TypeScript, because a forecast nobody can open is not much use to
              the people it is about.
            </p>
          </div>

          <h2 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
            Where my work is going
          </h2>
          <div className="measure mt-4 space-y-5 text-[1.0625rem] leading-[1.75] text-text">
            <p>
              One question runs through all three of my papers: does a model,
              and the uncertainty it reports, still hold when it is used in a
              country it was not built for? It matters most in places like The
              Gambia, where models are often borrowed from elsewhere. I intend
              to keep working on it, with more depth in Bayesian methods and in
              mortality and risk modelling. Alongside my coursework I am
              studying for the actuarial exams.
            </p>
          </div>

          <nav
            aria-label="About actions"
            className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm"
          >
            <a
              href={PROFILE.cv}
              download
              className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink link-underline"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download the CV
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email me
            </a>
            <Link
              href="/build-log"
              className="group inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
            >
              The build log
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </nav>
        </div>

        <div className="lg:col-span-4 lg:col-start-9">
          <Image
            src="/portrait.png"
            alt={PROFILE.fullName}
            width={528}
            height={662}
            priority
            sizes="(min-width: 1024px) 30vw, 60vw"
            className="h-auto w-full max-w-[320px] lg:max-w-none"
          />
          <dl className="mt-6 space-y-3 text-[14px]">
            <div>
              <dt className="label">Studying</dt>
              <dd className="mt-1 text-text">BSc Statistics, KNUST, Ghana</dd>
            </div>
            <div>
              <dt className="label">Scholarship</dt>
              <dd className="mt-1 text-text">Mastercard Foundation Scholars Program</dd>
            </div>
            <div>
              <dt className="label">From</dt>
              <dd className="mt-1 text-text">{PROFILE.location}</dd>
            </div>
            <div>
              <dt className="label">Works in</dt>
              <dd className="mt-1 text-text">Python, R, SQL, TypeScript</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
