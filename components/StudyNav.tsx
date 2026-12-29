"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/** Follows the reader: the project's name, the sections, and how far through they are. */
export function StudyNav({ title, stops }: { title: string; stops: [string, string][] }) {
  const [on, setOn] = useState(stops[0][0]);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-30% 0px -65% 0px" });
    stops.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [stops]);

  // On a phone the bar scrolls sideways; keep the current section in view.
  useEffect(() => {
    const ul = list.current;
    const a = ul?.querySelector<HTMLElement>(`[href="#${on}"]`);
    if (ul && a) ul.scrollTo({ left: a.offsetLeft - ul.clientWidth / 2 + a.clientWidth / 2, behavior: "smooth" });
  }, [on]);

  return (
    <nav aria-label="Sections" data-room="ink" className="sticky top-0 z-40">
      <div className="mx-auto flex h-14 w-full max-w-shell items-center gap-8 px-5 sm:px-10">
        <Link href="/work" className="flex min-h-11 items-center whitespace-nowrap text-[1rem] text-text-secondary transition-colors hover:text-ink">All work</Link>
        <a href="#top" className="ui hidden whitespace-nowrap text-[1rem] font-medium text-ink lg:block">{title}</a>
        <ul ref={list} className="relative flex flex-1 gap-6 overflow-x-auto lg:justify-end">
          {stops.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={on === id ? "location" : undefined}
                className={`ui flex h-14 items-center whitespace-nowrap border-b-[3px] pt-[3px] text-[1rem] font-medium transition-colors ${on === id ? "border-red text-ink" : "border-transparent text-text-secondary hover:text-ink"}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
