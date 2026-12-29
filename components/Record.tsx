import { CERTIFICATES, EDUCATION, EXPERIENCE } from "@/lib/projects";

interface Item {
  when: string;
  what: string;
  where: string;
  text?: string[];
}

/** Education, paid work, teaching, leadership. Self-directed work is named as such and comes last. */
export function Record() {
  const own = EXPERIENCE.filter((e) => e.company === "Self-directed");
  const paid = EXPERIENCE.filter((e) => e.company !== "Self-directed");
  const as = (e: (typeof EXPERIENCE)[number]): Item => ({ when: e.period, what: e.role, where: `${e.company}${e.location ? `, ${e.location}` : ""}`, text: e.bullets });
  const ed = EDUCATION[0];
  const groups: [string, Item[]][] = [
    ["Education", [{ when: ed.period, what: `${ed.degree} ${ed.field}`, where: `${ed.institution}, ${ed.location}`, text: ["Mastercard Foundation Scholar.", `Coursework: ${ed.coursework?.join(", ")}.`] }]],
    ["Work and teaching", paid.map(as)],
    ["Leadership", [
      { when: "2026 - present", what: "Vice President (Organising Secretary, 2025)", where: "GAMTECH, Gambian Students Association at KNUST", text: ["Help lead the executive committee and plan the year's events, including orientation for new Gambian students."] },
      { when: "In progress", what: "Technical lead, final-year project", where: "KNUST", text: ["Model Validation Engine, with a team."] }
    ]],
    ["On my own", own.map(as)]
  ];
  return (
    <section id="experience" data-room="ink" aria-labelledby="record-heading" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-[4vw] sm:py-28">
        <h2 id="record-heading" className="display text-[clamp(2.11rem,4.4vw,3.83rem)]">Record</h2>
        {groups.map(([g, items]) => (
          <div key={g} className="mt-12 grid grid-cols-1 gap-x-12 border-t border-rule-strong pt-4 lg:grid-cols-12">
            <h3 className="ui text-[1.1875rem] font-semibold text-ink lg:col-span-3">{g}</h3>
            <ul className="lg:col-span-9">
              {items.map((it) => (
                <li key={it.what} className="grid grid-cols-1 gap-x-10 gap-y-1 border-b border-rule py-6 first:pt-1 last:border-0 sm:grid-cols-[10rem_1fr]">
                  <p className="ui text-[1rem] text-text-faint">{it.when}</p>
                  <div>
                    <p className="ui text-[1.1875rem] font-semibold leading-snug text-ink">{it.what}</p>
                    <p className="ui text-[1rem] text-text-secondary">{it.where}</p>
                    {it.text?.map((t) => <p key={t} className="mt-2 max-w-[64ch] text-[1.0625rem] leading-[1.5] text-text-secondary">{t}</p>)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div id="certifications" className="mt-12 grid grid-cols-1 gap-x-12 border-t border-rule-strong pt-4 lg:grid-cols-12">
          <h3 className="ui text-[1.1875rem] font-semibold text-ink lg:col-span-3">Certificates</h3>
          <ul className="flex flex-wrap gap-x-8 lg:col-span-9">
            {CERTIFICATES.map((c) => (
              <li key={c.name}>
                <a href={encodeURI(c.credentialUrl!)} target="_blank" rel="noreferrer noopener" className="link">{c.name}, {c.issuer}, {c.date}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
