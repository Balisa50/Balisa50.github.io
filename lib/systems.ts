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
