import { Room } from "./home/RoomParts";

/**
 * The final-year project. Degree work, unfinished, so it describes the design
 * in the repository and quotes no result.
 */
const STEPS: [string, string, number, string][] = [
  ["Development", "Every preprocessing step is fitted here only, so nothing from the future leaks into training. Five model families are compared, from a weight-of-evidence logistic regression to LightGBM.", 60, "bg-rule-strong"],
  ["Validation", "Calibration and the decision threshold are chosen here, then the model is frozen.", 20, "bg-elsewhere"],
  ["Out of time", "The frozen model is tested once on later loans.", 20, "bg-here"]
];

export function FinalYearProject() {
  return (
    <Room id="validation-engine" room="ink">
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Final-year project at KNUST, in progress</p>
          <h3 className="display mt-4 text-[clamp(2.34rem,4.93vw,4.47rem)]">Model Validation Engine</h3>
        </div>
        <p className="prose-body text-text-secondary lg:col-span-5 lg:pt-10">
          A pipeline for deciding whether a credit-risk model can be trusted before it is used. It is built around one
          rule: the model is judged on loans from a later period than the ones it learned from, because that is how it
          will be used. The case study uses LendingClub loan data.
        </p>
      </div>
      <ol className="mt-14 grid grid-cols-1 gap-y-8 md:grid-cols-[60fr_20fr_20fr] md:gap-y-0">
        {STEPS.map(([name, text, share, bar]) => (
          <li key={name} className="md:pr-8">
            <div className={`h-4 rounded-full ${bar}`} />
            <p className="ui mt-4 text-[1.25rem] font-semibold text-ink">{name}<span className="data ml-3 text-[1rem] font-normal text-text-faint">{share}%</span></p>
            <p className="mt-1 max-w-[42ch] text-[1.0625rem] leading-[1.5] text-text-secondary">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-6 border-t border-rule pt-8 text-[1.0625rem] leading-[1.5] text-text-secondary md:grid-cols-3">
        <p>It reports ranking, calibration and stability together, with bootstrap intervals, and refuses to issue a decision when required evidence is missing.</p>
        <p>Seven synthetic datasets with known faults (leakage, shifts in the population or the default rate, concept drift, missing data) check that each diagnostic catches the fault it is designed for.</p>
        <p>The 60/20/20 split is a target, since no date is ever cut in half. Code private until the project is assessed. Results will be added once final.</p>
      </div>
    </Room>
  );
}
