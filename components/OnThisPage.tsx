"use client";

import { useEffect, useState } from "react";

/** The sections of a long page, with the one being read marked. */
export function OnThisPage({ stops }: { stops: [string, string][] }) {
  const [on, setOn] = useState("");
  useEffect(() => {
    let wait = 0;
    const look = () => {
      wait = 0;
      const line = innerHeight * 0.35;
      setOn(stops.reduce((last, [id]) => ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < line ? id : last), ""));
    };
    const moved = () => { wait ||= requestAnimationFrame(look); };
    look();
    addEventListener("scroll", moved, { passive: true });
    return () => { removeEventListener("scroll", moved); cancelAnimationFrame(wait); };
  }, [stops]);
  return (
    <nav aria-label="On this page" className="stops">
      <ul>
        {stops.map(([id, label]) => (
          <li key={id}><a href={`#${id}`} aria-current={on === id ? "location" : undefined}>{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}
