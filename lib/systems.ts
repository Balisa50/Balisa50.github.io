/**
 * Each system as parts and the connections between them, drawn by
 * components/viz/SystemMap.tsx. Columns run in the order work flows. The part
 * marked `check` is where a result can be refused.
 */
export interface Part {
  id: string;
  name: string;
  does: string;
  check?: boolean;
}
export interface System {
  start: string;
  columns: Part[][];
  links: [string, string][];
}

export const SYSTEMS: Record<string, System> = {
  balisa: {
    start: "again",
    columns: [
      [
        { id: "order", name: "One order", does: "Said or typed once, in my own words. After that I am only needed for a yes." },
        { id: "look", name: "Look", does: "It reads the window through the same tree Windows keeps for screen readers: every button, box and line of text, with no mouse and no screenshot." },
        { id: "notes", name: "Notes on disk", does: "The steps, what is proven and what was already tried. If the run is cut off, it goes on from here." }
      ],
      [{ id: "plan", name: "The model plans", does: "It writes the steps and proposes the next few actions. It can only suggest. It cannot press anything itself." }],
      [{ id: "gate", name: "The program decides", check: true, does: "Anything that would delete, send or buy waits for my yes. A click is tied to the thing it saw, so if that is gone, nothing is pressed." }],
      [{ id: "act", name: "Act", does: "Open, press, type or read, in a window of its own, while I use the rest of the laptop." }],
      [{ id: "again", name: "Look again", check: true, does: "The window is read after the action. A step only counts as done when something on the page proves it." }],
      [
        { id: "retry", name: "No proof", does: "The failure goes back to the model, which must try another way. After going in circles it has to write a new plan, twice at most, and then it stops and tells me." },
        { id: "judge", name: "A second judge", check: true, does: "Before it may say finished, a separate check reads the order, the proofs and the window, and can send it back." }
      ]
    ],
    links: [["order", "plan"], ["look", "plan"], ["notes", "plan"], ["plan", "gate"], ["gate", "act"], ["act", "again"], ["again", "retry"], ["again", "judge"]]
  },
  "gambia-population-projection": {
    start: "engine",
    columns: [
      [
        { id: "census", name: "2024 census", does: "The count of 2,422,712 people and its broad age groups. This is the base every future starts from." },
        { id: "wpp", name: "UN mortality series", does: "Death rates by single year of age, 1950 to 2023, fetched at one pinned version so a rerun gets the same input." },
        { id: "near", name: "Seven neighbours", does: "The same series for nearby countries, used by the model that forecasts them together." }
      ],
      [
        { id: "svd", name: "Lee-Carter", does: "The classical model. It splits mortality into an age pattern and one trend over time." },
        { id: "bayes", name: "Bayesian Lee-Carter", does: "The same idea in PyMC, sampled with MCMC, so uncertainty in every parameter reaches the forecast." },
        { id: "coh", name: "Coherent model", does: "Li and Lee's version. It keeps The Gambia from drifting away from its region." }
      ],
      [{ id: "engine", name: "Population engine", does: "Ages the population one year at a time: survivors, births, migration. It carries 1,000 futures side by side." }],
      [
        { id: "back", name: "Held-out years", check: true, does: "Fit to 2010, predict 2011 to 2023. Mean error 0.65 years, and the truth stays inside the 95% range every year." },
        { id: "un", name: "Rebuild the UN's figure", check: true, does: "Given the UN's own inputs, the engine has to land on the UN's own projection. It does, within 1%." }
      ],
      [{ id: "out", name: "2074, with a range", does: "4.66 million people, and a 95% interval of 4.35 to 4.98 million." }]
    ],
    links: [["census", "engine"], ["wpp", "svd"], ["wpp", "bayes"], ["wpp", "coh"], ["near", "coh"], ["svd", "engine"], ["svd", "back"], ["engine", "un"], ["engine", "out"], ["un", "out"], ["back", "out"], ["bayes", "out"], ["coh", "out"]]
  },
  "election-night": {
    start: "check",
    columns: [
      [
        { id: "news", name: "News outlets", does: "Constituency results as reporters publish them. There is no official file to read." },
        { id: "phone", name: "Phone page", does: "For a result heard first in the counting hall and typed in by hand." },
        { id: "old", name: "Two 2021 transcripts", does: "Two public records of the last election that disagree in 24 places." }
      ],
      [
        { id: "watch", name: "Watcher", does: "Keeps each outlet's figure for each constituency. One outlet is pending. Two that match go forward. A conflict waits for a person." },
        { id: "rec", name: "Reconciler", does: "Searches every combination of switches for the smallest set that makes the sums match the national totals exactly." }
      ],
      [{ id: "check", name: "One set of checks", check: true, does: "Real constituency, whole numbers, every candidate, never above the register. The same code runs before writing and again after reading." }],
      [{ id: "feed", name: "Results file", does: "One versioned file on GitHub. Every write names the version it was based on, so three writers cannot overwrite each other." }],
      [
        { id: "dash", name: "Dashboard", does: "Shows each result and replays the count in the order it was declared." },
        { id: "read", name: "The reading", does: "Swing, whether it was uniform, seats that changed hands, fragmentation and volatility against the last election." }
      ]
    ],
    links: [["news", "watch"], ["watch", "check"], ["phone", "check"], ["old", "rec"], ["check", "feed"], ["feed", "dash"], ["feed", "read"], ["rec", "read"], ["rec", "dash"]]
  },
  "gambia-legal-aid": {
    start: "check",
    columns: [
      [
        { id: "q", name: "Your question", does: "In everyday words, such as: my landlord wants six months in advance." },
        { id: "acts", name: "27 laws", does: "Split into 2,543 sections and shipped inside the app, so there is no database to go down." }
      ],
      [
        { id: "ask", name: "One missing fact", does: "If the answer depends on something you did not say, it asks first. Two questions at most, and never when someone sounds in danger." },
        { id: "search", name: "Search", does: "Word matching and meaning together. The small model that compares meaning runs inside the app." }
      ],
      [{ id: "draft", name: "A model drafts", does: "It gets ten sections and must return each point with its section and an exact quote. If one free model is busy, another takes over." }],
      [{ id: "check", name: "A program checks", check: true, does: "Ordinary code looks for every quote and number in the section named. It also reads past the quote for words like unless." }],
      [
        { id: "ans", name: "Answer and the law", does: "The short answer, the exact words highlighted, what to do next and which office can help." },
        { id: "law", name: "Only the law", does: "If nothing can be proven, or every model is busy, you still get the closest sections and the right office." }
      ]
    ],
    links: [["q", "ask"], ["ask", "search"], ["acts", "search"], ["search", "draft"], ["draft", "check"], ["acts", "check"], ["check", "ans"], ["check", "law"]]
  },
  nova: {
    start: "checks",
    columns: [
      [
        { id: "csv", name: "A real table", does: "A CSV you upload. Column types are detected, and ID columns are left out instead of being learned." },
        { id: "rules", name: "Columns and rules", does: "A description of the data you need, or one of seven ready-made financial domains." }
      ],
      [
        { id: "prep", name: "Prepare", does: "Each number column is split into its natural peaks, so the network sees where a value sits in its own group." },
        { id: "eval", name: "Safe rule reader", does: "Rules are read by a strict parser that only allows listed operations. A rule from a stranger cannot run code." }
      ],
      [
        { id: "gan", name: "Two networks", does: "One makes records and the other tries to catch them. Rare cases, such as defaults, are sampled on purpose so they do not disappear." },
        { id: "crit", name: "Rule engine", does: "Draws records that obey the rules, with no source data at all." }
      ],
      [{ id: "checks", name: "Four checks", check: true, does: "Shape of each column, relationships between them, usefulness for training a model, and distance from any real record." }],
      [{ id: "out", name: "Records and a report", does: "The data comes with its scores, including the one that does not flatter it: a classifier still spots the made-up rows 89% of the time." }]
    ],
    links: [["csv", "prep"], ["prep", "gan"], ["rules", "eval"], ["eval", "crit"], ["gan", "checks"], ["crit", "checks"], ["checks", "out"], ["csv", "checks"]]
  },
  ayat: {
    start: "axis",
    columns: [
      [{ id: "v", name: "6,236 verses", does: "The whole text, one row for each verse." }],
      [{ id: "emb", name: "Meaning as numbers", does: "A sentence model turns each verse into 384 numbers. Verses that say similar things get similar numbers." }],
      [
        { id: "umap", name: "Map", does: "UMAP brings 384 dimensions down to the three you can turn with your hand." },
        { id: "file", name: "One small file", does: "The full vectors, stored in one byte per number: 2.4 MB, fetched on the first search." },
        { id: "q", name: "Your question", does: "Turned into the same kind of numbers in your browser, by the same model. Nothing is sent to a server." }
      ],
      [{ id: "axis", name: "Compare", check: true, does: "Each verse is scored against the question in the full 384 dimensions. If nothing scores high enough, it says the text does not address it." }],
      [{ id: "gal", name: "The map moves", does: "All 6,236 points take new places around the question in about 22 milliseconds." }]
    ],
    links: [["v", "emb"], ["emb", "umap"], ["emb", "file"], ["file", "axis"], ["q", "axis"], ["umap", "gal"], ["axis", "gal"]]
  },
  "life-insurance-risk": {
    start: "test",
    columns: [
      [
        { id: "mort", name: "Mortality curve", does: "Gompertz-Makeham: a risk that doubles about every 7.4 years, plus a constant one. The parameters are chosen, not fitted." },
        { id: "book", name: "10,000 policies", does: "Synthetic people with age, sex, smoking, BMI and a health score. $493.7 million insured in all." }
      ],
      [
        { id: "table", name: "Life table", does: "With five gentler years after underwriting, and lapses competing with deaths." },
        { id: "surv", name: "Survival analysis", does: "Kaplan-Meier curves, and a Cox model fitted on 70% of the policies." }
      ],
      [
        { id: "price", name: "Premium", does: "Expected claims against expected premiums, both weighted by the chance of still being in force. Average $306 a year." },
        { id: "test", name: "Held-out test", check: true, does: "The policies the model never saw, kept aside to score it, along with a check of its main assumption." }
      ],
      [{ id: "mc", name: "5,000 futures", does: "Five years of deaths and lapses, simulated 5,000 times, then again with 1.25, 1.6 and 2.5 times the deaths." }],
      [{ id: "cap", name: "Capital", does: "$8.19 million covers all but the worst year in 200, in normal conditions." }]
    ],
    links: [["mort", "table"], ["book", "table"], ["book", "surv"], ["table", "price"], ["surv", "test"], ["table", "mc"], ["book", "mc"], ["mc", "cap"]]
  }
};
