"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, ViewTransition } from "react";
import { LINKS } from "@/lib/links";
import { PROFILE } from "@/lib/projects";

/** Case studies belong to Work and the article to Research, so the menu always shows where you are. */
const inSection = (path: string, href: string) =>
  path === href || (href === "/work" && path.startsWith("/case-studies")) || (href === "/papers" && path.startsWith("/research"));

const normalise = (p: string) => (p !== "/" && p.endsWith("/") ? p.slice(0, -1) : p);

/**
 * One bar for every width. The line under the active link is a single shared
 * element, so on a page change it slides from the old link to the new one.
 * On a phone the links open as a full sheet with type large enough to hit.
 */
export function Nav() {
  const current = normalise(usePathname() || "/");
  const [open, setOpen] = useState(false);
  // Pages that open with a picture run it up behind the bar.
  const home = ["/", "/about", "/contact"].includes(current);
  const [solid, setSolid] = useState(false);

  // There the bar is clear, and turns solid when the next section reaches it.
  useEffect(() => {
    const papers = home ? document.querySelector(".open ~ section, .lit ~ section") : null;
    if (!papers) return setSolid(false);
    const io = new IntersectionObserver(([e]) => setSolid(e.isIntersecting), { rootMargin: "1000000px 0px -85% 0px" });
    io.observe(papers);
    return () => io.disconnect();
  }, [home, current]);

  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", close);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header data-open={open} data-solid={solid} className={`sticky top-0 z-50 bg-background ${home ? "home-nav" : ""}`}>
      <nav aria-label="Primary" className="mx-auto flex h-16 w-full max-w-shell items-center justify-between px-5 sm:px-[4vw]">
        {/* Home already shows my name in full, so here it is only the way back. */}
        {current !== "/" && (
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center text-[1.0625rem] font-medium tracking-[-0.02em] text-ink"
          >
            {PROFILE.fullName}
          </Link>
        )}

        <ul className="ml-auto hidden items-center gap-9 md:flex">
          {LINKS.map((l) => {
            const active = inSection(current, l.href);
            return (
              <li key={l.href} className="relative">
                <Link
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`ui flex min-h-11 items-center text-[1rem] font-medium transition-colors hover:text-ink ${
                    active ? "text-ink" : "text-text-secondary"
                  }`}
                >
                  {l.label}
                </Link>
                {active && (
                  <ViewTransition name="nav-mark" share="morph" default="none">
                    <span className="absolute inset-x-0 bottom-1 h-[3px] rounded-full bg-here" />
                  </ViewTransition>
                )}
              </li>
            );
          })}
          <li>
            <a
              href={PROFILE.cv}
              download
              className="ui flex min-h-11 items-center text-[1rem] font-medium text-text-secondary transition-colors hover:text-ink"
            >
              CV
            </a>
          </li>
        </ul>

        <button
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((v) => !v)}
          className="ui ml-auto min-h-11 px-1 text-[1.0625rem] font-medium text-ink md:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </nav>
      <span className="progress" aria-hidden="true" />

      <div
        id="menu"
        data-room="ink"
        inert={!open}
        className={`absolute inset-x-0 top-full h-[calc(100dvh-4rem)] overflow-y-auto transition-[clip-path] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="flex flex-col px-5 pt-6">
          {LINKS.map((l) => (
            <li key={l.href} className="border-b border-rule">
              <Link
                href={l.href}
                onClick={() => setOpen(false)}
                aria-current={inSection(current, l.href) ? "page" : undefined}
                className="display flex items-center justify-between py-5 text-[2.5rem]"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-x-7 px-5 py-6">
          <a href={PROFILE.cv} download className="link">Download the CV</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer noopener" className="link">GitHub</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener" className="link">LinkedIn</a>
        </div>
      </div>
    </header>
  );
}
