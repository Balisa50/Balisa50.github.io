"use client";

import { useEffect, useRef, useState } from "react";

/** Runs a clock from 0 to 1 the first time the figure is seen, and again on request. It sits at 1 without motion. */
export function usePlay(ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(1);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || (!turn && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    let raf = 0;
    const run = () => {
      const t0 = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, Math.max(0, (now - t0) / ms));
        setT(k);
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      run();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ms, turn]);
  return { ref, t, again: () => setTurn((n) => n + 1) };
}
