"use client";

import { usePathname } from "next/navigation";

/** Keyed by address, so it plays on every page change and never blocks a click. */
export function Curtain() {
  return (
    <span key={usePathname()} className="curtain no-print" aria-hidden="true">
      <i />
      <i />
      <b />
    </span>
  );
}
