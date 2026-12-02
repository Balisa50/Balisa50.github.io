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

## Where the content lives

```
lib/projects.ts      projects, profile, experience, education
lib/papers.ts        working papers
lib/case-studies.ts  long-form case studies
cv/cv.tex            CV source; cv/build.sh compiles it to public/
public/papers/       paper PDFs, copied from each project's repository
```

The CV and the paper PDFs are built from their LaTeX sources. Edit the source,
not the PDF.

## Licence

MIT. See [LICENSE](LICENSE).
