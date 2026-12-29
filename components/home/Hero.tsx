"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { PROFILE } from "@/lib/projects";
import { Aura, COUNT, type Engine } from "./Aura";
import { Inside } from "./Inside";

export function Hero() {
  const engine = useRef<Engine>({ points: COUNT, view: 0, fps: 0, running: false });
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <section aria-label="Introduction" className="relative -mt-16 h-[max(100svh,38rem)] overflow-hidden bg-background">
      <Aura engine={engine} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-background from-15% via-background/60 via-50% to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        <div className="mx-auto w-full max-w-shell px-5 pb-7 sm:px-10 sm:pb-9">
          <h1 className={`display arrive -mx-10 whitespace-nowrap text-center text-[17.6vw] transition-opacity duration-300 min-[1700px]:text-[18.7rem] ${open ? "!opacity-0" : ""}`}>
            {PROFILE.fullName}
          </h1>
          <div className="pointer-events-auto mt-4 flex flex-col justify-between gap-x-12 gap-y-3 sm:mt-5 lg:flex-row lg:items-end">
            <p className="max-w-[38rem] text-[clamp(1.0625rem,1.35vw,1.25rem)] leading-[1.42] text-text">
              Many of the models used to make decisions in West Africa were built on data from somewhere else. I ask
              whether they still hold here.
            </p>
            <div className="flex flex-wrap gap-x-7">
              <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="link motion-reduce:hidden">Look inside</button>
              <Link href="/work" className="link">See the work</Link>
            </div>
          </div>
        </div>
      </div>
      {open && <Inside engine={engine} onClose={close} />}
    </section>
  );
}
