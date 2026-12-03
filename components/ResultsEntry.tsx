"use client";

/**
 * The phone page for election night: pick a constituency, type the seven
 * counts as the IEC reads them out, check, publish.
 *
 * It writes the same file as the command-line tools, through GitHub's contents
 * API with the file's sha, so a write based on a stale copy is refused and
 * retried against the fresh one, and the same checks (lib/gambia2026.ts) run
 * again before anything is sent. It needs a fine-grained GitHub token limited
 * to this one repository with Contents read and write; the token stays in this
 * browser's storage and is sent only to api.github.com.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CANDIDATES_2026,
  FEED_BRANCH,
  FEED_FILE,
  FEED_REPO,
  REGIONS_2026,
  REGISTERED_2026,
  SEATS_2026,
  acceptedSheets,
  prepareSheet,
  sameVotes,
  type Feed,
  type Seat2026
} from "@/lib/gambia2026";

const TOKEN_KEY = "results-entry-token";
/** ?branch=feed-rehearsal points the page at a scratch branch for a practice run. */
let branch: string = FEED_BRANCH;
const API = `https://api.github.com/repos/${FEED_REPO}/contents/${FEED_FILE}`;
const fmt = (n: number) => n.toLocaleString("en-GB");
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "–");

/* -------------------------------------------------------------- GitHub */

const decode = (b64: string) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const encode = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

class HttpError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

async function readFeed(token: string): Promise<{ feed: Feed; sha: string }> {
  const r = await fetch(`${API}?ref=${branch}&t=${Date.now()}`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" }
  });
  if (!r.ok) throw new HttpError(r.status, r.status === 401 ? "GitHub did not accept the token" : `GitHub answered ${r.status}`);
  const j = (await r.json()) as { content: string; sha: string };
  return { feed: JSON.parse(decode(j.content)) as Feed, sha: j.sha };
}

/**
 * Read the newest copy, apply `change` (which returns an error message to stop),
 * write it with the sha it was read at. A 409 means someone wrote in between:
 * read again and re-apply, so their result is kept and checked against.
 */
async function writeFeed(token: string, message: string, change: (feed: Feed) => string | null): Promise<Feed> {
  for (let attempt = 1; ; attempt++) {
    const { feed, sha } = await readFeed(token);
    const stop = change(feed);
    if (stop) throw new Error(stop);
    feed.updated = new Date().toISOString();
    const r = await fetch(API, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      body: JSON.stringify({ message, branch, sha, content: encode(JSON.stringify(feed, null, 2) + "\n") })
    });
    if (r.ok) return feed;
    if ((r.status === 409 || r.status === 422) && attempt < 5) continue;
    throw new HttpError(r.status, r.status === 403 || r.status === 404 ? "the token cannot write to this repository" : `GitHub answered ${r.status}`);
  }
}

/* ---------------------------------------------------------------- page */

type View = { kind: "list" } | { kind: "seat"; seat: Seat2026 } | { kind: "national" };

export function ResultsEntry() {
  const [token, setToken] = useState<string | null>(null);
  const [draftToken, setDraftToken] = useState("");
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [view, setView] = useState<View>({ kind: "list" });
  const [rehearsal, setRehearsal] = useState(false);

  useEffect(() => {
    // Read once on mount: localStorage is not available during the static render.
    branch = new URLSearchParams(location.search).get("branch") || FEED_BRANCH;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRehearsal(branch !== FEED_BRANCH);
    setToken(localStorage.getItem(TOKEN_KEY));
  }, []);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      setFeed((await readFeed(token)).feed);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token]);

  useEffect(() => {
    if (!token || view.kind !== "list") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
    const id = setInterval(refresh, 30000);
    return () => clearInterval(id);
  }, [token, view.kind, refresh]);

  if (!token) {
    return (
      <Shell>
        <h1 className="font-serif text-[32px] leading-tight text-ink">Results entry</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-text-secondary">
          For publishing Gambia 2026 constituency results to the live dashboard. It needs a GitHub fine-grained token for{" "}
          <span className="font-mono text-[13px]">{FEED_REPO}</span> only, with <b>Contents: read and write</b> and a short
          expiry. It is kept in this browser and sent only to GitHub.
        </p>
        <form
          className="mt-6 flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const t = draftToken.trim();
            if (!t) return;
            localStorage.setItem(TOKEN_KEY, t);
            setToken(t);
            setDraftToken("");
          }}
        >
          <label className="text-[13px] text-text-secondary" htmlFor="tok">
            Token
          </label>
          <input
            id="tok"
            type="password"
            autoComplete="off"
            value={draftToken}
            onChange={(e) => setDraftToken(e.target.value)}
            className="rounded-[8px] border border-rule bg-white px-3 py-3 font-mono text-[14px]"
          />
          <button type="submit" className="rounded-[8px] bg-ink px-4 py-3 text-[15px] text-white">
            Save token
          </button>
        </form>
      </Shell>
    );
  }

  const done = (msg: string, next: Feed) => {
    setFeed(next);
    setFlash(msg);
    setView({ kind: "list" });
    window.scrollTo(0, 0);
  };

  return (
    <Shell>
      {rehearsal && (
        <p className="mb-4 rounded-[8px] bg-[#FEF3C7] px-3 py-2 font-mono text-[13px] text-[#78350F]">
          practice run: writing to branch {branch}, not the live site
        </p>
      )}
      {view.kind === "list" && (
        <SeatList
          feed={feed}
          error={error}
          flash={flash}
          onPick={(seat) => {
            setFlash(null);
            setView({ kind: "seat", seat });
          }}
          onNational={() => {
            setFlash(null);
            setView({ kind: "national" });
          }}
          onForget={() => {
            localStorage.removeItem(TOKEN_KEY);
            setToken(null);
            setFeed(null);
          }}
        />
      )}
      {view.kind === "seat" && feed && (
        <SeatForm token={token} feed={feed} seat={view.seat} onBack={() => setView({ kind: "list" })} onDone={done} />
      )}
      {view.kind === "national" && feed && (
        <NationalForm token={token} feed={feed} onBack={() => setView({ kind: "list" })} onDone={done} />
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-[560px] px-4 pb-24 pt-8 text-ink">{children}</main>;
}

/* ---------------------------------------------------------------- list */

function SeatList({
  feed,
  error,
  flash,
  onPick,
  onNational,
  onForget
}: {
  feed: Feed | null;
  error: string | null;
  flash: string | null;
  onPick: (s: Seat2026) => void;
  onNational: () => void;
  onForget: () => void;
}) {
  const [q, setQ] = useState("");
  const acc = useMemo(() => (feed ? acceptedSheets(feed) : new Map()), [feed]);
  const needle = q.trim().toLowerCase();
  const shown = SEATS_2026.filter((s) => !needle || s.name.toLowerCase().includes(needle) || s.region.toLowerCase().includes(needle));

  return (
    <>
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-[28px] text-ink">Results entry</h1>
        <button type="button" onClick={onForget} className="text-[13px] text-text-secondary underline underline-offset-4">
          Forget token
        </button>
      </div>
      <p className="mt-1 font-mono text-[13px] text-text-secondary">
        {feed ? `${acc.size} of 53 declared${feed.national ? " · national in" : ""}` : "loading…"}
      </p>
      {flash && <p className="mt-4 rounded-[8px] border border-[#15803D]/40 bg-[#F0FDF4] px-3 py-3 text-[14px] text-[#14532D]">{flash}</p>}
      {error && <p className="mt-4 rounded-[8px] border border-[#C2410C]/40 bg-[#FFF7ED] px-3 py-3 text-[14px] text-[#7C2D12]">{error}</p>}

      <input
        type="search"
        placeholder="Find a constituency or region"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className="mt-5 w-full rounded-[8px] border border-rule bg-white px-3 py-3 text-[16px]"
      />

      {feed &&
        REGIONS_2026.map((region) => {
          const seats = shown.filter((s) => s.region === region);
          if (!seats.length) return null;
          return (
            <section key={region} className="mt-6">
              <h2 className="text-[12px] uppercase tracking-wide text-text-secondary">{region}</h2>
              <ul className="mt-2 divide-y divide-rule rounded-[8px] border border-rule bg-white">
                {seats.map((s) => {
                  const sheet = acc.get(s.slug);
                  return (
                    <li key={s.slug}>
                      <button type="button" onClick={() => onPick(s)} className="flex w-full items-center justify-between px-3 py-3.5 text-left">
                        <span className="text-[16px]">{s.name}</span>
                        <span className={`font-mono text-[12px] ${sheet ? "text-ink" : "text-text-secondary"}`}>
                          {sheet ? `✓ v${sheet.version}` : "–"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

      {feed && !needle && (
        <button type="button" onClick={onNational} className="mt-8 w-full rounded-[8px] border border-ink px-4 py-3.5 text-[15px]">
          {feed.national ? "Replace the national declaration" : "Enter the IEC national declaration"}
        </button>
      )}
    </>
  );
}

/* --------------------------------------------------------------- forms */

function useCounts(initial?: Record<string, number>) {
  const [raw, setRaw] = useState<string[]>(() => CANDIDATES_2026.map((c) => (initial ? String(initial[c.key]) : "")));
  const parsed = raw.map((v) => (v.trim() === "" ? NaN : Number(v.replace(/[,\s]/g, ""))));
  const complete = parsed.every((n) => Number.isInteger(n) && n >= 0);
  const votes = Object.fromEntries(CANDIDATES_2026.map((c, i) => [c.key, parsed[i]])) as Record<string, number>;
  return { raw, setRaw, complete, votes, total: complete ? parsed.reduce((a, b) => a + b, 0) : 0 };
}

function CountInputs({ raw, setRaw, before }: { raw: string[]; setRaw: (r: string[]) => void; before?: Record<string, number> }) {
  return (
    <div className="mt-5 divide-y divide-rule rounded-[8px] border border-rule bg-white">
      {CANDIDATES_2026.map((c, i) => (
        <label key={c.key} className="flex items-center gap-3 px-3 py-2.5">
          <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: c.color }} aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[15px]">{c.name}</span>
            <span className="block text-[12px] text-text-secondary">
              {c.key}
              {before ? ` · was ${fmt(before[c.key])}` : ""}
            </span>
          </span>
          <input
            inputMode="numeric"
            pattern="[0-9,]*"
            enterKeyHint={i < CANDIDATES_2026.length - 1 ? "next" : "done"}
            value={raw[i]}
            onChange={(e) => {
              const next = [...raw];
              next[i] = e.target.value.replace(/[^\d,]/g, "");
              setRaw(next);
            }}
            className="w-[7.5rem] rounded-[6px] border border-rule px-2 py-2.5 text-right font-mono text-[18px]"
            aria-label={`${c.name} votes`}
          />
        </label>
      ))}
    </div>
  );
}

function Notes({ errors, warnings }: { errors: string[]; warnings: string[] }) {
  if (!errors.length && !warnings.length) return null;
  return (
    <ul className="mt-4 space-y-1 text-[14px]">
      {errors.map((e) => (
        <li key={e} className="text-[#B91C1C]">
          ✗ {e}
        </li>
      ))}
      {warnings.map((w) => (
        <li key={w} className="text-[#B45309]">
          ! {w}
        </li>
      ))}
    </ul>
  );
}

function Summary({ votes, total, registered }: { votes: Record<string, number>; total: number; registered: number }) {
  const ranked = [...CANDIDATES_2026].sort((a, b) => votes[b.key] - votes[a.key]);
  return (
    <table className="mt-5 w-full text-[15px]">
      <tbody>
        {ranked.map((c) => (
          <tr key={c.key} className="border-b border-rule">
            <td className="py-2">
              <span className="mr-2 inline-block h-2.5 w-2.5 rounded-[2px]" style={{ background: c.color }} aria-hidden />
              {c.short}
            </td>
            <td className="py-2 text-right font-mono">{fmt(votes[c.key])}</td>
            <td className="w-16 py-2 text-right font-mono text-text-secondary">{pct(votes[c.key], total)}</td>
          </tr>
        ))}
        <tr>
          <td className="pt-3 text-text-secondary">Total · turnout</td>
          <td className="pt-3 text-right font-mono">{fmt(total)}</td>
          <td className="pt-3 text-right font-mono text-text-secondary">{pct(total, registered)}</td>
        </tr>
      </tbody>
    </table>
  );
}

function FormHead({ title, sub, onBack }: { title: string; sub: string; onBack: () => void }) {
  return (
    <>
      <button type="button" onClick={onBack} className="text-[14px] text-text-secondary">
        ← All constituencies
      </button>
      <h1 className="mt-3 font-serif text-[28px] leading-tight">{title}</h1>
      <p className="mt-1 text-[14px] text-text-secondary">{sub}</p>
    </>
  );
}

function SeatForm({
  token,
  feed,
  seat,
  onBack,
  onDone
}: {
  token: string;
  feed: Feed;
  seat: Seat2026;
  onBack: () => void;
  onDone: (msg: string, feed: Feed) => void;
}) {
  const prev = acceptedSheets(feed).get(seat.slug);
  const c = useCounts();
  const [source, setSource] = useState("IEC declaration");
  const [note, setNote] = useState("");
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const mode = prev ? "fix" : "add";
  const check = c.complete ? prepareSheet(feed, seat, c.votes, mode, source.trim() || "IEC declaration", note.trim() || undefined) : null;
  const blocked = !check || check.same || check.errors.length > 0;

  const publish = async () => {
    setBusy(true);
    setFailure(null);
    try {
      const next = await writeFeed(token, `Result: ${seat.name}${prev ? " (correction)" : ""} · phone`, (f) => {
        const q = prepareSheet(f, seat, c.votes, mode, source.trim() || "IEC declaration", note.trim() || undefined);
        if (q.same) return `${seat.name} is already published with these figures`;
        if (q.errors.length || !q.sheet) return q.errors.join("; ");
        f.sheets.push(q.sheet);
        return null;
      });
      onDone(`Published ${seat.name}${prev ? " correction" : ""}. On the site in about two minutes.`, next);
    } catch (e) {
      setFailure((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <FormHead
        title={seat.name}
        sub={`${seat.region} · ${fmt(seat.registered)} registered${prev ? ` · published v${prev.version}, this will correct it` : ""}`}
        onBack={onBack}
      />
      {!review ? (
        <>
          <CountInputs raw={c.raw} setRaw={c.setRaw} before={prev?.votes} />
          <p className="mt-3 font-mono text-[14px] text-text-secondary">
            {c.complete ? `total ${fmt(c.total)} · turnout ${pct(c.total, seat.registered)}` : "enter all seven counts"}
          </p>
          {check && <Notes errors={check.same ? ["these are exactly the published figures"] : check.errors} warnings={check.warnings} />}
          <label className="mt-5 block text-[13px] text-text-secondary">
            Source
            <input value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 w-full rounded-[8px] border border-rule bg-white px-3 py-3 text-[16px] text-ink" />
          </label>
          {prev && (
            <label className="mt-3 block text-[13px] text-text-secondary">
              Why the correction
              <input value={note} onChange={(e) => setNote(e.target.value)} className="mt-1 w-full rounded-[8px] border border-rule bg-white px-3 py-3 text-[16px] text-ink" />
            </label>
          )}
          <button
            type="button"
            disabled={blocked}
            onClick={() => setReview(true)}
            className="mt-6 w-full rounded-[8px] bg-ink px-4 py-3.5 text-[16px] text-white disabled:opacity-30"
          >
            Review
          </button>
        </>
      ) : (
        <>
          <p className="mt-5 text-[15px]">Check these against the declaration before publishing.</p>
          <Summary votes={c.votes} total={c.total} registered={seat.registered} />
          {check && <Notes errors={[]} warnings={check.warnings} />}
          {failure && <Notes errors={[failure]} warnings={[]} />}
          <button
            type="button"
            disabled={busy}
            onClick={publish}
            className="mt-6 w-full rounded-[8px] bg-accent px-4 py-3.5 text-[16px] text-white disabled:opacity-50"
          >
            {busy ? "Publishing…" : prev ? `Publish correction (v${prev.version + 1})` : "Publish"}
          </button>
          <button type="button" disabled={busy} onClick={() => setReview(false)} className="mt-3 w-full px-4 py-3 text-[15px] text-text-secondary">
            Edit the figures
          </button>
        </>
      )}
    </>
  );
}

function NationalForm({
  token,
  feed,
  onBack,
  onDone
}: {
  token: string;
  feed: Feed;
  onBack: () => void;
  onDone: (msg: string, feed: Feed) => void;
}) {
  const c = useCounts(feed.national?.votes);
  const [source, setSource] = useState("IEC declaration");
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const acc = acceptedSheets(feed);
  const gaps = c.complete
    ? CANDIDATES_2026.flatMap((cand) => {
        const sum = [...acc.values()].reduce((a, s) => a + s.votes[cand.key], 0);
        const d = c.votes[cand.key] - sum;
        return d ? [`${cand.short}: constituencies sum to ${fmt(sum)}, national ${d > 0 ? "+" : ""}${fmt(d)}`] : [];
      })
    : [];
  const unchanged = !!feed.national && c.complete && sameVotes(feed.national.votes, c.votes);

  const publish = async () => {
    setBusy(true);
    setFailure(null);
    try {
      const next = await writeFeed(token, "Result: IEC national declaration · phone", (f) => {
        f.national = { votes: c.votes, at: new Date().toISOString(), source: source.trim() || "IEC declaration" };
        return null;
      });
      onDone("Published the national declaration.", next);
    } catch (e) {
      setFailure((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <FormHead title="National declaration" sub={`As the IEC chairman announces it · ${acc.size} of 53 constituencies in`} onBack={onBack} />
      <CountInputs raw={c.raw} setRaw={c.setRaw} />
      <p className="mt-3 font-mono text-[14px] text-text-secondary">
        {c.complete ? `total ${fmt(c.total)} · turnout ${pct(c.total, REGISTERED_2026)}` : "enter all seven counts"}
      </p>
      <Notes errors={failure ? [failure] : []} warnings={gaps} />
      {gaps.length > 0 && <p className="mt-2 text-[13px] text-text-secondary">Gaps are published as they are and shown on the dashboard.</p>}
      <label className="mt-5 block text-[13px] text-text-secondary">
        Source
        <input value={source} onChange={(e) => setSource(e.target.value)} className="mt-1 w-full rounded-[8px] border border-rule bg-white px-3 py-3 text-[16px] text-ink" />
      </label>
      <button
        type="button"
        disabled={!c.complete || busy || unchanged}
        onClick={publish}
        className="mt-6 w-full rounded-[8px] bg-accent px-4 py-3.5 text-[16px] text-white disabled:opacity-30"
      >
        {busy ? "Publishing…" : unchanged ? "Already published" : "Publish national declaration"}
      </button>
    </>
  );
}
