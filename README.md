# balisa50.github.io

Source for [balisa50.github.io](https://balisa50.github.io), the portfolio of
Abdoulie Balisa: research, projects, CV and contact.

## Stack

- Next.js (App Router), React and TypeScript, exported as a static site
- Tailwind CSS
- Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to
  `main`

## Running locally

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # static export to out/
```

## Design

The page is black and white with one gold (`--tone` in `app/site.css`). In a
chart, gold marks my own figure. The app recordings in `public/clips` are the
running apps. The code on the pages is copied from each project's repository at
a fixed commit (`lib/excerpts.json`).

## Where the numbers come from

| On the page | Source |
| --- | --- |
| 2074 projection, what-if table | `lib/viz/pop.json`, `lib/viz/model.json`, from `independent_projection.py` |
| Held-out years | `lib/viz/oot.json`, from `backtest()` in `leecarter.py` |
| Interval widths | `lib/viz/e0.json`, from `horizon_divergence.csv` |
| Thirty countries, cough study | `lib/viz/sigma.json`, `lib/viz/cough.json`, from the two paper repositories |
| Insurance claims | `lib/viz/life.json`, from `pipeline_results.json` |
| 2026 election | `public/data/gambia-2026.json` |

`node scripts/check-projection.mjs` compares the projection in the browser with
the Python one.

## Where the content lives

```
components/studies/  the project pages, one file each
lib/projects.ts      projects, profile, experience, education
lib/papers.ts        working papers
lib/cards.ts         project text on Home and Work
cv/cv.tex            CV source; cv/build.sh compiles it to public/
public/papers/       paper PDFs, copied from each project's repository
pdf/                 the print portfolio, not published on the site
```

The CV and the paper PDFs are built from their LaTeX sources. Edit the source,
not the PDF.

## Licence

MIT. See [LICENSE](LICENSE).
