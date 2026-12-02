import { EDUCATION } from "@/lib/projects";

export function Education() {
  if (EDUCATION.length === 0) return null;

  return (
    <section
      id="education"
      className="mx-auto w-full max-w-shell scroll-mt-20 border-t border-border px-6 py-20 sm:px-10"
      aria-labelledby="education-heading"
    >
      <p className="label">Study</p>
      <h2 id="education-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
        Education
      </h2>

      <ol className="mt-10">
        {EDUCATION.map((ed, i) => (
          <li
            key={`${ed.institution}-${i}`}
            className="grid grid-cols-1 gap-x-12 gap-y-2 border-t border-rule py-8 lg:grid-cols-12"
          >
            <div className="lg:col-span-4">
              <p className="font-mono text-[12px] uppercase tracking-wider text-text-secondary">
                {ed.period}
              </p>
              <p className="mt-1 text-[13px] text-text-secondary">{ed.location}</p>
            </div>
            <div className="lg:col-span-8">
              <h3 className="text-[18px] font-semibold leading-snug text-ink">
                {ed.degree} {ed.field}
              </h3>
              <p className="mt-1 text-[15px] text-text-secondary">{ed.institution}</p>
              {ed.standing && (
                <p className="mt-1 text-[15px] text-text">{ed.standing}</p>
              )}
              <p className="mt-1 text-[15px] text-text-secondary">
                Mastercard Foundation Scholar
              </p>
              {ed.coursework && ed.coursework.length > 0 && (
                <p className="mt-4 text-[14px] leading-relaxed text-text-secondary">
                  <span className="label mr-2">Coursework</span>
                  {ed.coursework.join(" · ")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
