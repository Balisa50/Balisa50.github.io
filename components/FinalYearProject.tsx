import { Lock } from "lucide-react";

/**
 * The final-year project, shown on its own rather than counted with the
 * personal projects: it is degree work, it is not finished, and it has no
 * results to report yet. Everything below describes the design as it stands in
 * the repository. No performance figure is quoted, because none is final.
 */
const POINTS = [
  "Splits the data by time into development, validation and later out-of-time windows, and fits every preprocessing step on development data only, so nothing from the future leaks into training.",
  "Compares five model families, from a weight-of-evidence logistic regression to LightGBM. Calibration and the decision threshold are chosen on validation data, then the frozen model is tested out of time.",
  "Reports ranking, calibration and stability together, with bootstrap intervals, and refuses to issue a decision when required evidence is missing.",
  "Seven synthetic datasets with known faults (leakage, shifts in the population or the default rate, concept drift, missing data) check that each diagnostic catches the fault it is designed for."
];

export function FinalYearProject() {
  return (
    <section
      aria-labelledby="fyp-heading"
      className="mx-auto w-full max-w-shell px-6 pt-28 sm:px-10 sm:pt-36"
    >
      <div className="border-b border-border pb-16">
        <p className="label">Final-year project · KNUST · in progress</p>
        <h1 id="fyp-heading" className="display mt-4 text-[clamp(2rem,4.5vw,3.25rem)]">
          Model Validation Engine
        </h1>
        <p className="measure mt-5 text-[1.0625rem] leading-[1.75] text-text">
          A pipeline for deciding whether a credit-risk model can be trusted
          before it is used. It is built around one rule: the model is judged on
          loans from a later period than the ones it learned from, because that
          is how it will be used. The case study uses LendingClub loan data.
        </p>
        <ul className="measure mt-6 space-y-3">
          {POINTS.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-text-secondary">
              <span aria-hidden="true" className="mt-[0.75em] h-px w-3 shrink-0 bg-accent" />
              {p}
            </li>
          ))}
        </ul>
        <p className="mt-6 inline-flex items-center gap-2 text-[13px] text-text-secondary">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Code private until the project is assessed. Results will be added once final.
        </p>
      </div>
    </section>
  );
}
