"use client";

import { useEffect, useRef, useState } from "react";

/** A recording of the running app. It plays while it is on screen, and can be stopped. */
export function Reel({ name, title }: { name: string; title: string }) {
  const video = useRef<HTMLVideoElement>(null), stopped = useRef(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    stopped.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stopped.current) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    // The still picture waits until the reader comes near it, so it never holds up the top of the page.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      v.poster = `/clips/${name}.jpg`;
      near.disconnect();
    }, { rootMargin: "1500px 0px" });
    if (document.readyState === "complete") near.observe(v);
    else addEventListener("load", () => near.observe(v), { once: true });
    return () => { io.disconnect(); near.disconnect(); };
  }, [name]);
  return (
    <>
      <video ref={video} src={`/clips/${name}.mp4`} width={1120} height={700} muted loop playsInline preload="none" aria-label={`Recording of ${title} being used`} onPlay={() => setOn(true)} onPause={() => setOn(false)} />
      <button type="button" className="reel-stop" aria-label={`${on ? "Pause" : "Play"} the recording of ${title}`} onClick={() => {
        const v = video.current!;
        stopped.current = !v.paused;
        if (v.paused) v.play().catch(() => {});
        else v.pause();
      }}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">{on ? <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /> : <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />}</svg>
      </button>
    </>
  );
}
