import { ROOMS } from "@/lib/rooms";

export function RoomQuestion({ slug }: { slug: string }) {
  return <p className="max-w-[27em] text-[clamp(1.375rem,2.5vw,2.25rem)] font-medium leading-[1.28] tracking-[-0.03em] text-ink">{ROOMS[slug].question}</p>;
}

/** Approach, result, limit, tools: same four, same order, in every room. */
export function RoomFacts({ slug, columns = 4 }: { slug: string; columns?: 2 | 4 }) {
  const r = ROOMS[slug];
  const rows: [string, string][] = [
    ["How it works", r.approach],
    ["What came out", r.result],
    ["Where it falls short", r.limit],
    ["Built with", r.tools]
  ];
  return (
    <dl className={`grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 ${columns === 4 ? "xl:grid-cols-[1.15fr_1fr_1.1fr_0.7fr]" : ""}`}>
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt className="border-t border-rule-strong pt-4 text-[1rem] font-medium text-ink">{k}</dt>
          <dd className="mt-2 text-[1rem] leading-[1.55] text-text-secondary">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Room({
  id,
  room,
  children,
  className = ""
}: {
  id: string;
  room: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} data-room={room} className={`relative scroll-mt-16 ${className}`}>
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-10 sm:py-28">{children}</div>
    </section>
  );
}
