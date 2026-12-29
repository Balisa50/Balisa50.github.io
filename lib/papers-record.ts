/** Question, method and limits for each working paper, taken from the papers. */
export const RECORD: Record<string, { question: string; method: string; limits: string }> = {
  "site-invariant-cough-screening": {
    question:
      "Cough classifiers do well at home and fail at new clinics, probably because they learn the recording device. If that shortcut is removed, does the disease signal show?",
    method:
      "Random device simulation plus an adversarial head that punishes the network for knowing the recording site. A separate probe then tries to recover the site, so the removal is measured. Each of nine countries is held out in turn.",
    limits:
      "The recordings are COVID-19 coughs from COUGHVID with self-reported labels, and only 4% carry an expert diagnosis. Country stands in for device. The result is about this collection, and says nothing about tuberculosis."
  },
  "reconstructed-mortality-uncertainty": {
    question:
      "Mortality forecasts for The Gambia give intervals three to five years wide where the UN gives twenty. Where did the uncertainty go?",
    method:
      "Three forms of the Lee-Carter model, then each possible explanation tested in turn: disagreement between UN revisions, unstable drift, a missing long-run ceiling, and the variation left in the data itself, compared across thirty countries.",
    limits:
      "The two groups of countries also differ in income and age structure, so this is an association. A comparison that does not depend on how the model is normalised gives a smaller gap."
  }
};
