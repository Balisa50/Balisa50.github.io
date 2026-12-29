/**
 * Working papers.
 *
 * These are manuscripts, not publications. None has been submitted to a venue
 * and none is peer reviewed, and the UI says so on every entry rather than in a
 * footnote.
 *
 * The PDFs in `public/papers/` are copies. Each one's canonical source is the
 * LaTeX or HTML in the project repository named below, so a paper that changes
 * there has to be re-copied here; they are not built from this site.
 */

export interface Paper {
  slug: string;
  title: string;
  /** What the paper actually establishes, in one sentence. No abstract prose. */
  finding: string;
  summary: string;
  year: number;
  /** Path under public/. */
  pdf: string;
  pages: number;
  repo?: string;
  /** The repository is private, so `repo` must not render as a link. */
  repoPrivate?: boolean;
  /** A long-form readable version on this site, where one exists. */
  articleUrl?: string;
  methods: string[];
  /** Shown as a small badge. Registered analyses and nulls both earn one. */
  badges?: string[];
}

/**
 * Ordered newest first. Both ask the same question of different data:
 * does a model, or the uncertainty it reports, survive being moved to a country
 * it was not fitted on.
 */
export const PAPERS: Paper[] = [
  {
    slug: "site-invariant-cough-screening",
    title:
      "Site-invariant representations for cough-audio screening: removing the confound does not recover disease signal",
    finding:
      "Adversarial training removes the recording site from cough representations, and disease accuracy does not improve, because predicting a country's base rate already beats listening to the cough.",
    summary:
      "Cough classifiers for respiratory disease report strong accuracy and fail at new clinics. Published work traces this to representations that organise by recording device rather than by disease, and notes that device-diverse training helps without isolating or auditing the mechanism. This implements the correction: randomised device simulation plus an adversarial site head with gradient reversal, audited by a probe trained on frozen features to recover the site, so invariance is measured rather than assumed. Across nine countries under leave-one-country-out, probe leakage falls from 0.018 to zero in eight of nine folds (p = 0.012), while disease AUC does not move (0.464 to 0.489, p = 0.359). A null model that discards the audio and predicts each country's base rate scores 0.741, above every fold measured.",
    year: 2026,
    pdf: "/papers/site-invariant-cough-screening.pdf",
    pages: 8,
    repo: "https://github.com/Balisa50/cough-tb-invariance",
    methods: ["PyTorch", "Domain adversarial training", "Gradient reversal", "Leave-one-country-out", "COUGHVID"],
    badges: ["Negative result", "Code available"]
  },
  {
    slug: "reconstructed-mortality-uncertainty",
    title:
      "Why are mortality forecast intervals narrow when the input series is reconstructed? Evidence from The Gambia and thirty countries",
    finding:
      "For The Gambia, standard mortality models give 2074 intervals two to five years wide against the UN's twenty. Smoothing in the reconstructed records explains little of the gap. In thirty countries, 79% of the contrast between those with and without death registration comes from the UN's intervals being wider.",
    summary:
      "Lee-Carter in classical, Bayesian Poisson and coherent Li-Lee forms all place Gambian life expectancy in 2074 inside an interval about two to five years wide, against roughly twenty for the United Nations. The paper asks why, and does not establish which width is correct. Disagreement between successive UN revisions widens the interval by at most 6%, and drift varies by no more than its own standard error. Differences that build up with horizon account for roughly 14% of the gap. Across thirty countries the median innovation standard deviation is 2.95 where civil registration is complete and 1.02 where it is not, but this mostly does not reach the intervals: the UN interval is 3.85 times as wide as the Lee-Carter one without registration and 1.92 times with it, and 79% of that contrast comes from wider UN intervals. In a 29-year backtest, 95% Lee-Carter intervals covered 73% of years on average even in countries with registration.",
    year: 2026,
    pdf: "/papers/reconstructed-mortality-uncertainty.pdf",
    pages: 15,
    repo: "https://github.com/Balisa50/gambia-population-projection",
    articleUrl: "/research/gambia-2074",
    methods: ["Lee-Carter", "PyMC", "Li-Lee coherent", "Mann-Whitney", "Cohort-component"],
    badges: ["Thirty-country comparison"]
  }
];
