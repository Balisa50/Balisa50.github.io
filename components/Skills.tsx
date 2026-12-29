/** The tools, in three plain groups. What each one was used for is on the project pages. */
const GROUPS: [string, string][] = [
  ["Statistics and machine learning", "Python and R, for Bayesian inference (PyMC, MCMC), Lee-Carter mortality models, survival analysis (lifelines), conformal prediction, scikit-learn, PyTorch, UMAP, HDBSCAN, Pandas, NumPy and SQL."],
  ["Language models", "Retrieval (RAG), pgvector, sentence-transformers, output validation, NVIDIA NIM and Groq."],
  ["Systems and delivery", "TypeScript, Next.js, FastAPI, PostgreSQL, Prisma, Supabase, Vercel and Docker."]
];

export function Skills() {
  return (
    <section id="skills" data-room="ink" aria-labelledby="skills-heading" className="scroll-mt-16">
      <div className="mx-auto w-full max-w-shell px-5 py-20 sm:px-[4vw] sm:py-28">
        <h2 id="skills-heading" className="display text-[clamp(2.11rem,4.4vw,3.83rem)]">Tools I work with</h2>
        <div className="tools">
          {GROUPS.map(([name, items]) => <div key={name}><h3>{name}</h3><p>{items}</p></div>)}
        </div>
      </div>
    </section>
  );
}
