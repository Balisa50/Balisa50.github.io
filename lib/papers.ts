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

/** Papers that can be read now. The cough study is being revised and is described on the research page. */
export const PAPERS: Paper[] = [
  {
    slug: "reconstructed-mortality-uncertainty",
    title:
      "Why are mortality forecast intervals narrow when the input series is reconstructed? Evidence from The Gambia and thirty countries",
    finding:
      "For The Gambia, standard mortality models give 2074 intervals two to five years wide against the UN's twenty. Smoothing in the reconstructed records explains little of the gap. In thirty countries, 79% of the contrast between those with and without death registration comes from the UN's intervals being wider.",
    summary:
      "Lee-Carter in classical, Bayesian Poisson and coherent Li-Lee forms all place Gambian life expectancy in 2074 inside an interval about two to five years wide, against roughly twenty for the United Nations. The paper asks why, and does not establish which width is correct. Disagreement between successive UN revisions widens the interval by at most 6%, so that is not the reason. The pace of mortality decline was 1.6 times as fast in 1990 to 2019 as in 1950 to 1979, and allowing for that widens the 50-year interval by about 43%, which leaves the UN interval about three times as wide. Differences that build up with horizon account for roughly 14% of the gap. Across thirty countries the median innovation standard deviation is 2.95 where civil registration is complete and 1.02 where it is not, but this mostly does not reach the intervals: the UN interval is 3.85 times as wide as the Lee-Carter one without registration and 1.92 times with it, and 79% of that contrast comes from wider UN intervals. In a 29-year backtest, 95% Lee-Carter intervals covered 73% of years on average in countries with registration, and 84% when started from observed rates; every miss there was life expectancy above the interval.",
    year: 2026,
    pdf: "/papers/reconstructed-mortality-uncertainty.pdf",
    pages: 16,
    repo: "https://github.com/Balisa50/gambia-population-projection",
    articleUrl: "/research/gambia-2074",
    methods: ["Lee-Carter", "PyMC", "Li-Lee coherent", "Mann-Whitney", "Cohort-component"],
    badges: ["Thirty-country comparison"]
  }
];
