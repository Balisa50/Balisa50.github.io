/**
 * Which election is which, decided at run time from the date and the feed,
 * so the page moves on by itself: 2026 is upcoming until polls close, counting
 * while results come in, and declared once the IEC's national figures are in
 * the feed. From then on it sits with 2021 as a past election, and the next
 * presidential election takes its place as the one to come.
 */
import type { Feed } from "./gambia2026";

/** Polls close at 17:00 GMT on 5 December 2026. */
export const POLLS_CLOSE_2026 = Date.parse("2026-12-05T17:00:00Z");

export type Phase = "upcoming" | "counting" | "declared";

export function phase2026(feed: Feed | null, now = Date.now()): Phase {
  if (feed?.national) return "declared";
  if ((feed?.sheets.length ?? 0) > 0 || now >= POLLS_CLOSE_2026) return "counting";
  return "upcoming";
}

/** The election after this one. Its constituencies and candidates are added when the IEC publishes them. */
export const NEXT_ELECTION = { year: 2031, label: "Next: presidential election, due December 2031" };
