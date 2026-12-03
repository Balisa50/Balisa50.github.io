/**
 * Election-night entry tool for the live Gambia 2026 dashboard.
 *
 * A result is checked by the same code the website uses, shown back for a
 * second look, then committed straight to the feed on GitHub (see
 * feedstore.ts). The site redeploys on that commit and open pages pick the
 * sheet up on their next poll. The phone page (/results-entry/) and the night
 * watcher (scripts/sighting.ts) write to the same file the same way.
 *
 *   pnpm result add "Banjul South" 3641 857 120 300 40 12 9
 *   pnpm result add bakau NPP=5060 UDP=5706 UNITE=700 TOURAY=500 PAP=60 DARBO=30 GIBBA=20 --source "IEC, QTV"
 *   pnpm result fix "Banjul South" 3641 867 120 300 40 12 9      (replaces the earlier figure)
 *   pnpm result national 500000 300000 ...                       (the IEC's national declaration)
 *   pnpm result status
 *   pnpm result remove "Banjul South"                            (withdraw the latest sheet)
 *
 * Counts given without KEY= are in ballot order: NPP UDP UNITE TOURAY PAP DARBO GIBBA.
 * Flags: --source "..."  --note "..."  --yes (skip the confirmation)  --local (this checkout only)
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import {
  CANDIDATES_2026,
  REGISTERED_2026,
  SEATS_2026,
  acceptedSheets,
  findSeat,
  prepareSheet,
  type Feed
} from "../lib/gambia2026.ts";
import { CANDIDATES as C21, CONSTITUENCIES as SEATS21 } from "../lib/gambia2021.ts";
import { storeFor, type Store } from "./feedstore.ts";

export const KEYS = CANDIDATES_2026.map((c) => c.key as string);
export const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "–");

export function fail(msg: string): never {
  console.error(`\n  ✗ ${msg}\n`);
  process.exit(1);
}

export function parseArgs(argv: string[]) {
  const flags: Record<string, string | boolean> = {};
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "--no-push" || a === "--local") flags[a.slice(2)] = true;
    else if (a === "--source" || a === "--note" || a === "--url") flags[a.slice(2)] = argv[++i] ?? "";
    else rest.push(a);
  }
  return { flags, rest };
}

export function parseVotes(tokens: string[]): Record<string, number> {
  const votes: Record<string, number> = {};
  const named = tokens.filter((t) => t.includes("="));
  const plain = tokens.filter((t) => !t.includes("="));
  if (named.length && plain.length) fail("use either KEY=count for every candidate or plain counts in ballot order, not both");
  const num = (s: string) => {
    const v = Number(s.replace(/[,_\s]/g, ""));
    if (!Number.isInteger(v) || v < 0) fail(`"${s}" is not a whole number`);
    return v;
  };
  if (named.length) {
    for (const t of named) {
      const [k, v] = t.split("=");
      const key = k.toUpperCase();
      if (!KEYS.includes(key)) fail(`unknown candidate key "${k}". Keys: ${KEYS.join(" ")}`);
      votes[key] = num(v);
    }
    const missing = KEYS.filter((k) => !(k in votes));
    if (missing.length) fail(`no count for ${missing.join(", ")}`);
  } else {
    if (plain.length !== KEYS.length) fail(`expected ${KEYS.length} counts in the order ${KEYS.join(" ")}, got ${plain.length}`);
    plain.forEach((t, i) => (votes[KEYS[i]] = num(t)));
  }
  return votes;
}

export function show(title: string, votes: Record<string, number>, registered: number, seatName?: string) {
  const total = KEYS.reduce((s, k) => s + votes[k], 0);
  console.log(`\n  ${title}`);
  console.log(`  ${"-".repeat(52)}`);
  const ranked = [...CANDIDATES_2026].sort((a, b) => votes[b.key] - votes[a.key]);
  for (const c of ranked) {
    console.log(`  ${c.short.padEnd(10)} ${c.key.padEnd(7)} ${fmt(votes[c.key]).padStart(9)}  ${pct(votes[c.key], total).padStart(6)}`);
  }
  console.log(`  ${"-".repeat(52)}`);
  console.log(`  total ${fmt(total)} · registered ${fmt(registered)} · turnout ${pct(total, registered)}`);
  if (seatName) {
    const prev = SEATS21.find((s) => s.name === seatName);
    if (prev) {
      const t21 = prev.a.reduce((a, b) => a + b, 0);
      const b21 = prev.a[C21.findIndex((c) => c.key === "NPP")] / t21;
      const d21 = prev.a[C21.findIndex((c) => c.key === "UDP")] / t21;
      console.log(
        `  2021 here: Barrow ${pct(b21, 1)} → now ${pct(votes.NPP, total)}, Darboe ${pct(d21, 1)} → now ${pct(votes.UDP, total)}`
      );
    }
  }
}

async function confirm(flags: Record<string, string | boolean>, question: string) {
  if (flags.yes) return;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const ans = (await rl.question(`\n  ${question} [y/N] `)).trim().toLowerCase();
  rl.close();
  if (ans !== "y" && ans !== "yes") fail("not published");
}

/** Write through the store; `change` sees the newest copy and may fail() to abandon. */
export function save(store: Store, message: string, change: (feed: Feed) => void) {
  try {
    store.update(message, change);
  } catch (e) {
    fail(`could not write to ${store.where}:\n${(e as Error).message}`);
  }
  const remote = store.where.includes("(");
  console.log(`\n  ✓ ${message}\n    written to ${store.where}${remote ? "; on the site in about two minutes" : ""}\n`);
}

async function main() {
  const [cmd, ...argv] = process.argv.slice(2);
  const { flags, rest } = parseArgs(argv);
  const store = storeFor(flags);

  if (!cmd || cmd === "help") {
    console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0]);
    return;
  }

  if (cmd === "status") {
    const feed = store.read();
    const acc = acceptedSheets(feed);
    const totals = Object.fromEntries(KEYS.map((k) => [k, 0]));
    for (const s of acc.values()) for (const k of KEYS) totals[k] += s.votes[k];
    const counted = KEYS.reduce((a, k) => a + totals[k], 0);
    show(`${acc.size} of ${SEATS_2026.length} constituencies declared · ${store.where}`, totals, REGISTERED_2026);
    console.log(`  counted ${pct(counted, REGISTERED_2026)} of registered voters`);
    const left = SEATS_2026.filter((s) => !acc.has(s.slug)).map((s) => s.name);
    if (left.length) console.log(`\n  still to come (${left.length}): ${left.join(", ")}`);
    if (feed.national) console.log("\n  national declaration recorded");
    console.log("");
    return;
  }

  if (cmd === "add" || cmd === "fix") {
    const [name, ...counts] = rest;
    if (!name) fail("which constituency?");
    const seat = findSeat(name);
    if ("error" in seat) fail(seat.error);
    const votes = parseVotes(counts);
    const source = typeof flags.source === "string" ? flags.source : "IEC declaration";
    const note = typeof flags.note === "string" ? flags.note : undefined;

    const p = prepareSheet(store.read(), seat, votes, cmd, source, note);
    show(`${seat.name} · ${seat.region}${p.prev ? ` · CORRECTION of v${p.prev.version}` : ""}`, votes, seat.registered, seat.name);
    if (p.same) fail(`${seat.name} is already published with exactly these figures`);
    for (const w of p.warnings) console.log(`  ! ${w}`);
    if (p.errors.length || !p.sheet) fail(p.errors.join("; "));
    await confirm(flags, `Publish ${seat.name}${p.prev ? " correction" : ""}?`);

    const message = `Result: ${seat.name}${p.prev ? ` (correction v${p.sheet.version})` : ""}`;
    save(store, message, (feed) => {
      // Checked again against the newest copy: someone may have published it meanwhile.
      const q = prepareSheet(feed, seat, votes, cmd, source, note);
      if (q.same) fail(`${seat.name} was published with these figures meanwhile; nothing to do`);
      if (q.errors.length || !q.sheet) fail(q.errors.join("; "));
      feed.sheets.push(q.sheet);
    });
    return;
  }

  if (cmd === "national") {
    const votes = parseVotes(rest);
    const feed = store.read();
    show("IEC national declaration", votes, REGISTERED_2026);
    const acc = acceptedSheets(feed);
    for (const k of KEYS) {
      const sum = [...acc.values()].reduce((a, s) => a + s.votes[k], 0);
      if (sum !== votes[k]) console.log(`  ! ${k}: constituencies sum to ${fmt(sum)}, national says ${fmt(votes[k])} (${votes[k] - sum > 0 ? "+" : ""}${fmt(votes[k] - sum)})`);
    }
    if (acc.size < SEATS_2026.length) console.log(`  ! only ${acc.size} of ${SEATS_2026.length} constituencies entered`);
    await confirm(flags, "Publish the national declaration?");
    const source = typeof flags.source === "string" ? flags.source : "IEC declaration";
    save(store, "Result: IEC national declaration", (f) => {
      f.national = { votes, at: new Date().toISOString(), source };
    });
    return;
  }

  if (cmd === "remove") {
    const seat = findSeat(rest[0] ?? "");
    if ("error" in seat) fail(seat.error);
    const feed = store.read();
    const idx = feed.sheets.map((s) => s.seat).lastIndexOf(seat.slug);
    if (idx < 0) fail(`${seat.name} has no sheet to remove`);
    const target = feed.sheets[idx];
    show(`REMOVE ${seat.name} v${target.version}`, target.votes, seat.registered);
    await confirm(flags, "Remove this sheet?");
    save(store, `Result: withdraw ${seat.name} v${target.version}`, (f) => {
      const i = f.sheets.findIndex((s) => s.seat === target.seat && s.version === target.version && s.at === target.at);
      if (i < 0) fail(`${seat.name} v${target.version} is no longer in the feed`);
      f.sheets.splice(i, 1);
    });
    return;
  }

  fail(`unknown command "${cmd}". Try: add, fix, national, status, remove, help`);
}

const invoked = process.argv[1] && resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (invoked) main();
