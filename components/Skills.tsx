import Link from "next/link";

/**
 * What I can do, said as what I did with it. Each line names the tool, the job
 * it had and the project where that can be checked. No tool is listed that
 * does not appear in one of them.
 */
const ROWS: [string, string, string, string][] = [
  ["Bayesian modelling", "PyMC, to fit a Lee-Carter mortality model and carry its uncertainty into the forecast.", "The Gambia 2074", "/case-studies/gambia-population-projection/"],
  ["Statistical computing", "Python and R. NumPy and Pandas for a cohort engine that runs 1,000 futures at once.", "The Gambia 2074", "/research/gambia-2074/"],
  ["Survival and risk", "lifelines for the Cox model, my own code for the life table, the pricing and the simulation.", "Life Insurance Risk Model", "/work/"],
  ["Machine learning", "PyTorch, to write a conditional tabular GAN from its paper and train it on a CPU.", "NOVA", "/case-studies/nova/"],
  ["Model validation", "Time-based splits, calibration, bootstrap intervals, and tests with faults planted on purpose.", "Final-year project", "/work/#validation-engine"],
  ["Research design", "Leaving out one country at a time, and a separate probe to measure what the network still knows.", "Cough-audio paper", "/papers/#site-invariant-cough-screening"],
  ["Language models", "Retrieval, and a checker written in ordinary code that drops any claim it cannot find in the source.", "Gambia Legal Aid", "/case-studies/gambia-legal-aid/"],
  ["Data engineering", "Reconciling two conflicting transcriptions to an official total, then publishing through a two-source rule.", "The Gambia Votes", "/case-studies/election-night/"],
  ["Services and interfaces", "FastAPI behind the model; TypeScript, Next.js and WebGL in front of it, including this site.", "AYAT", "/case-studies/ayat/"]
];

export function Skills() {
  return (
    <section id="skills" data-room="ink" aria-labelledby="skills-heading" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-10 sm:py-28">
        <h2 id="skills-heading" className="display text-[clamp(3.195rem,7.1vw,6.39rem)]">What I have used, and for what</h2>
        <ul className="mt-12 border-t border-ink">
          {ROWS.map(([name, use, where, href]) => (
            <li key={name} className="grid grid-cols-1 gap-x-10 gap-y-1 border-b border-rule py-5 md:grid-cols-[15rem_1fr_15rem]">
              <h3 className="ui text-[1.1875rem] font-medium text-ink">{name}</h3>
              <p className="max-w-[58ch] text-[1.0625rem] leading-[1.5] text-text-secondary">{use}</p>
              <p className="md:text-right"><Link href={href} className="ui text-[1rem] font-medium text-ink underline decoration-1 underline-offset-4 hover:text-ink">{where}</Link></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
