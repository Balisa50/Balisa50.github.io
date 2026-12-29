/** Where each project falls short, in one place. */
export const LIMITS: Record<string, string> = {
  "gambia-population-projection":
    "Migration is a single central scenario. The mortality data is itself a reconstruction, so the interval is probably narrower than it should be. My working paper is about that problem.",
  "election-night":
    "The 2026 constituency figures come from press reports, not from an official file, and are labelled unofficial.",
  "gambia-legal-aid":
    "I wrote the test questions myself, so expect lower on a stranger's. I checked the 30 prepared answers against the Acts and corrected eight, but no lawyer has reviewed them. The check proves a quote is real, not that it was understood.",
  "nova":
    "A classifier can still tell the made-up rows from the real ones 89% of the time. That figure is reported next to the four that pass.",
  "ayat":
    "Clustering finds only two broad groups, at a silhouette of 0.06. The text is continuous in meaning, so the shape is a guide for reading, not a set of topics.",
  "life-insurance-risk":
    "Every policyholder is synthetic, and every assumption is mine. Nothing here should price a real policy."
};
