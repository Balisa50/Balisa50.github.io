# Election night runbook: Gambia, 5 December 2026

The live tab reads `public/data/gambia-2026.json` on GitHub. Three things can write to it:

1. **The night watcher.** Claude, running on a loop, reads the news sites and publishes a result once two outlets agree.
2. **The phone page**, at https://balisa50.github.io/results-entry/, for anything you hear first or the watcher missed.
3. **The terminal**, `pnpm result …`, which does the same as the phone page.

All three run the same checks and write through GitHub's API. If two write at once, the second one rereads and checks again,
so nothing is overwritten or duplicated. Each write redeploys the site in about 2 minutes, and open pages pick it up on their next 20-second check.

## Before Saturday (5 minutes, once)

1. **Make a phone token.** Go to GitHub → Settings → Developer settings → Fine-grained tokens → Generate.
   - Repository access: *Only* `Balisa50/Balisa50.github.io`.
   - Permissions: *Contents: Read and write*. Nothing else.
   - Expiry: 7 days.
2. **Practise.** On your phone, open https://balisa50.github.io/results-entry/?branch=feed-rehearsal, paste the token, and
   publish a made-up result. The yellow bar means it writes to the practice branch, not the live site.
   Then open the page without `?branch=…` and check it says `0 of 53 declared`.

## Saturday evening: start the watcher

Leave the laptop on, plugged in and awake. In the Claude app, in the `portfolio` folder, send:

```
/loop Read ELECTION-WATCH.md and do one round of the election-night watch.
```

It sets its own pace: every 5 minutes through the night, slower either side. It only publishes when two outlets agree.
It reports what it published, what is waiting for a second outlet, and any conflict. **Conflicts are yours to settle**:
check the IEC announcement, then use the phone page.

```
pnpm sighting status        # what the watcher has seen, published, or is unsure about
```

## The phone page

Tap a constituency, type the seven counts, press *Review*, check them against the announcement, then press *Publish*.
A constituency that is already published opens as a correction, with the old figures shown under each box.
The national declaration has its own button at the bottom of the list.

## The terminal (same as the phone)

Counts go in **ballot order: NPP UDP UNITE TOURAY PAP DARBO GIBBA**, or as `KEY=n`.

```
pnpm result add "Banjul South" 3641 857 120 300 40 12 9 --source "IEC, QTV"
pnpm result fix "Banjul South" 3641 867 120 300 40 12 9 --note "IEC corrected UDP"
pnpm result national 500000 300000 100000 50000 20000 15000 15000 --source "IEC chairman"
pnpm result status
pnpm result remove "Banjul South"
```

These write to GitHub directly, so run `git pull` in the folder before committing anything else that night.

## Rules

- **Unofficial.** The page says so. Never call a winner. The marker only says the lead is bigger than the register of the
  seats still to declare, and that the IEC declares the winner.
- Declared constituency totals only: no leaks, partial counts, party claims or projections.
- Never put test data in the live file. Practise on `feed-rehearsal`.
- A correction shows on the page; a wrong number is worse than a late one. When in doubt, wait.
- After the election, revoke the phone token on GitHub.
