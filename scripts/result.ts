/**
 * Election-night entry tool for the live Gambia 2026 dashboard.
 *
 * Every result goes in through here: it is checked by the same code the website
 * uses, shown back for a second look, written to public/data/gambia-2026.json,
 * committed and pushed. The site redeploys on push, and open pages pick the new
 * sheet up on their next poll.
 *
 *   pnpm result add "Banjul South" 3641 857 120 300 40 12 9
 *   pnpm result add bakau NPP=5060 UDP=5706 UNITE=700 TOURAY=500 PAP=60 DARBO=30 GIBBA=20 --source "IEC, QTV"
 *   pnpm result fix "Banjul South" 3641 867 120 300 40 12 9      (replaces the earlier figure)
 *   pnpm result national 500000 300000 ...                       (the IEC's national declaration)
 *   pnpm result status
 *   pnpm result remove "Banjul South"                            (withdraw the latest sheet)
 *
 * Counts given without KEY= are in ballot order: NPP UDP UNITE TOURAY PAP DARBO GIBBA.
 * Flags: --source "..."  --note "..."  --yes (skip the confirmation)  --no-push
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import {
  CANDIDATES_2026,
  REGISTERED_2026,
  SEATS_2026,
  checkSheet,
  emptyFeed,
  findSeat,
  type Feed,
  type Sheet
} from "../lib/gambia2026.ts";
import { CANDIDATES as C21, CONSTITUENCIES as SEATS21 } from "../lib/gambia2021.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILE = join(ROOT, "public", "data", "gambia-2026.json");
const KEYS = CANDIDATES_2026.map((c) => c.key as string);
const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "–");

function fail(msg: string): never {
  console.error(`\n  ✗ ${msg}\n`);
  process.exit(1);
}

function load(): Feed {
  if (!existsSync(FILE)) return emptyFeed();
  return JSON.parse(readFileSync(FILE, "utf8")) as Feed;
}
function save(feed: Feed) {
  feed.updated = new Date().toISOString();
  writeFileSync(FILE, JSON.stringify(feed, null, 2) + "\n");
}
/** The latest accepted version of each constituency, as the website sees it. */
function accepted(feed: Feed) {
  const m = new Map<string, Sheet>();
  for (const s of feed.sheets) if (!checkSheet(s, m).errors.length) m.set(s.seat, s);
  return m;
}

function parseArgs(argv: string[]) {
  const flags: Record<string, string | boolean> = {};
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--yes" || a === "--no-push") flags[a.slice(2)] = true;
    else if (a === "--source" || a === "--note") flags[a.slice(2)] = argv[++i] ?? "";
    else rest.push(a);
  }
  return { flags, rest };
}

function parseVotes(tokens: string[]): Record<string, number> {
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
  } else {
    if (plain.length !== KEYS.length) fail(`expected ${KEYS.length} counts in the order ${KEYS.join(" ")}, got ${plain.length}`);
    plain.forEach((t, i) => (votes[KEYS[i]] = num(t)));
  }
  return votes;
}

function show(title: string, votes: Record<string, number>, registered: number, seatName?: string) {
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

function publish(flags: Record<string, string | boolean>, message: string) {
  if (flags["no-push"]) {
    console.log(`\n  ✓ written to ${FILE} (not pushed)\n`);
    return;
  }
  const git = (...args: string[]) => execFileSync("git", ["-C", ROOT, ...args], { stdio: "pipe" }).toString().trim();
  try {
    git("add", "public/data/gambia-2026.json");
    git("commit", "-m", message);
    git("pull", "--rebase", "-q");
    git("push", "-q");
    console.log(`\n  ✓ published: ${message}\n    live on the site in about two minutes\n`);
  } catch (e) {
    fail(`saved locally but git failed:\n${(e as { stderr?: Buffer }).stderr?.toString() ?? e}`);
  }
}

async function main() {
  const [cmd, ...argv] = process.argv.slice(2);
  const { flags, rest } = parseArgs(argv);
  const feed = load();

  if (!cmd || cmd === "help") {
    console.log(readFileSync(fileURLToPath(import.meta.url), "utf8").split("*/")[0]);
    return;
  }

  if (cmd === "status") {
    const acc = accepted(feed);
    const totals = Object.fromEntries(KEYS.map((k) => [k, 0]));
    for (const s of acc.values()) for (const k of KEYS) totals[k] += s.votes[k];
    const counted = KEYS.reduce((a, k) => a + totals[k], 0);
    show(`${acc.size} of ${SEATS_2026.length} constituencies declared`, totals, REGISTERED_2026);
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
    const acc = accepted(feed);
    const prev = acc.get(seat.slug);
    if (cmd === "add" && prev) fail(`${seat.name} is already in (version ${prev.version}). Use "fix" to replace it.`);
    if (cmd === "fix" && !prev) fail(`${seat.name} has no result yet. Use "add".`);
    const sheet: Sheet = {
      seat: seat.slug,
      votes: parseVotes(counts),
      at: new Date().toISOString(),
      version: prev ? prev.version + 1 : 1,
      source: typeof flags.source === "string" ? flags.source : "IEC declaration",
      ...(typeof flags.note === "string" ? { note: flags.note } : {})
    };
    const check = checkSheet(sheet, acc);
    show(`${seat.name} · ${seat.region}${prev ? ` · CORRECTION v${sheet.version}` : ""}`, sheet.votes, seat.registered, seat.name);
    for (const w of check.warnings) console.log(`  ! ${w}`);
    if (check.errors.length) fail(check.errors.join("; "));
    await confirm(flags, `Publish ${seat.name}${prev ? " correction" : ""}?`);
    feed.sheets.push(sheet);
    save(feed);
    publish(flags, `Result: ${seat.name}${prev ? ` (correction v${sheet.version})` : ""}`);
    return;
  }

  if (cmd === "national") {
    const votes = parseVotes(rest);
    show("IEC national declaration", votes, REGISTERED_2026);
    const acc = accepted(feed);
    for (const k of KEYS) {
      const sum = [...acc.values()].reduce((a, s) => a + s.votes[k], 0);
      if (sum !== votes[k]) console.log(`  ! ${k}: constituencies sum to ${fmt(sum)}, national says ${fmt(votes[k])} (${votes[k] - sum > 0 ? "+" : ""}${fmt(votes[k] - sum)})`);
    }
    if (acc.size < SEATS_2026.length) console.log(`  ! only ${acc.size} of ${SEATS_2026.length} constituencies entered`);
    await confirm(flags, "Publish the national declaration?");
    feed.national = { votes, at: new Date().toISOString(), source: typeof flags.source === "string" ? flags.source : "IEC declaration" };
    save(feed);
    publish(flags, "Result: IEC national declaration");
    return;
  }

  if (cmd === "remove") {
    const seat = findSeat(rest[0] ?? "");
    if ("error" in seat) fail(seat.error);
    const idx = feed.sheets.map((s) => s.seat).lastIndexOf(seat.slug);
    if (idx < 0) fail(`${seat.name} has no sheet to remove`);
    show(`REMOVE ${seat.name} v${feed.sheets[idx].version}`, feed.sheets[idx].votes, seat.registered);
    await confirm(flags, "Remove this sheet?");
    feed.sheets.splice(idx, 1);
    save(feed);
    publish(flags, `Result: withdraw ${seat.name}`);
    return;
  }

  fail(`unknown command "${cmd}". Try: add, fix, national, status, remove, help`);
}

main();
