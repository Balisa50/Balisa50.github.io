/**
 * Two drawings for the Balisa case study, placed by hand.
 *
 * Mermaid decides the layout itself, and for these two it came out either too
 * small to read or with lines running through each other. They are plain SVG in
 * the same colours, so they need no script and are there on first paint.
 */

type Tone = "plain" | "mine" | "ends";

function Box({ x, y, w, h = 50, lines, tone = "plain", head }: { x: number; y: number; w: number; h?: number; lines: string[]; tone?: Tone; head?: boolean }) {
  const look = { plain: ["#141414", "#4a4a4a"], mine: ["#2a2214", "#e9be72"], ends: ["#000000", "#8a8a8a"] }[tone];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={tone === "ends" ? h / 2 : 12} fill={look[0]} stroke={look[1]} />
      {lines.map((t, i) => (
        <text key={t} x={x + w / 2} y={y + h / 2 + 4.5 + (i - (lines.length - 1) / 2) * 16} textAnchor="middle" fontSize="13" fontWeight={i === 0 && head ? 600 : 400} fill="#f2f2f2">
          {t}
        </text>
      ))}
    </g>
  );
}

function Line({ d, both }: { d: string; both?: boolean }) {
  return <path d={d} fill="none" stroke="#a8a8a8" strokeWidth="1.2" markerEnd="url(#tip)" markerStart={both ? "url(#tip)" : undefined} />;
}

function Note({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} fontSize="12" fill="#b8b8b8">
      {children}
    </text>
  );
}

function Sheet({ w, h, title, children }: { w: number; h: number; title: string; children: React.ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={title} className="block h-auto w-full min-w-[560px]" style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif" }}>
      <defs>
        <marker id="tip" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0.5 8 4 0 7.5z" fill="#a8a8a8" />
        </marker>
      </defs>
      {children}
    </svg>
  );
}

export function BalisaArchitecture() {
  return (
    <Sheet w={720} h={440} title="I speak; the wake word on my laptop opens the voice model; its suggestion passes a gate before any tool or long job runs; a check reads the window again and reports back.">
      <rect x="140" y="14" width="572" height="92" rx="16" fill="#0a0a0a" stroke="#4a4a4a" strokeDasharray="4 4" />
      <Note x={393} y={98}>Free model tiers</Note>
      <rect x="118" y="170" width="594" height="262" rx="16" fill="#0a0a0a" stroke="#4a4a4a" strokeDasharray="4 4" />
      <Note x={128} y={424}>On my laptop</Note>

      <Line d="M150 52H48V210" />
      <Note x={56} y={134}>answers</Note>
      <Line d="M88 232H138" />
      <Line d="M205 204V80" />
      <Note x={212} y={134}>my words</Note>
      <Line d="M305 52H385V204" />
      <Note x={393} y={134}>suggests an action</Note>
      <Line d="M330 330V296H290V80" />
      <Note x={298} y={132}>what really</Note>
      <Note x={298} y={147}>happened</Note>
      <Line d="M600 188V80" both />
      <Note x={608} y={134}>next steps</Note>
      <Line d="M460 232H493" />
      <Line d="M495 357H462" />
      <Line d="M310 357H272" />

      <Box x={8} y={212} w={80} h={40} lines={["Me"]} tone="ends" />
      <Box x={150} y={28} w={155} lines={["Voice model"]} />
      <Box x={520} y={28} w={160} lines={["Planning model"]} />
      <Box x={140} y={206} w={130} h={54} lines={["Wake word,", "voice check"]} />
      <Box x={310} y={206} w={150} h={54} lines={["Gate", "Allowed? My yes?"]} tone="mine" head />
      <rect x="495" y="190" width="205" height="212" rx="16" fill="#000000" stroke="#4a4a4a" />
      <Box x={515} y={208} w={165} h={54} lines={["Long job, in a", "window of its own"]} />
      <Box x={515} y={308} w={165} h={76} lines={["Tools", "files, windows, mail,", "sound, video"]} head />
      <Box x={310} y={330} w={150} h={54} lines={["Check", "Read it again"]} tone="mine" head />
      <Box x={140} y={330} w={130} h={54} lines={["Task ledger,", "memory"]} />
    </Sheet>
  );
}

const DRAWN = { "balisa-architecture": BalisaArchitecture };
export type DrawnName = keyof typeof DRAWN;

export function Drawn({ name, caption }: { name: DrawnName; caption: string }) {
  const Picture = DRAWN[name];
  return (
    <figure className="my-8">
      <div className="mermaid-scroll overflow-x-auto rounded-[24px] border border-rule bg-surface px-4 py-6" tabIndex={0}>
        <Picture />
      </div>
      <figcaption className="mt-3 text-[13px] leading-relaxed text-text-secondary">
        {caption}
        <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.09em] text-text-faint sm:hidden">
          Drag sideways if it runs past the edge
        </span>
      </figcaption>
    </figure>
  );
}
