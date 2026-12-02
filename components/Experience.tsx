import { EXPERIENCE, type Experience as Entry } from "@/lib/projects";

/**
 * The record, split in two.
 *
 * Self-directed work used to sit at the top of one timeline, styled exactly
 * like a job, which is the first thing a careful reader would hold against it.
 * Paid and contracted work is listed first under its own heading; the
 * independent research and engineering follows under a heading that says what
 * it is.
 */
function Row({ exp }: { exp: Entry }) {
  return (
    <li className="grid grid-cols-1 gap-x-12 gap-y-2 border-t border-rule py-8 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <p className="font-mono text-[12px] uppercase tracking-wider text-text-secondary">
          {exp.period}
        </p>
        {exp.location && (
          <p className="mt-1 text-[13px] text-text-secondary">{exp.location}</p>
        )}
      </div>
      <div className="lg:col-span-8">
        <h3 className="text-[18px] font-semibold leading-snug text-ink">
          {exp.role}
          <span className="font-normal text-text-secondary"> · {exp.company}</span>
        </h3>
        <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-text-secondary">
          {exp.bullets.map((b, idx) => (
            <li key={idx} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.7em] h-px w-3 shrink-0 bg-rule-strong" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export function Experience() {
  const independent = EXPERIENCE.filter((e) => e.company === "Self-directed");
  const work = EXPERIENCE.filter((e) => e.company !== "Self-directed");

  return (
    <section
      id="experience"
      className="mx-auto w-full max-w-shell scroll-mt-20 border-t border-border px-6 py-20 sm:px-10"
      aria-labelledby="experience-heading"
    >
      <p className="label">Record</p>
      <h2 id="experience-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
        Experience
      </h2>

      <h3 className="mt-12 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
        Work and contracts
      </h3>
      <ol className="mt-4">
        {work.map((exp, i) => (
          <Row key={`${exp.company}-${i}`} exp={exp} />
        ))}
      </ol>

      {independent.length > 0 && (
        <>
          <h3 className="mt-14 text-[13px] font-semibold uppercase tracking-[0.08em] text-text">
            Independent research and engineering
          </h3>
          <ol className="mt-4">
            {independent.map((exp, i) => (
              <Row key={`${exp.company}-${i}`} exp={exp} />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
