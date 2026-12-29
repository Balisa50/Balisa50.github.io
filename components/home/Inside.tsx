"use client";

import { useEffect, useState, type RefObject } from "react";
import { COUNT, MOST, type Engine } from "./Aura";

const VIEWS: [Engine["view"], string, string][] = [
  [0, "Finished", "The photograph, the moving light and the red edge together."],
  [1, "Light only", "The same light with the photograph taken away. It follows your pointer."],
  [2, "Directions", "Which way each part of the face points, worked out from one flat photo. This is what lets it be lit."]
];

/** The opening picture with its cover off: live numbers, and controls that change the real thing. */
export function Inside({ engine, onClose }: { engine: RefObject<Engine>; onClose: () => void }) {
  const [fps, setFps] = useState(0);
  const [view, setView] = useState<Engine["view"]>(0);
  const [points, setPoints] = useState(COUNT);

  useEffect(() => {
    const id = setInterval(() => setFps(engine.current.fps), 500);
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", key);
    const e = engine.current;
    return () => {
      clearInterval(id);
      removeEventListener("keydown", key);
      e.view = 0;
      e.points = COUNT;
    };
  }, [engine, onClose]);

  return (
    <aside aria-label="How the opening picture works" className="absolute inset-x-0 bottom-0 z-30 max-h-[62%] overflow-y-auto border-t-[3px] border-red bg-background p-5 sm:inset-x-auto sm:bottom-auto sm:right-10 sm:top-24 sm:max-h-[calc(100%-8rem)] sm:w-[23.5rem] sm:border-l-[3px] sm:border-t-0 sm:p-7">
      <div className="flex items-start justify-between gap-6">
        <h2 className="display text-[2.5rem]">Look inside</h2>
        <button type="button" autoFocus onClick={onClose} className="min-h-11 text-[1rem] font-medium text-text-secondary hover:text-ink">Close</button>
      </div>
      <dl className="mt-4 grid grid-cols-[1fr_1.35fr_0.8fr] gap-4 border-y border-rule py-4">
        {[
          [String(fps || "–"), "frames a second"],
          [points.toLocaleString("en"), "moving points"],
          ["2", "draw calls"]
        ].map(([v, k]) => (
          <div key={k} className="flex flex-col-reverse justify-end">
            <dt className="mt-1 text-[0.875rem] leading-tight text-text-secondary">{k}</dt>
            <dd className="display text-[2.5rem]">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex" role="group" aria-label="View">
        {VIEWS.map(([v, name]) => (
          <button key={v} type="button" aria-pressed={view === v} className="seg flex-1 !px-2" onClick={() => { setView(v); engine.current.view = v; }}>{name}</button>
        ))}
      </div>
      <p className="mt-3 min-h-[4.2em] text-[1rem] leading-[1.4] text-text-secondary" aria-live="polite">{VIEWS[view][2]}</p>
      <label htmlFor="crowd" className="mt-3 block text-[1rem] text-text">How many can your machine carry?</label>
      <input id="crowd" type="range" min={4000} max={MOST} step={4000} value={points} onChange={(e) => { const n = Number(e.target.value); setPoints(n); engine.current.points = n; }} className="range" />
      <p className="mt-2 border-t border-rule pt-4 text-[1rem] leading-[1.45] text-text-secondary">
        Each point leaves the 2024 census on one of 1,000 futures my projection simulated. The movement is worked out on
        your graphics card. The shaders are written by hand, with no 3D library, and the picture and its data come to 275 KB.
      </p>
      <a href="https://github.com/Balisa50/Balisa50.github.io/blob/main/components/home/Aura.tsx" target="_blank" rel="noreferrer noopener" className="link mt-1">Read the code</a>
    </aside>
  );
}
