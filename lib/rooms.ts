/**
 * The project rooms on the home page: what each one says, in the same order
 * every time. Results come from the repositories; limits are written as plainly
 * as results.
 */
export interface RoomText {
  slug: string;
  question: string;
  approach: string;
  result: string;
  limit: string;
  tools: string;
}

export const ROOMS: Record<string, RoomText> = {
  "gambia-population-projection": {
    slug: "gambia-population-projection",
    question:
      "The Gambia's official projections were prepared before its 2024 census, which counted about 13% fewer people than the UN had estimated. I rebuilt the projection from the census to see what changes.",
    approach:
      "Three versions of the Lee-Carter mortality model, one of them Bayesian in PyMC, feed a cohort-component engine that ages the census population year by year through 1,000 simulated futures.",
    result:
      "4.66 million people in 2074, with a 95% interval of 4.35 to 4.98 million. Given the UN's own inputs, the engine lands within 1% of the UN's projection.",
    limit:
      "Migration is a single central scenario. The mortality data is itself a reconstruction, so the interval is probably narrower than it should be. My working paper is about that problem.",
    tools: "Python, PyMC, NumPy, Pandas"
  },
  "election-night": {
    slug: "election-night",
    question:
      "The Gambia publishes no machine-readable election results. The two public transcriptions of the 2021 count disagree in 24 places, and neither adds up to the national total.",
    approach:
      "An exhaustive search finds the smallest set of corrections that makes the constituencies sum exactly to the commission's totals. On the night, a result goes out only when two outlets report the same figures.",
    result:
      "All 53 constituencies of 2021 reconciled to the vote with 6 corrections. The same system carried the count of 5 December 2026, constituency by constituency.",
    limit:
      "The 2026 constituency figures come from press reports, not from an official file, and are labelled unofficial.",
    tools: "TypeScript, Next.js, SVG, GitHub API"
  },
  "gambia-legal-aid": {
    slug: "gambia-legal-aid",
    question:
      "The law often has a clear answer, but it sits in long PDFs, with the changes in separate files. I wanted people to ask in their own words and see exactly what the law says.",
    approach:
      "Search combines word matching with a small language model that runs inside the app. A larger model drafts the answer. Then a program, not a model, looks for every quote and every number in the section it names, and drops any point it cannot find.",
    result:
      "2,543 sections from 27 Gambian laws. The right section is in the top three for 91% of 80 test questions.",
    limit:
      "I wrote the test questions myself, so expect lower on a stranger's. No lawyer has reviewed the answers. The check proves a quote is real, not that it was understood.",
    tools: "TypeScript, Next.js, BM25, MiniLM, Gemini"
  },
  nova: {
    slug: "nova",
    question:
      "Banks in West Africa hold customer data they cannot share, and for many rural borrowers the data was never collected. Could made-up records stand in, and how would you know?",
    approach:
      "Describe the columns and their rules, or give it a real table to learn from. The learning half is a conditional tabular GAN I wrote in PyTorch from the paper, not imported. Every batch is then scored against real data.",
    result:
      "Similarity 0.943, correlation error 0.051, and a model trained on it reaches 92% of the accuracy of one trained on the real thing. All four release checks pass.",
    limit:
      "A classifier can still tell the made-up rows from the real ones 89% of the time. That figure is reported next to the four that pass.",
    tools: "Python, PyTorch, FastAPI, Next.js"
  },
  ayat: {
    slug: "ayat",
    question:
      "Most Qur'an apps show 6,236 verses as a list, which hides how often passages speak to one another. What does the text look like arranged by meaning?",
    approach:
      "Each verse becomes a point in 384 dimensions, brought down to three with UMAP. In the app, your question is embedded in the browser by the same model and the map rearranges around it.",
    result:
      "All 6,236 verses move in about 22 milliseconds, with no server involved. If nothing in the text speaks to a question, it says so.",
    limit:
      "Clustering finds only two broad groups, at a silhouette of 0.06. The text is continuous in meaning, so the shape is a guide for reading, not a set of topics.",
    tools: "Python, sentence-transformers, UMAP, Three.js"
  },
  "life-insurance-risk": {
    slug: "life-insurance-risk",
    question:
      "Standard actuarial tables lean on US and UK data and understate the constant background risk that matters in Sub-Saharan Africa. I built one from the mortality table up to learn how the pieces fit.",
    approach:
      "Gompertz-Makeham mortality, death and lapse as competing risks, a Cox model for the covariates, then 5,000 simulated five-year claims for a book of 10,000 policies.",
    result:
      "The Cox model reaches a concordance of 0.765 on the 30% it never saw. Baseline capital at the 1-in-200 level is $8.19 million.",
    limit:
      "Every policyholder is synthetic, so this shows the method, not real experience. One covariate, BMI, breaks the proportional hazards assumption, and is reported as such.",
    tools: "Python, lifelines, NumPy, Next.js"
  }
};
