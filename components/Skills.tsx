import { LOGOS } from "@/lib/logos";

type Tool = [name: string, logo: keyof typeof LOGOS];

/** The tools by their own marks. Methods have no logo, so they stay in words. */
const GROUPS: { name: string; tools: Tool[]; also: string }[] = [
  {
    name: "Statistics and machine learning",
    tools: [["Python", "python"], ["R", "r"], ["PyTorch", "pytorch"], ["scikit-learn", "scikitlearn"], ["pandas", "pandas"], ["NumPy", "numpy"]],
    also: "Bayesian inference with PyMC and MCMC, Lee-Carter mortality models, survival analysis with lifelines, conformal prediction, UMAP, HDBSCAN and SQL."
  },
  {
    name: "Language models",
    tools: [["Hugging Face", "huggingface"], ["NVIDIA NIM", "nvidia"]],
    also: "Retrieval (RAG), pgvector, sentence-transformers, output validation and Groq."
  },
  {
    name: "Systems and delivery",
    tools: [["TypeScript", "typescript"], ["Next.js", "nextdotjs"], ["FastAPI", "fastapi"], ["PostgreSQL", "postgresql"], ["Prisma", "prisma"], ["Supabase", "supabase"], ["Vercel", "vercel"], ["Docker", "docker"]],
    also: ""
  }
];

export function Skills() {
  return (
    <section id="skills" data-room="ink" aria-labelledby="skills-heading" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-[4vw] sm:py-28">
        <h2 id="skills-heading" className="display text-[clamp(2.11rem,4.4vw,3.83rem)]">Tools I work with</h2>
        {GROUPS.map((g) => (
          <div key={g.name} className="kit">
            <h3>{g.name}</h3>
            <div>
              <ul>
                {g.tools.map(([name, logo]) => (
                  <li key={name}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOGOS[logo]} /></svg>
                    <span>{name}</span>
                  </li>
                ))}
              </ul>
              {g.also && <p>{g.also}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
