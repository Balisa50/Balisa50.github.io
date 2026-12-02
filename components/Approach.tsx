import Link from "next/link";

/**
 * What separates this work from a list of projects.
 *
 * A reviewer sees many portfolios with many projects. What they rarely see is
 * the same standard applied across all of them, with the evidence for it named
 * rather than asserted. Every line in EVIDENCE below is a result already shown
 * elsewhere on the site, with a link to where it is shown.
 */
const PRINCIPLES: {
  title: string;
  body: string;
  evidence: { text: string; href: string }[];
}[] = [
  {
    title: "Start from a real gap",
    body:
      "Each project begins with something that is not yet known, or not yet usable, in The Gambia or the wider region. The question comes first and the method follows from it.",
    evidence: [
      {
        text: "Population figures set before the 2024 census, re-estimated from the census itself",
        href: "/case-studies/gambia-population-projection/"
      },
      {
        text: "Thirteen Acts of Parliament made searchable, with the section cited in every answer",
        href: "/case-studies/gambia-legal-aid/"
      },
      {
        text: "Mortality assumptions calibrated on US and UK data, rebuilt for Sub-Saharan Africa (on synthetic data)",
        href: "/case-studies/life-insurance-risk/"
      }
    ]
  },
  {
    title: "Test it where it could fail",
    body:
      "The test that counts is on data the model never saw, chosen so that it could fail. When a result does not hold, it is reported as it is.",
    evidence: [
      {
        text: "The Gambia withheld from every stage of the poverty study, evaluated once against a threshold registered in advance",
        href: "/papers/"
      },
      {
        text: "Mortality forecast backtested over 13 held-out years: mean error 0.65 years, truth inside the 95% range every year",
        href: "/research/gambia-2074/"
      },
      {
        text: "Credit model moved from a random split to a later group of loans, which lowered its score and exposed a blind spot in the stability check",
        href: "/case-studies/credit-risk-scorecard/"
      },
      {
        text: "Two of three papers report hypotheses that were not supported",
        href: "/papers/"
      }
    ]
  },
  {
    title: "Finish with something people can use",
    body:
      "A result is only useful if someone can act on it. The methods that hold up become tools with a working version, uncertainty shown alongside the estimates, and a plain-language summary where it helps.",
    evidence: [
      {
        text: "Nine projects running online, with the code public where data and clients allow",
        href: "/work/"
      },
      {
        text: "A legal assistant that checks every citation before it is shown, or declines to answer",
        href: "/case-studies/gambia-legal-aid/"
      },
      {
        text: "Six-month exchange-rate forecasts with intervals and a plain-language summary",
        href: "/work/"
      }
    ]
  }
];

export function Approach() {
  return (
    <section
      aria-labelledby="approach-heading"
      className="mx-auto w-full max-w-shell px-6 py-20 sm:px-10"
    >
      <p className="label">Approach</p>
      <h2
        id="approach-heading"
        className="display mt-4 max-w-3xl text-[clamp(2rem,4.5vw,3.25rem)]"
      >
        The same standard, applied to every project
      </h2>

      <ol className="mt-12 grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-3">
        {PRINCIPLES.map((p, i) => (
          <li key={p.title} className="border-t border-rule-strong pt-6">
            <span className="numeral text-[13px] text-text-secondary">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-3 text-[19px] font-semibold leading-snug text-ink">
              {p.title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
              {p.body}
            </p>
            <ul className="mt-5 space-y-3">
              {p.evidence.map((e) => (
                <li key={e.text} className="flex gap-3 text-[14px] leading-snug">
                  <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-accent" />
                  <Link href={e.href} className="text-text transition-colors hover:text-accent">
                    {e.text}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
