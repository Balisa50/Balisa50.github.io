import Link from "next/link";
import { PROFILE } from "@/lib/projects";

/** The end of every page is the way to get in touch. */
export function Footer({ bare = false }: { bare?: boolean }) {
  return (
    <footer data-room="ink">
      <div className="mx-auto w-full max-w-shell px-5 pb-10 pt-20 sm:px-10 sm:pt-28">
        {!bare && (
          <>
            <h2 className="display settle max-w-[14ch] text-[clamp(3.905rem,11.36vw,10.65rem)]">Ask me how a number was made.</h2>
            <a
              href={`mailto:${PROFILE.email}`}
              className="ui mt-10 inline-block break-all border-b border-rule-strong pb-1 text-[clamp(1.125rem,2.4vw,2rem)] font-medium text-ink transition-colors hover:border-ink"
            >
              {PROFILE.email}
            </a>
          </>
        )}
        <div className={`flex flex-col gap-6 border-t border-rule pt-6 sm:flex-row sm:items-center sm:justify-between ${bare ? "" : "mt-20"}`}>
          <p className="text-[0.9375rem] text-text-secondary">
            {PROFILE.fullName}, {PROFILE.location}
          </p>
          <ul className="flex flex-wrap gap-x-7">
            <li><Link href="/case-studies" className="link">Case studies</Link></li>
            <li><a href={PROFILE.cv} download className="link">CV</a></li>
            <li><a href={PROFILE.github} target="_blank" rel="noreferrer noopener" className="link">GitHub</a></li>
            <li><a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" className="link">LinkedIn</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
