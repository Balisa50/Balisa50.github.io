/**
 * The projects as the home page tells them. In text, *stars* lift a word and
 * =equals= run a marker over it. Names come from lib/projects.ts.
 */
export interface Entry {
  methods: string[];
  text: string;
  figure?: string;
  means?: string;
  /** What the case study explains. */
  more: string;
}

export const WORK: Record<string, Entry> = {
  "gambia-population-projection": {
    methods: ["Lee-Carter mortality", "Cohort projection", "Simulation"],
    text: "How many people will live in The Gambia in fifty years? In 2024 the census counted *2.42 million*, about =11% fewer= than the United Nations had estimated for the year before. So I started again from the count.",
    more: "How the projection was made"
  },
  "gambia-legal-aid": {
    methods: ["Language models", "Retrieval", "Evaluation"],
    text: "Ask about your rights and see the exact words of the law. A program looks for every quote in the Act, and if the words are =not there=, that point is *dropped*.",
    figure: "91%", means: "of 80 test questions found the right section in the top three",
    more: "How the answers are checked"
  },
  "election-night": {
    methods: ["Data cleaning", "Reconciliation", "Live results"],
    text: "Two public records of the 2021 election =disagree in 24 places=. I found six corrections that make every constituency match the official totals, then built a page that checks and compares the *2026 results*.",
    more: "How the records were settled"
  },
  nova: {
    methods: ["Conditional GAN", "PyTorch", "Synthetic data"],
    text: "Banks hold records that could support research, but =they cannot hand them over=. NOVA learns the patterns in a dataset and writes *new, made-up records*.",
    figure: "92%", means: "of the accuracy you get by training on the invented reference data itself",
    more: "How the data is judged"
  },
  ayat: {
    methods: ["Sentence embeddings", "UMAP", "Nearest neighbours"],
    text: "The Qur'an, arranged by meaning. A language model reads all *6,236 verses*, and verses that =say similar things= end up close together.",
    more: "How the map was made"
  },
  balisa: {
    methods: ["Voice agent", "Small language models", "Windows automation"],
    text: "",
    more: ""
  },
  "life-insurance-risk": {
    methods: ["Survival analysis", "Cox model", "Monte Carlo"],
    text: "",
    more: ""
  }
};
