# Election night runbook — Gambia, 5 December 2026

The live tab on the dashboard reads `public/data/gambia-2026.json`. Every result goes in through
`scripts/result.ts`. The script checks the result, shows it back, asks you to confirm, then commits and
pushes it. Pages redeploys in about 2 minutes, and open browsers pick the result up on their next 20-second poll.

Run every command from the `portfolio` folder.

## Before polls close (~5 pm)

```
git pull
pnpm result status            # should say 0 of 53
```

Open https://balisa50.github.io/ and keep it in one tab, and the IEC / QTV / Foroyaa / The Point live feeds in others.

## Each constituency, as the IEC declares it

Counts go in **ballot order: NPP UDP UNITE TOURAY PAP DARBO GIBBA**
(Barrow, Darboe, Bensouda, Touray, Manneh, Darbo, Gibba).

```
pnpm result add "Banjul South" 3641 857 120 300 40 12 9 --source "IEC, QTV"
```

If you are unsure of the order, name each count instead:

```
pnpm result add bakau NPP=5060 UDP=5706 UNITE=700 TOURAY=500 PAP=60 DARBO=30 GIBBA=20 --source "IEC"
```

- Short or alternative names work: `bakau`, `talinding`, `wuli-east`, `upper-niumi`. An ambiguous one such as `foni` is refused and lists the matches.
- The tool refuses a count higher than the constituency's register, a missing candidate, or a repeat.
- It warns, but does not block, on turnout above 97% or below 30%.
- Read the table it prints, comparing it with the broadcast, before typing `y`.

## A figure was wrong

```
pnpm result fix "Banjul South" 3641 867 120 300 40 12 9 --note "IEC corrected UDP"
```

This publishes version 2. The dashboard replaces the earlier figure and marks the seat with a black dot.
If a result should never have gone in at all, run `pnpm result remove "Banjul South"`.

## Progress

```
pnpm result status            # totals, turnout, and which seats are still to come
```

## The IEC's national declaration

```
pnpm result national 500000 300000 100000 50000 20000 15000 15000 --source "IEC chairman"
```

The tool prints any candidate whose national figure differs from the sum of the constituencies.
That is expected if the IEC's total includes something the constituency figures don't, so publish it anyway.
The dashboard then shows the gaps openly in the reconciliation table.

## Rules

- **Unofficial.** The page says so. Never call a winner yourself: the marker only says the lead
  exceeds the register of the seats still to declare, and that "the IEC declares the winner".
- Enter only declared results, never leaks or projections.
- Keep `public/data/gambia-2026.json` real. Never commit test data to it.
- If `git push` fails (no network), the result is still saved locally. Fix the connection and run `git push`.
- If you're unsure about a figure, wait for a second source. A correction is visible on the page; a delay isn't.
