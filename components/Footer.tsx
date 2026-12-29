"use client";

import { usePathname } from "next/navigation";
import { PROFILE } from "@/lib/projects";

/** The address lives on the Contact page only. */
export function Footer() {
  if (usePathname().startsWith("/contact")) return null;
  return (
    <footer className="home-end">
      <p>
        <a href={PROFILE.github} target="_blank" rel="noreferrer noopener">GitHub</a>
        <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">LinkedIn</a>
      </p>
    </footer>
  );
}
