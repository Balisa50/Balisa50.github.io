import { PROJECTS } from "@/lib/projects";
import { PAPERS } from "@/lib/papers";

/**
 * Honest counts only, derived from the data rather than typed in.
 *
 * The "100% open source" stat that used to sit here was untrue: several linked
 * repositories are private. "Shipping since 2024" went too; it is startup
 * language and it told a reader nothing the counts do not. Papers lead because
 * they are the rarest thing on the page for an undergraduate.
 */
export function Metrics() {
  const live = PROJECTS.filter((p) => p.status === "live").length;
  const inDev = PROJECTS.filter((p) => p.status !== "live").length;

  const items: { value: string; label: string }[] = [
    { value: String(PAPERS.length), label: "Working papers" },
    { value: String(live), label: "Projects live" },
    { value: String(inDev), label: "In development" }
  ];

  return (
    <section
      aria-label="Summary"
      className="mx-auto w-full max-w-shell px-6 sm:px-10 border-y border-border py-6"
    >
      <ul className="flex flex-wrap gap-x-12 gap-y-4">
        {items.map((it) => (
          <li key={it.label} className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-semibold tabular-nums text-text">
              {it.value}
            </span>
            <span className="text-sm text-text-secondary">{it.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
