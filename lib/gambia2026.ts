/**
 * The Gambia, presidential election of 5 December 2026: the fixed facts and
 * the live feed's format.
 *
 * Sources (checked 3 December 2026)
 *   Constituencies, regions, polling centres and registered voters: IEC,
 *     "Total Number of Registered Voters By Constituency 2026".
 *   Candidates: IEC nomination briefing of 14 November 2026 (nine accepted),
 *     less Modou Lamin Sima (withdrawal accepted by the IEC, 24 November) and
 *     Ansu Sanneh (withdrew earlier), leaving seven.
 *
 * This file has no imports on purpose: the website and the command-line entry
 * tool (scripts/result.ts, run directly by Node) both use it, so a result is
 * checked by exactly the same code before it is written and after it is read.
 */

export const ELECTION_ID = "gambia-2026";
export const FEED_PATH = "/data/gambia-2026.json";

export const CANDIDATES_2026 = [
  { key: "NPP", name: "Adama Barrow", party: "National People's Party", short: "Barrow", color: "#1D4ED8" },
  { key: "UDP", name: "Ousainou Darboe", party: "United Democratic Party", short: "Darboe", color: "#D97706" },
  { key: "UNITE", name: "Talib Ahmed Bensouda", party: "UNITE", short: "Bensouda", color: "#7C3AED" },
  { key: "TOURAY", name: "Isatou Touray", party: "Independent", short: "Touray", color: "#BE123C" },
  { key: "PAP", name: "Ebrima Tabora Manneh", party: "People's Alliance Party", short: "Manneh", color: "#0891B2" },
  { key: "DARBO", name: "Lamin J. Darbo", party: "Independent", short: "Darbo", color: "#65A30D" },
  { key: "GIBBA", name: "Almameh Gibba", party: "Independent", short: "Gibba", color: "#C026D3" }
] as const;
export type CandidateKey = (typeof CANDIDATES_2026)[number]["key"];

export const REGIONS_2026 = ["Banjul", "Kanifing", "Brikama", "Kerewan", "Mansakonko", "Janjanbureh", "Basse"] as const;

/** [name, region, polling centres, registered voters], as the IEC lists them. */
const SEAT_ROWS: [string, (typeof REGIONS_2026)[number], number, number][] = [
  ["Banjul Central", "Banjul", 6, 9673],
  ["Banjul North", "Banjul", 5, 7986],
  ["Banjul South", "Banjul", 6, 7161],
  ["Basse", "Basse", 14, 27483],
  ["Jimara", "Basse", 19, 28167],
  ["Kantora", "Basse", 18, 21437],
  ["Sandu", "Basse", 13, 15641],
  ["Tumana", "Basse", 16, 19693],
  ["Wulli East", "Basse", 13, 14546],
  ["Wulli West", "Basse", 16, 13208],
  ["Brikama North", "Brikama", 22, 45807],
  ["Brikama South", "Brikama", 22, 44722],
  ["Busumbala", "Brikama", 23, 65339],
  ["Foni Bintang", "Brikama", 12, 12366],
  ["Foni Bondali", "Brikama", 5, 5735],
  ["Foni Brefet", "Brikama", 7, 10887],
  ["Foni Jarrol", "Brikama", 5, 6184],
  ["Foni Kansala", "Brikama", 8, 10806],
  ["Kombo East", "Brikama", 16, 31917],
  ["Kombo South", "Brikama", 24, 77307],
  ["Old Yundum", "Brikama", 15, 62494],
  ["Sanneh Mentereng", "Brikama", 20, 63456],
  ["Janjanbureh", "Janjanbureh", 1, 1851],
  ["Lower Fulladu West", "Janjanbureh", 19, 24355],
  ["Lower Saloum", "Janjanbureh", 9, 10342],
  ["Niamina Dankunku", "Janjanbureh", 6, 4302],
  ["Niamina East", "Janjanbureh", 14, 14858],
  ["Niamina West", "Janjanbureh", 7, 5797],
  ["Niani", "Janjanbureh", 14, 16835],
  ["Nianija", "Janjanbureh", 5, 6239],
  ["Sami", "Janjanbureh", 17, 16484],
  ["Upper Fulladu West", "Janjanbureh", 27, 27795],
  ["Upper Saloum", "Janjanbureh", 9, 12041],
  ["Bakau", "Kanifing", 12, 16549],
  ["Bundungka Kunda", "Kanifing", 12, 28506],
  ["Jeshwang", "Kanifing", 19, 31040],
  ["Latrikunda Sabiji", "Kanifing", 14, 42274],
  ["Serekunda", "Kanifing", 7, 15444],
  ["Serekunda West", "Kanifing", 25, 51522],
  ["Tallinding Kunjang", "Kanifing", 9, 25102],
  ["Central Baddibu", "Kerewan", 10, 11533],
  ["Illiassa", "Kerewan", 25, 25124],
  ["Jokadou", "Kerewan", 15, 13144],
  ["Lower Baddibu", "Kerewan", 10, 10931],
  ["Lower Nuimi", "Kerewan", 29, 31925],
  ["Sabach Sanjal", "Kerewan", 18, 15206],
  ["Upper Nuimi", "Kerewan", 19, 19318],
  ["Jarra Central", "Mansakonko", 8, 7016],
  ["Jarra East", "Mansakonko", 13, 12841],
  ["Jarra West", "Mansakonko", 17, 18574],
  ["Kiang Central", "Mansakonko", 9, 8450],
  ["Kiang East", "Mansakonko", 8, 6528],
  ["Kiang West", "Mansakonko", 18, 12533]
];

export interface Seat2026 {
  id: number;
  slug: string;
  name: string;
  region: (typeof REGIONS_2026)[number];
  centres: number;
  registered: number;
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const SEATS_2026: Seat2026[] = SEAT_ROWS.map(([name, region, centres, registered], i) => ({
  id: i + 1,
  slug: slugify(name),
  name,
  region,
  centres,
  registered
}));

export const REGISTERED_2026 = 1146474;
export const CENTRES_2026 = 730;

/** Older or common spellings, so the entry tool accepts what a broadcaster says. */
const ALIASES: Record<string, string> = {
  bundung: "bundungka-kunda",
  "talinding-kunjang": "tallinding-kunjang",
  talinding: "tallinding-kunjang",
  jokadu: "jokadou",
  "wuli-east": "wulli-east",
  "wuli-west": "wulli-west",
  "upper-niumi": "upper-nuimi",
  "lower-niumi": "lower-nuimi",
  "latrikunda-sabijie": "latrikunda-sabiji",
  "foni-berefet": "foni-brefet",
  "sanimentereng": "sanneh-mentereng",
  "janjabureh": "janjanbureh",
  "serrekunda": "serekunda",
  "serrekunda-west": "serekunda-west"
};

/** Find a constituency by name, alias or unambiguous prefix. */
export function findSeat(input: string): Seat2026 | { error: string } {
  const q = ALIASES[slugify(input)] ?? slugify(input);
  const exact = SEATS_2026.find((s) => s.slug === q);
  if (exact) return exact;
  const pre = SEATS_2026.filter((s) => s.slug.startsWith(q));
  if (pre.length === 1) return pre[0];
  if (pre.length > 1) return { error: `"${input}" matches ${pre.map((s) => s.name).join(", ")}` };
  return { error: `no constituency called "${input}"` };
}

/* ------------------------------------------------------------------ feed */

export interface Sheet {
  /** Constituency slug. */
  seat: string;
  /** Votes per candidate key. */
  votes: Record<string, number>;
  /** ISO time the result was entered. */
  at: string;
  /** 1 for the first declaration; higher numbers replace earlier ones. */
  version: number;
  /** Where it was read from, e.g. "IEC declaration, QTV". */
  source: string;
  note?: string;
}
export interface Feed {
  election: typeof ELECTION_ID;
  updated: string | null;
  sheets: Sheet[];
  /** The IEC's national declaration, once made. */
  national: { votes: Record<string, number>; at: string; source: string } | null;
}

export const emptyFeed = (): Feed => ({ election: ELECTION_ID, updated: null, sheets: [], national: null });

export interface Check {
  /** Problems that stop a sheet being published. */
  errors: string[];
  /** Things worth a second look that do not stop it. */
  warnings: string[];
}

/**
 * The checks every sheet must pass. The entry tool runs them before writing
 * and the website's pipeline runs them again after reading, so a sheet edited
 * by hand in the JSON file is caught as well.
 */
export function checkSheet(sheet: Sheet, accepted: Map<string, Sheet>): Check {
  const errors: string[] = [];
  const warnings: string[] = [];
  const seat = SEATS_2026.find((s) => s.slug === sheet.seat);
  if (!seat) return { errors: [`unknown constituency "${sheet.seat}"`], warnings };

  const keys = CANDIDATES_2026.map((c) => c.key as string);
  const missing = keys.filter((k) => !(k in sheet.votes));
  const extra = Object.keys(sheet.votes).filter((k) => !keys.includes(k));
  if (missing.length) errors.push(`missing counts for ${missing.join(", ")}`);
  if (extra.length) errors.push(`unknown candidates ${extra.join(", ")}`);
  for (const k of keys) {
    const v = sheet.votes[k];
    if (v !== undefined && (!Number.isInteger(v) || v < 0)) errors.push(`${k} count must be a whole number ≥ 0, got ${v}`);
  }
  if (!Number.isInteger(sheet.version) || sheet.version < 1) errors.push("version must be 1 or more");

  const total = keys.reduce((s, k) => s + (Number.isInteger(sheet.votes[k]) ? sheet.votes[k] : 0), 0);
  if (total === 0) errors.push("no votes at all");
  if (total > seat.registered) errors.push(`${total.toLocaleString("en-GB")} votes but only ${seat.registered.toLocaleString("en-GB")} registered`);
  else if (total > 0.97 * seat.registered) warnings.push(`turnout ${((total / seat.registered) * 100).toFixed(1)}% is unusually high`);
  if (total > 0 && total < 0.3 * seat.registered) warnings.push(`turnout ${((total / seat.registered) * 100).toFixed(1)}% is unusually low`);

  const prev = accepted.get(sheet.seat);
  if (prev && sheet.version <= prev.version) errors.push(`${seat.name} already declared (version ${prev.version})`);
  if (!prev && sheet.version > 1) warnings.push("correction for a constituency with no earlier result");
  return { errors, warnings };
}

/* ------------------------------------------------------------- writing */

/** Where the feed lives. Every writer (entry tool, phone page, night watcher)
 * commits to this file through GitHub's API, which refuses a write made from a
 * stale copy, so two writers can never overwrite each other. */
export const FEED_REPO = "Balisa50/Balisa50.github.io";
export const FEED_BRANCH = "main";
export const FEED_FILE = "public/data/gambia-2026.json";

/** The latest accepted version of each constituency, as the website sees it. */
export function acceptedSheets(feed: Feed): Map<string, Sheet> {
  const m = new Map<string, Sheet>();
  for (const s of feed.sheets) if (!checkSheet(s, m).errors.length) m.set(s.seat, s);
  return m;
}

export const sameVotes = (a: Record<string, number>, b: Record<string, number>) =>
  CANDIDATES_2026.every((c) => a[c.key] === b[c.key]);

/**
 * Build the next sheet for a constituency against the feed as it stands.
 * "add" needs no earlier result, "fix" needs one, and "auto" picks whichever
 * applies (and reports `same` when the published figures already match).
 */
export function prepareSheet(
  feed: Feed,
  seat: Seat2026,
  votes: Record<string, number>,
  mode: "add" | "fix" | "auto",
  source: string,
  note?: string
): { sheet: Sheet | null; prev: Sheet | undefined; same: boolean; errors: string[]; warnings: string[] } {
  const acc = acceptedSheets(feed);
  const prev = acc.get(seat.slug);
  if (mode === "add" && prev)
    return { sheet: null, prev, same: false, errors: [`${seat.name} is already in (version ${prev.version}); this would be a correction`], warnings: [] };
  if (mode === "fix" && !prev) return { sheet: null, prev, same: false, errors: [`${seat.name} has no result yet to correct`], warnings: [] };
  if (prev && sameVotes(prev.votes, votes)) return { sheet: null, prev, same: true, errors: [], warnings: [] };
  const sheet: Sheet = {
    seat: seat.slug,
    votes: Object.fromEntries(CANDIDATES_2026.map((c) => [c.key, votes[c.key]])),
    at: new Date().toISOString(),
    version: prev ? prev.version + 1 : 1,
    source,
    ...(note ? { note } : {})
  };
  const { errors, warnings } = checkSheet(sheet, acc);
  return { sheet, prev, same: false, errors, warnings };
}
