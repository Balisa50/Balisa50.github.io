/**
 * Reading and writing the live feed for the command-line tools.
 *
 * The feed's home is the file on GitHub, not this checkout: every write goes
 * through GitHub's contents API with the sha it was based on, and GitHub
 * rejects it if anyone (the phone page, the night watcher, another terminal)
 * wrote in between. The change is then re-applied to the fresh copy and its
 * checks run again, so a result someone else has just published is never
 * duplicated or overwritten.
 *
 * Uses the `gh` CLI's login. FEED_REPO / FEED_BRANCH override the target (for
 * rehearsals on a scratch branch); --local works on this checkout's file only.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FEED_BRANCH, FEED_FILE, FEED_REPO, emptyFeed, type Feed } from "../lib/gambia2026.ts";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LOCAL = join(ROOT, ...FEED_FILE.split("/"));

export interface Store {
  where: string;
  read(): Feed;
  /** Apply `change` to the newest copy and save it; `change` may call process.exit to abandon. */
  update(message: string, change: (feed: Feed) => void): void;
}

const serialise = (feed: Feed) => JSON.stringify(feed, null, 2) + "\n";

export function localStore(): Store {
  const read = () => (existsSync(LOCAL) ? (JSON.parse(readFileSync(LOCAL, "utf8")) as Feed) : emptyFeed());
  return {
    where: LOCAL,
    read,
    update(_message, change) {
      const feed = read();
      change(feed);
      feed.updated = new Date().toISOString();
      writeFileSync(LOCAL, serialise(feed));
    }
  };
}

export function githubStore(): Store {
  const repo = process.env.FEED_REPO ?? FEED_REPO;
  const branch = process.env.FEED_BRANCH ?? FEED_BRANCH;
  const url = `repos/${repo}/contents/${FEED_FILE}`;
  const gh = (args: string[], input?: string) =>
    execFileSync("gh", args, { input, stdio: ["pipe", "pipe", "pipe"], maxBuffer: 1 << 24 }).toString();
  const get = () => {
    const r = JSON.parse(gh(["api", `${url}?ref=${branch}`])) as { content: string; sha: string };
    return { feed: JSON.parse(Buffer.from(r.content, "base64").toString("utf8")) as Feed, sha: r.sha };
  };
  return {
    where: `${repo} (${branch})`,
    read: () => get().feed,
    update(message, change) {
      for (let attempt = 1; ; attempt++) {
        const { feed, sha } = get();
        change(feed);
        feed.updated = new Date().toISOString();
        const body = JSON.stringify({ message, branch, sha, content: Buffer.from(serialise(feed)).toString("base64") });
        try {
          gh(["api", "-X", "PUT", url, "--input", "-"], body);
          return;
        } catch (e) {
          const err = (e as { stderr?: Buffer }).stderr?.toString() ?? String(e);
          // 409: someone wrote since we read. Read again and re-check.
          if (attempt < 5 && /409|does not match|is at/i.test(err)) continue;
          throw new Error(err.trim());
        }
      }
    }
  };
}

export const storeFor = (flags: Record<string, string | boolean>) =>
  flags.local || flags["no-push"] ? localStore() : githubStore();
