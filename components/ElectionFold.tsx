"use client";

/**
 * The election system on the home page, folded: a heading, one line on what
 * it is, and its live status. Opening it loads the dashboard (a separate
 * chunk, so the home page stays light) and unfolds it. A link to #election
 * opens it directly.
 */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FEED_PATH, type Feed } from "@/lib/gambia2026";
import { NEXT_ELECTION, phase2026, type Phase } from "@/lib/elections";
import { acceptedSheets } from "@/lib/gambia2026";

const ElectionNight = dynamic(() => import("./ElectionNight").then((m) => m.ElectionNight), {
  ssr: false,
  loading: () => <div className="h-[60vh] animate-pulse rounded-[12px] bg-surface" aria-label="Loading the dashboard" />
});

export function ElectionFold() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [settled, setSettled] = useState(false);
  const [phase, setPhase] = useState<Phase>("upcoming");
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

  // The status line reads the same feed as the dashboard, lightly.
  useEffect(() => {
    let stop = false;
    const poll = async () => {
      try {
        const r = await fetch(`${FEED_PATH}?t=${Date.now()}`, { cache: "no-store" });
        if (!r.ok) return;
        const feed = (await r.json()) as Feed;
        if (stop) return;
        setPhase(phase2026(feed));
        setDeclared(acceptedSheets(feed).size);
      } catch {
        /* the status line just keeps its last value */
      }
    };
    poll();
    const id = setInterval(poll, 60_000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);

  const status =
    phase === "counting"
      ? { dot: "animate-pulse bg-[#DC2626]", text: declared ? `Live now · ${declared} of 53 constituencies declared` : "Live now · counting, awaiting the first declaration" }
      : phase === "declared"
        ? { dot: "bg-ink", text: `2026 declared · the verdict is in · ${NEXT_ELECTION.label.replace("Next: ", "next: ")}` }
        : { dot: "bg-[#DC2626]", text: "Goes live on Saturday 5 December 2026 · the 2021 replay runs now" };

  return (
    <section id="election" aria-labelledby="election-fold-heading" className="mx-auto w-full max-w-[1320px] border-t border-border px-4 py-16 sm:px-8 sm:py-20">
      <div className="grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Live system · statistics</p>
          <h2 id="election-fold-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
            The Gambia votes
          </h2>
        </div>
        <div className="lg:col-span-5 lg:pt-10">
          <p className="text-[15px] leading-relaxed text-text-secondary">
            A results system for the Gambian presidential election. It validates each constituency declaration, cross-checks it
            against the register and the last election, reconciles everything to the national total, then reads what changed. It
            replays 2021 from real data, and runs live on 5 December 2026.
          </p>
          <Link href="/case-studies/election-night/" className="mt-3 inline-block text-[14px] text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink">
            How it was built
          </Link>
        </div>
      </div>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="election-panel"
        onClick={() => toggle(!open)}
        className="group mt-8 flex w-full items-center justify-between gap-4 rounded-[12px] border border-rule bg-white px-4 py-4 text-left transition-colors hover:border-ink sm:px-5"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span className={`h-2 w-2 shrink-0 rounded-full ${status.dot}`} aria-hidden="true" />
          <span className="min-w-0 text-[14px] text-ink">{status.text}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-[14px] font-medium text-ink">
          {open ? "Close" : "Open the dashboard"}
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            aria-hidden="true"
            className={`transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          >
            <path d="M3 5l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <div
        id="election-panel"
        ref={panel}
        role="region"
        aria-label="Election dashboard"
        className="grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        onTransitionEnd={(e) => {
          if (e.target === panel.current) setSettled(open);
        }}
      >
        <div className={settled && open ? "overflow-visible" : "overflow-hidden"} inert={!open}>
          <div
            className={`pt-6 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none ${
              open ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0"
            }`}
          >
            {mounted && <ElectionNight embedded />}
          </div>
        </div>
      </div>
    </section>
  );
}
