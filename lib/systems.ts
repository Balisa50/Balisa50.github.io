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
  }
};
