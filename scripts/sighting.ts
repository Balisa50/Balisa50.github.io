/**
 * The night watcher's tool: record a constituency result as one outlet
 * reported it, and publish only when two different outlets report exactly the
 * same figures.
 *
 *   pnpm sighting "Banjul South" 3641 857 120 300 40 12 9 --source "Foroyaa" --url https://...
 *   pnpm sighting national 500000 300000 ... --source "QTV"
 *   pnpm sighting status
 *
 * Rules, applied mechanically so nothing rests on judgement at 2 a.m.:
 *   - Only an outlet's latest report for a constituency counts.
 *   - Two different outlets with identical counts → published.
 *   - Outlets disagreeing, or any outlet differing from what is already
 *     published → CONFLICT: nothing changes; a person decides (corrections
 *     are always a person's call, made with `pnpm result fix` or the phone page).
 *   - A report failing the site's checks (over the register, missing counts)
 *     → REJECTED and never counted toward agreement.
 *
 * Sightings are kept in .election/sightings.json (not committed). Writes go
 * through feedstore.ts like every other writer. Exit codes: 0 published,
 * confirmed or pending; 2 rejected; 3 conflict.
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  REGISTERED_2026,
  acceptedSheets,
  checkSheet,
  findSeat,
  prepareSheet,
  sameVotes,
  slugify,
  type Seat2026
} from "../lib/gambia2026.ts";
import { ROOT, storeFor } from "./feedstore.ts";
import { KEYS, fail, fmt, parseArgs, parseVotes, save, show } from "./result.ts";

interface Sighting {
  source: string;
  votes: Record<string, number>;
  at: string;
  url?: string;
}
interface Log {
  seats: Record<string, Sighting[]>;
  national: Sighting[];
}

const DIR = join(ROOT, ".election");
const FILE = join(DIR, "sightings.json");
const load = (): Log => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : { seats: {}, national: [] });
const keep = (log: Log) => {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(FILE, JSON.stringify(log, null, 2) + "\n");
};
const line = (v: Record<string, number>) => KEYS.map((k) => fmt(v[k])).join(" ");

/** Record `s`, replacing any earlier report from the same outlet. */
function record(list: Sighting[], s: Sighting) {
  const i = list.findIndex((x) => slugify(x.source) === slugify(s.source));
  if (i >= 0) list.splice(i, 1);
  list.push(s);
}

/** Group reports by identical figures; each group lists its outlets. */
function groups(list: Sighting[]) {
  const out: { votes: Record<string, number>; sources: string[]; urls: string[] }[] = [];
  for (const s of list) {
    const g = out.find((x) => sameVotes(x.votes, s.votes));
    if (g) {
      g.sources.push(s.source);
      if (s.url) g.urls.push(s.url);
    } else out.push({ votes: s.votes, sources: [s.source], urls: s.url ? [s.url] : [] });
  }
  return out;
}

function seatCommand(seat: Seat2026, votes: Record<string, number>, source: string, url: string | undefined, flags: Record<string, string | boolean>) {
  const store = storeFor(flags);
  const probe = checkSheet({ seat: seat.slug, votes, at: "", version: 1, source }, new Map());
  show(`${seat.name} · as reported by ${source}`, votes, seat.registered, seat.name);
  if (probe.errors.length) {
    console.log(`\n  REJECTED: ${probe.errors.join("; ")}. Not counted toward agreement.\n`);
    process.exit(2);
  }

  const log = load();
  const list = (log.seats[seat.slug] ??= []);
  record(list, { source, votes, at: new Date().toISOString(), ...(url ? { url } : {}) });
  keep(log);

  const pub = acceptedSheets(store.read()).get(seat.slug);
  const gs = groups(list);
  const mine = gs.find((g) => sameVotes(g.votes, votes))!;

  if (pub && sameVotes(pub.votes, votes)) {
    console.log(`\n  CONFIRMED: matches the published figures (v${pub.version}). Outlets agreeing: ${mine.sources.join(", ")}\n`);
    return;
  }
  if (pub || (gs.length > 1 && mine.sources.length < 2)) {
    console.log("\n  CONFLICT: outlets disagree. Nothing published; a person must decide.");
    if (pub) console.log(`    published v${pub.version}: ${line(pub.votes)}`);
    for (const g of gs) console.log(`    ${g.sources.join(", ")}: ${line(g.votes)}`);
    console.log("");
    process.exit(3);
  }
  if (mine.sources.length < 2) {
    console.log(`\n  PENDING: only ${source} so far. Needs a second outlet with identical figures.\n`);
    return;
  }

  const sources = mine.sources.join(" + ");
  const note = mine.urls.length ? mine.urls.join(" ") : undefined;
  save(store, `Result: ${seat.name} (${sources})`, (feed) => {
    // "add": if anyone published this seat meanwhile, stop rather than correct it.
    const q = prepareSheet(feed, seat, votes, "add", sources, note);
    if (q.errors.length || !q.sheet) fail(q.errors.join("; "));
    feed.sheets.push(q.sheet);
  });
  console.log(`  PUBLISHED: ${seat.name}, agreed by ${sources}`);
}

function nationalCommand(votes: Record<string, number>, source: string, url: string | undefined, flags: Record<string, string | boolean>) {
  const store = storeFor(flags);
  show(`National declaration · as reported by ${source}`, votes, REGISTERED_2026);
  const log = load();
  record(log.national, { source, votes, at: new Date().toISOString(), ...(url ? { url } : {}) });
  keep(log);
  const feed = store.read();
  if (feed.national && sameVotes(feed.national.votes, votes)) {
    console.log("\n  CONFIRMED: matches the published national declaration\n");
    return;
  }
  const gs = groups(log.national);
  const mine = gs.find((g) => sameVotes(g.votes, votes))!;
  if (gs.length > 1 && mine.sources.length < 2) {
    console.log("\n  CONFLICT: outlets disagree on the national figures. Nothing published.");
    for (const g of gs) console.log(`    ${g.sources.join(", ")}: ${line(g.votes)}`);
    console.log("");
    process.exit(3);
  }
  if (mine.sources.length < 2) {
    console.log(`\n  PENDING: only ${source} so far.\n`);
    return;
  }
  const sources = mine.sources.join(" + ");
  save(store, `Result: IEC national declaration (${sources})`, (f) => {
    f.national = { votes, at: new Date().toISOString(), source: sources };
  });
}

function status(flags: Record<string, string | boolean>) {
  const store = storeFor(flags);
  const acc = acceptedSheets(store.read());
  const log = load();
  const rows = Object.entries(log.seats).map(([slug, list]) => {
    const seat = findSeat(slug) as Seat2026;
    const gs = groups(list);
    const pub = acc.get(slug);
    const state = gs.length > 1 ? "CONFLICT" : pub && sameVotes(pub.votes, gs[0].votes) ? "published" : "pending";
    return { seat, gs, state, pub };
  });
  const order = { CONFLICT: 0, pending: 1, published: 2 } as const;
  rows.sort((a, b) => order[a.state as keyof typeof order] - order[b.state as keyof typeof order]);
  console.log(`\n  ${acc.size} of 53 published · ${rows.filter((r) => r.state === "pending").length} pending · ${rows.filter((r) => r.state === "CONFLICT").length} in conflict\n`);
  for (const r of rows) {
    console.log(`  ${r.state.padEnd(9)} ${r.seat.name}${r.pub ? ` (published v${r.pub.version})` : ""}`);
    if (r.state !== "published") for (const g of r.gs) console.log(`              ${g.sources.join(", ")}: ${line(g.votes)}`);
  }
  const unseen = acc.size + rows.filter((r) => !r.pub).length;
  console.log(`\n  not yet reported anywhere: ${53 - unseen}\n`);
}

const [cmd, ...argv] = process.argv.slice(2);
const { flags, rest } = parseArgs(argv);
if (!cmd || cmd === "help") {
  console.log(readFileSync(new URL(import.meta.url), "utf8").split("*/")[0]);
} else if (cmd === "status") {
  status(flags);
} else {
  const source = typeof flags.source === "string" && flags.source.trim() ? flags.source.trim() : fail("--source is required: which outlet reported this?");
  const url = typeof flags.url === "string" && flags.url ? flags.url : undefined;
  if (cmd === "national") nationalCommand(parseVotes(rest), source, url, flags);
  else {
    const seat = findSeat(cmd);
    if ("error" in seat) fail(seat.error);
    seatCommand(seat, parseVotes(rest), source, url, flags);
  }
}
