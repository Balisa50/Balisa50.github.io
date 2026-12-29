"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Marks anything with data-in once it has been on screen, on every page. */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      seen.unobserve(e.target);
    }), { threshold: 0.15 });
    document.querySelectorAll("[data-in]").forEach((x) => seen.observe(x));
    return () => seen.disconnect();
  }, [path]);
  return null;
}
