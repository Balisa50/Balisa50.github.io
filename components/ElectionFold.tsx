"use client";

/**
 * Opens the election dashboard inside its case study. The dashboard
 * is a separate chunk, so the page stays light until someone asks for it.
 * A link to #election opens it directly.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { FEED_PATH, acceptedSheets, type Feed } from "@/lib/gambia2026";
import { phase2026, type Phase } from "@/lib/elections";

const ElectionNight = dynamic(() => import("./ElectionNight").then((m) => m.ElectionNight), {
  ssr: false,
  loading: () => <div className="h-[60vh] animate-pulse rounded-3xl bg-surface" aria-label="Loading the dashboard" />
});

export function ElectionFold() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [settled, setSettled] = useState(false);
  const [phase, setPhase] = useState<Phase>("declared");
  const [declared, setDeclared] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  const toggle = (next: boolean) => {
    if (next) setMounted(true);
    setSettled(false);
    setOpen(next);
  };

  // A shared link to #election arrives open.
  useEffect(() => {
    if (location.hash === "#election") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true);
      setOpen(true);
    }
  }, []);

  // The button's wording follows the same feed as the dashboard.
  useEffect(() => {
    let stop = false;
    fetch(FEED_PATH)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((feed: Feed) => {
        if (stop) return;
        setPhase(phase2026(feed));
        setDeclared(acceptedSheets(feed).size);
      })
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, []);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="election-panel"
        onClick={() => toggle(!open)}
        className="group flex w-full items-center justify-between gap-6 rounded-[24px] bg-here px-5 py-5 text-left text-background transition-colors hover:bg-ink sm:px-7 sm:py-6"
      >
        <span className="ui text-[clamp(1.125rem,2vw,1.625rem)] font-semibold leading-tight">
          {open ? "Close the dashboard" : phase === "counting" ? `Open the live dashboard, ${declared} of 53 in` : "Open the dashboard and replay either count"}
        </span>
        <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" className={`shrink-0 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "rotate-45" : ""}`}>
          <path d="M13 3v20M3 13h20" stroke="currentColor" strokeWidth="2.5" />
        </svg>
      </button>

      <div
        id="election-panel"
        ref={panel}
        role="region"
        aria-label="Election dashboard"
        className="grid grid-cols-1 transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        onTransitionEnd={(e) => {
          if (e.target === panel.current) setSettled(open);
        }}
      >
        <div className={settled && open ? "overflow-visible" : "overflow-hidden"} inert={!open}>
          <div className={`pt-8 transition-opacity duration-700 ${open ? "opacity-100" : "opacity-0"}`}>{mounted && <ElectionNight embedded />}</div>
        </div>
      </div>
    </div>
  );
}
