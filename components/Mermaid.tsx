"use client";

import { useEffect, useId, useRef, useState } from "react";

/**
 * A Mermaid diagram, rendered in the browser.
 *
 * Mermaid is around a megabyte, and this site is a static export where most
 * visitors never open a case study. So it is imported inside the effect rather
 * than at the top of the file: the chunk is fetched the first time a diagram
 * actually mounts, and the home page never pays for it.
 *
 * Rendering can fail. A syntax slip in one chart should cost that one diagram,
 * not the page, so a failure hides the figure and leaves the prose intact.
 * Nothing here renders untrusted input; the charts are in lib/architecture.ts.
 */
export function Mermaid({ chart, caption }: { chart: string; caption?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");

  // useId gives a stable id per instance. Mermaid needs one, and a shared id
  // makes two diagrams on the same page overwrite each other.
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;

        mermaid.initialize({
          startOnLoad: false,
          // Matches the site: black, white and one gold.
          theme: "base",
          themeVariables: {
            background: "#111111",
            primaryColor: "#1a1a1a",
            primaryTextColor: "#f2f2f2",
            primaryBorderColor: "#4a4a4a",
            lineColor: "#a8a8a8",
            secondaryColor: "#2a2214",
            tertiaryColor: "#111111",
            fontFamily: "var(--font-display), system-ui, sans-serif",
            fontSize: "14px",
            clusterBkg: "#0a0a0a",
            clusterBorder: "#4a4a4a",
            actorBkg: "#1a1a1a",
            actorBorder: "#4a4a4a",
            actorTextColor: "#f2f2f2",
            actorLineColor: "#4a4a4a",
            signalColor: "#a8a8a8",
            signalTextColor: "#f2f2f2",
            labelBoxBkgColor: "#2a2214",
            labelBoxBorderColor: "#e9be72",
            sequenceNumberColor: "#000000",
            labelTextColor: "#f2f2f2",
            loopTextColor: "#f2f2f2"
          },
          flowchart: { curve: "basis", nodeSpacing: 40, rankSpacing: 55, padding: 12 },
          // The charts are ours, but strict is the right default and costs
          // nothing here: no chart needs to emit raw HTML.
          securityLevel: "strict"
        });

        const { svg } = await mermaid.render(id, chart);
        if (cancelled || !ref.current) return;
        ref.current.innerHTML = svg;
        setState("ready");
      } catch {
        if (!cancelled) setState("failed");
      }
    })();

    return () => {
      cancelled = true;
      // Mermaid leaves a measuring node behind when a render is interrupted,
      // which Strict Mode's double effect makes routine in development.
      document.getElementById(`d${id}`)?.remove();
    };
  }, [chart, id]);

  if (state === "failed") return null;

  return (
    <figure className="my-8">
      <div
        className="mermaid-scroll rounded-[24px] border border-rule bg-surface px-4 py-6"
        // Hidden scrollbars are a site-wide rule, so a wide diagram still
        // scrolls, it just does not advertise it. The caption says so instead.
        style={{ overflowX: "auto" }}
      >
        <div
          ref={ref}
          className="min-w-max"
          style={{
            minHeight: state === "pending" ? "120px" : undefined,
            // A sequence diagram shrinks to the column, which on a phone is too small to read.
            minWidth: chart.startsWith("sequenceDiagram") ? "560px" : undefined
          }}
        />
      </div>
      {caption && (
        <figcaption className="mt-3 text-[1rem] leading-[1.5] text-text-faint">
          {caption}
          <span className="mt-1 block sm:hidden">Drag sideways if it runs past the edge.</span>
        </figcaption>
      )}
    </figure>
  );
}
