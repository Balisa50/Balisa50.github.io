import { Room } from "./home/RoomParts";

/**
 * The final-year project. Degree work, unfinished, so it describes the design
 * in the repository and quotes no result.
 */
const STEPS: [string, string, number, string][] = [
  ["Development", "Fit every preprocessing step and five model families, from a scorecard-style logistic regression to LightGBM.", 60, "bg-rule-strong"],
  ["Validation", "Calibrate the probabilities, rank the models, choose one threshold. Then freeze everything.", 20, "bg-elsewhere"],
  ["Out of time", "Later loans, opened once. Nothing may be tuned after this.", 20, "bg-here"]
];

export function FinalYearProject() {
  return (
    <Room id="validation-engine" room="ink">
      <div className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Final-year project at KNUST, in progress</p>
          <h3 className="display settle mt-4 text-[clamp(3.55rem,7.952vw,7.455rem)]">Model Validation Engine</h3>
        </div>
        <p className="prose-body text-text-secondary lg:col-span-5 lg:pt-10">
          A pipeline for deciding whether a credit-risk model can be trusted before anyone uses it. One rule runs
          through it: the model is judged on loans made later than the ones it learned from, because that is how it
          will be used. The case study is LendingClub loan data.
        </p>
      </div>
      <ol className="mt-14 grid grid-cols-1 gap-y-8 md:grid-cols-[60fr_20fr_20fr] md:gap-y-0">
        {STEPS.map(([name, text, share, bar]) => (
          <li key={name} className="md:pr-8">
            <div className={`draw-x h-4 ${bar}`} />
            <p className="ui mt-4 text-[1.25rem] font-semibold text-ink">{name}<span className="data ml-3 text-[1rem] font-normal text-text-faint">{share}%</span></p>
            <p className="mt-1 max-w-[42ch] text-[1.0625rem] leading-[1.5] text-text-secondary">{text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-6 border-t border-rule pt-8 text-[1.0625rem] leading-[1.5] text-text-secondary md:grid-cols-3">
        <p>It reports ranking, calibration and stability together, with bootstrap intervals, and refuses to give a decision when evidence is missing.</p>
        <p>Seven datasets with planted faults, such as leakage or a shifted default rate, check that each test catches the fault it was built for.</p>
        <p>The 60/20/20 split is a target, since no date is ever cut in half. The code stays private until the project is assessed, and results come after that.</p>
      </div>
    </Room>
  );
}
