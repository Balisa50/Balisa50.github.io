import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Download, Github, Linkedin } from "lucide-react";
import { PROFILE } from "@/lib/projects";

/**
 * Opening fold.
 *
 * Built on a 12-column grid with the text held to columns 1-7, so the name, the
 * paragraph and every section heading below share one left edge. That single
 * alignment is most of what separates a page that looks composed from one that
 * looks assembled.
 *
 * Sized to hand over to the work quickly. A full-viewport header would push the
 * first project below the fold, and the projects are the argument.
 */
export function Hero() {
  return (
    <header
      className="mx-auto w-full max-w-shell px-6 pb-20 pt-28 sm:px-10 sm:pt-36"
      aria-label="Introduction"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label hero-item">
            Statistics · Machine learning · Applied research
          </p>

          <p
            className="hero-item mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-text-faint"
            style={{ animationDelay: "0.04s" }}
          >
            BSc Statistics, KNUST · Mastercard Foundation Scholar
          </p>

          <h1
            className="display hero-item mt-7 text-[clamp(2.75rem,6.5vw,4.75rem)]"
            style={{ animationDelay: "0.06s" }}
          >
            {PROFILE.fullName}
          </h1>

          <p
            className="hero-item mt-5 text-lg leading-relaxed text-text-secondary"
            style={{ animationDelay: "0.12s" }}
          >
            {PROFILE.title}
          </p>

          <p
            className="hero-item measure mt-8 text-[1.0625rem] leading-[1.7] text-text"
            style={{ animationDelay: "0.18s" }}
          >
            Many of the models used to make decisions in West Africa were built
            on data from somewhere else: mortality tables, credit scores,
            screening tools. I am a final-year statistics student from The Gambia,
            and my work asks a simple question about them: do they still hold
            here?
          </p>

          <p
            className="hero-item measure mt-4 text-[1.0625rem] leading-[1.7] text-text-secondary"
            style={{ animationDelay: "0.21s" }}
          >
            I test that on data the model has never seen, such as a whole
            country held out, and I report the result even when it goes against
            me. Where a method does hold up, I turn it into a working tool. So
            far that has produced two research papers, written up as working
            drafts, and the projects below, most of which you can try online.
          </p>

          <nav
            className="hero-item mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm"
            style={{ animationDelay: "0.24s" }}
            aria-label="Primary"
          >
            <Link
              href="/work"
              className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink link-underline"
            >
              See the work
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/papers"
              className="inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
            >
              Read the research
            </Link>
            <a
              href={PROFILE.cv}
              download
              className="inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              CV (PDF)
            </a>
            <a
              href={PROFILE.github}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
              GitHub
            </a>
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 text-text-secondary transition-colors hover:text-ink"
              aria-label="LinkedIn profile"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
              LinkedIn
            </a>
          </nav>
        </div>

        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <Image
            src="/portrait.png"
            alt="Abdoulie Balisa"
            width={528}
            height={662}
            priority
            sizes="(min-width: 1024px) 30vw, 0px"
            className="hero-item h-auto w-full"
            style={{ animationDelay: "0.1s" }}
          />
        </div>
      </div>
    </header>
  );
}
