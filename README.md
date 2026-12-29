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

## How the design works

The page is black, white and photographs. The code pictures in `public/img` are
the projects' own source, rendered at an angle with shallow focus. Two muted
tones appear only inside charts: sand is anything borrowed or assumed, steel is
what was measured in the place itself (`app/globals.css`).

The visuals in `components/viz` are drawn from real output of the project
repositories:

| Visual | Data |
| --- | --- |
| Opening picture and 1,000 futures | `public/data/futures.bin`, from `independent_projection.py` |
| Stop the model early | `lib/viz/oot.json`, from `backtest()` in `leecarter.py`, cut-offs 1980 to 2015 |
| Verse map (plain WebGL) | `public/data/ayat.bin`, from AYAT's `verses.json` |
| Cough and mortality charts | results files in the two paper repositories |
| NOVA, insurance | `validation_report.json`, `pipeline_results.json` |

## Where the content lives

```
lib/projects.ts      projects, profile, experience, education
lib/papers.ts        working papers
lib/rooms.ts         what each project room says
lib/systems.ts       the parts of each system, for the clickable maps
lib/case-studies.ts  long-form case studies
cv/cv.tex            CV source; cv/build.sh compiles it to public/
public/papers/       paper PDFs, copied from each project's repository
```

The CV and the paper PDFs are built from their LaTeX sources. Edit the source,
not the PDF.

## Licence

MIT. See [LICENSE](LICENSE).
