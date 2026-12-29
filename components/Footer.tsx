import Link from "next/link";
import { LINKS } from "@/lib/links";
import { PROFILE } from "@/lib/projects";

/** The same way out of every page. */
export function Footer() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto flex w-full max-w-shell flex-col justify-between gap-x-12 gap-y-6 px-5 py-10 sm:px-10 lg:flex-row">
        <div>
          <a href={`mailto:${PROFILE.email}`} className="link break-all">{PROFILE.email}</a>
          <p className="mt-2 text-[1rem] text-text-secondary">{PROFILE.location}</p>
        </div>
        <ul className="flex flex-wrap gap-x-7">
          {LINKS.map((l) => (
            <li key={l.href}><Link href={l.href} className="link">{l.label}</Link></li>
          ))}
          <li><a href={PROFILE.cv} download className="link">CV</a></li>
          <li><a href={PROFILE.github} target="_blank" rel="noreferrer noopener" className="link">GitHub</a></li>
          <li><a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" className="link">LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  );
}
