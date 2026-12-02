"use client";

import Link from "next/link";
import { PROFILE } from "@/lib/projects";

/**
 * Mobile-only wordmark. The top nav is desktop-only, but the site still
 * needs a way home on a phone, and the wordmark is the convention.
 * No links, no burger, no theme toggle: five tabs at the bottom handle
 * navigation, so this is purely the mark.
 */
export function MobileWordmark() {
  return (
    <div className="fixed left-3 top-4 z-40 md:hidden">
      <Link
        href="/"
        className="inline-flex items-center rounded-full bg-background/95 px-3 py-1 font-serif text-[17px] tracking-tight text-ink"
      >
        {PROFILE.fullName}
      </Link>
    </div>
  );
}
