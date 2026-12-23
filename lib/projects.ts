/**
 * Canonical project list. Single source of truth for the grid, status API,
 * and roadmap easter egg.
 */
export type ProjectStatus = "live" | "in-progress" | "planning";

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  tech: string[];
  github?: string;
  githubRepo?: string; // owner/repo for API calls
  codePrivate?: boolean;
  demo?: string;
  articleUrl?: string;
  status: ProjectStatus;
  progress?: number;
  launchLabel?: string;
  metric?: string;
  accent: "cyan" | "pink" | "violet";
  fallbackStars: number;
  featured?: boolean;
  figure?: { src: string; alt: string };
}

export const PROJECTS: Project[] = [
  {
    slug: "election-night",
    figure: { src: "/figures/election-night.png", alt: "The 2021 presidential election replayed: every constituency result checked, reconciled exactly to the IEC's national totals, and read against the previous election." },
    title: "The Gambia Votes",
    tagline: "A live results and analysis system for the Gambian presidential election",
    description:
      "The Gambia publishes no machine-readable election results, and the two public transcriptions of the 2021 constituency results disagree in 24 places. This system reconciles them to the IEC's national totals exactly, with 6 corrections found by an exhaustive search. Every constituency declaration is checked against the register before publication. A result is published only once two outlets report identical figures. Each result is then compared with the last election: swing, whether it was uniform, seats that changed hands, fragmentation and volatility. It replays 2021 and runs live on the 5 December 2026 election.",
    tech: ["TypeScript", "Next.js 16", "React", "SVG", "Node", "GitHub API"],
    github: "https://github.com/Balisa50/Balisa50.github.io",
    githubRepo: "Balisa50/Balisa50.github.io",
    demo: "https://balisa50.github.io/#election",
    status: "live",
    metric: "53 of 53 constituencies reconciled to the IEC's totals exactly · two-outlet rule for every live result",
    accent: "cyan",
    fallbackStars: 0
  },
  {
    slug: "gambia-population-projection",
    figure: { src: "/figures/gambia-2074-projection.png", alt: "This projection reaches 4.66 million by 2074, about 0.7 million under the UN medium variant. It is based on the 2024 census; the UN's was finalised before it." },
    title: "The Gambia 2074",
    tagline: "An independent population projection for The Gambia to 2074",
    description:
      "The Gambia's official population projections were prepared before its 2024 census. This project builds an independent projection from the census itself, and places the population at 4.66 million in 2074, about 0.7 million below the United Nations figure. As a check on the method, the model reproduces the UN's own projection to within 1 percent when given the UN's inputs. Mortality is modelled with three versions of the Lee-Carter method, and the projection is run over 1,000 simulated futures to show the range of likely outcomes.",
    tech: ["Python", "PyMC", "MCMC", "NumPy", "Pandas", "Matplotlib"],
    github: "https://github.com/Balisa50/gambia-population-projection",
    githubRepo: "Balisa50/gambia-population-projection",
    articleUrl: "https://balisa50.github.io/research/gambia-2074",
    status: "live",
    metric: "4.66 million by 2074 (95% interval 4.35 to 4.98 million) · reproduces the UN projection within 1% from the same inputs",
    accent: "violet",
    fallbackStars: 0,
    featured: true
  },
  {
    slug: "nova",
    figure: { src: "/figures/nova-quality.png", alt: "The four steps from describing your columns to downloading the CSV, and the four checks every batch has to pass." },
    title: "NOVA",
    tagline: "Synthetic financial data, generated from rules or learned from real records",
    description:
      "Banks in West Africa hold customer data they cannot share, and for many rural borrowers the data was never collected. NOVA generates realistic synthetic data in two ways: from a description of the columns and the rules between them, or by learning from a real dataset with a conditional tabular GAN that I implemented from scratch in PyTorch. Every dataset passes four checks before release: its statistics match the real data (similarity 0.94), relationships between columns are preserved (correlation error 0.05), a model trained on it reaches 92 percent of the accuracy of one trained on real data, and only 1.1 percent of its records are near-copies of real ones.",
    tech: ["Python", "PyTorch", "CTGAN", "FastAPI", "Next.js 16", "scikit-learn"],
    github: "https://github.com/Balisa50/nova",
    githubRepo: "Balisa50/nova",
    demo: "https://nova-fin.vercel.app",
    status: "live",
    metric: "Four quality checks on every dataset · train-on-synthetic score 0.92 · seven ready-made financial domains",
    accent: "pink",
    fallbackStars: 0,
    featured: true
  },
  {
    slug: "gambia-legal-aid",
    figure: { src: "/figures/legal-aid.png", alt: "Ask in plain English and the answer names the Act and section it came from." },
    title: "Gambia Legal Aid",
    tagline: "Answers to legal questions, grounded in the text of Gambian law",
    description:
      "Legal advice in The Gambia is costly, the statutes are spread across separate PDF files, and an invented answer to a legal question can cause real harm. This system answers questions from 13 Acts of Parliament. Every answer names the section it relies on, or states that the Acts do not cover the question. Before an answer is shown, a validator checks each citation against the retrieved text: section numbers that do not exist are removed, quotation marks are allowed only around the exact wording of the Act, and a claim attached to the wrong section is caught.",
    tech: ["Python", "RAG", "Vector search", "FastAPI", "Next.js"],
    github: "https://github.com/Balisa50/gamba-legal-aid",
    githubRepo: "Balisa50/gamba-legal-aid",
    codePrivate: true,
    demo: "https://gambia-legal-aid-ab.vercel.app/",
    status: "live",
    metric: "Cites the section or declines to answer · 13 Acts · every citation checked before it is shown",
    accent: "cyan",
    fallbackStars: 0,
    featured: true
  },
  {
    slug: "balisa",
    title: "Balisa",
    tagline: "A voice agent that runs my Windows laptop while I talk to it",
    description:
      "I say its name and then what I want, and it does it on my own PC: it finds a file, reads a page, plays a named reciter or a podcast, or works through a long job by itself in a window of its own. A language model chooses the steps, but the program around it decides what is allowed and what is true. Nothing is deleted, sent or bought before I say yes, a job is only finished when a check of the page agrees, and a number is only noted if a page it read contains it. It runs on free model tiers, with the wake word and my recordings kept on the laptop.",
    tech: ["Python", "Gemini Live API", "Windows UI Automation", "Vosk", "PyQt6", "SQLite", "LoRA"],
    github: "https://github.com/Balisa50/balisa",
    githubRepo: "Balisa50/balisa",
    codePrivate: true,
    status: "in-progress",
    metric: "30 pages from one order · 21 of 24 unseen commands · asks before it deletes, sends or buys",
    accent: "cyan",
    fallbackStars: 0,
    featured: true
  },
  {
    slug: "credit-risk-scorecard",
    figure: { src: "/figures/credit-discrimination.png", alt: "The scorecard dashboard: portfolio summary with Gini and KS reported on the test book, above the Information Value table that drives feature selection." },
    title: "Credit Risk Scorecard",
    tagline: "A credit scorecard for West African microfinance, following Basel II",
    description:
      "Loan officers in West African microfinance often make lending decisions without data tools to support them. I built a credit scorecard following the Basel II approach, from data preparation through to validation. Tested on a later group of loans than it was trained on, it reaches a Gini of 0.27 and a KS of 0.21. Both fall below the levels expected in production, and I report them as such; the limit comes from the synthetic training data rather than the model. A stress test showed something more useful: defaults rose from 12.3 to 15.9 percent while the population-stability measure barely moved (0.002), because the shock came from the wider economy, which no borrower-level feature captures.",
    tech: ["Python", "scikit-learn", "Pandas", "Next.js", "Recharts"],
    github: "https://github.com/Balisa50/credit-risk-scorecard",
    githubRepo: "Balisa50/credit-risk-scorecard",
    demo: "https://credit-risk-ab.vercel.app/",
    status: "live",
    metric: "Gini 0.27 · KS 0.21 on later loans · the stability check missed a one-third rise in defaults",
    accent: "pink",
    fallbackStars: 0,
    featured: true
  },
  {
    slug: "forge",
    figure: { src: "/figures/forge.png", alt: "The FORGE landing page: commit to a schedule, then prove the work with real commits and a deployed URL." },
    title: "FORGE",
    tagline: "A mentored learning platform where progress has to be demonstrated",
    description:
      "A learning platform in which a week of study only counts once it has been demonstrated. Each learner follows one of 13 career roadmaps, lasting 12 to 43 weeks, with a mentor. Before a week is recorded, the platform checks it against the learner's actual GitHub commits and deployed work, so nothing is self-reported. Mentors release and approve each week, and learners who finish receive a signed certificate that an employer can verify. It also includes a practice engine for the actuarial Exams P and FM, which generates graded, non-repeating questions with interactive diagrams.",
    tech: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "NextAuth v5", "KaTeX"],
    github: "https://github.com/Balisa50/forge",
    githubRepo: "Balisa50/forge",
    demo: "https://forge-ab.vercel.app",
    status: "in-progress",
    progress: 90,
    metric: "13 roadmaps · 385 video resources · one-to-one mentoring · verified progress",
    accent: "cyan",
    fallbackStars: 0
  },
  {
    slug: "hireiq",
    figure: { src: "/figures/hireiq.png", alt: "The hiring dashboard with ranked, scored candidates." },
    title: "HireIQ",
    tagline: "Adaptive interviews in place of application forms",
    description:
      "An application form cannot ask a follow-up question when an answer is thin, so hiring teams often end up judging polished CVs rather than ability. HireIQ replaces the form with a conversation. A language model adapts each question to the candidate's previous answer, and the hiring team receives a scored, ranked report for every candidate. It covers the whole process: posting the role, generating questions, adapting follow-ups, scoring, and a PDF report at the end.",
    tech: ["Python", "FastAPI", "NVIDIA NIM", "Next.js 14", "Supabase", "WeasyPrint"],
    github: "https://github.com/Balisa50/hireiq",
    githubRepo: "Balisa50/hireiq",
    demo: "https://hireiq-ab.vercel.app",
    status: "in-progress",
    progress: 95,
    launchLabel: "95% complete",
    metric: "Adaptive interviews · ranked scoring · PDF reports",
    accent: "violet",
    fallbackStars: 0
  },
  {
    slug: "ayat",
    figure: { src: "/figures/ayat-cloud.png", alt: "6,236 texts embedded and positioned by semantic similarity, coloured by revelation period." },
    title: "AYAT",
    tagline: "An interactive map of the Qur'an, arranged by meaning",
    description:
      "Most Qur'an apps present the text as a list of 6,236 numbered verses, which hides how often passages refer to one another. AYAT places every verse on a three-dimensional map where verses with similar meaning sit close together, built with sentence embeddings and rendered in Three.js. A reader can ask a question in plain language, and the map rearranges itself around the most relevant verses in about 22 milliseconds, entirely in the browser. When nothing in the text addresses the question, it says so.",
    tech: ["Python", "sentence-transformers", "UMAP", "HDBSCAN", "transformers.js", "Next.js 16", "Three.js", "LLM API"],
    github: "https://github.com/Balisa50/ayat",
    githubRepo: "Balisa50/ayat",
    demo: "https://ayat-ab.vercel.app/",
    status: "live",
    metric: "6,236 verses rearranged in about 22 ms, entirely in the browser",
    accent: "violet",
    fallbackStars: 0
  },
  {
    slug: "vantage",
    figure: { src: "/figures/vantage.png", alt: "The daily technology brief the pipeline produces unattended." },
    title: "VANTAGE",
    tagline: "A daily technology briefing, produced automatically",
    description:
      "Hundreds of thousands of technology articles are published every day, and most add little. VANTAGE gathers stories from six regions, covering startups, policy, large technology firms, markets, infrastructure and AI. It writes a short summary of each and scores it by significance, so the briefing can be skimmed rather than read in full. It runs once a day without manual input.",
    tech: ["Next.js", "TypeScript", "AI synthesis", "Vercel"],
    github: "https://github.com/Balisa50/vantage",
    githubRepo: "Balisa50/vantage",
    demo: "https://vantage-ab.vercel.app/",
    status: "live",
    metric: "Runs daily without manual input · every story scored",
    accent: "cyan",
    fallbackStars: 0
  },
  {
    slug: "dalasi-pulse",
    figure: { src: "/figures/dalasi-forecast.png", alt: "Dalasi exchange-rate forecast with the confidence band around it." },
    title: "Dalasi Pulse",
    tagline: "Exchange-rate and remittance forecasting for The Gambia",
    description:
      "Remittances make up about 20 percent of The Gambia's GDP, yet most families have no way to anticipate how the dalasi will move. Dalasi Pulse forecasts the dalasi against major currencies and models remittance corridors, using live rates from the Central Bank of The Gambia and macroeconomic data from the World Bank. Six-month forecasts are shown with confidence intervals, alongside a short plain-language summary for readers who do not work with charts.",
    tech: ["Python", "Pandas", "Next.js", "CBG API", "World Bank data"],
    github: "https://github.com/Balisa50/dalasi-pulse",
    githubRepo: "Balisa50/dalasi-pulse",
    codePrivate: true,
    demo: "https://dalasi-ab.vercel.app/",
    status: "live",
    metric: "Six-month dalasi forecasts with confidence intervals",
    accent: "pink",
    fallbackStars: 0
  },
  {
    slug: "bs-real-estate",
    title: "BS Real Estate",
    tagline: "Website and listings system for a Gambian property firm",
    description:
      "A client website for a property firm in The Gambia, built so that its staff can manage their own listings without a developer. It includes a private administration dashboard with restricted login, and the firm's real listings throughout. Built with Next.js 16 and Prisma 7.",
    tech: ["Next.js 16", "Prisma 7", "TypeScript", "Tailwind"],
    github: "https://github.com/Balisa50/bs-real-estate",
    githubRepo: "Balisa50/bs-real-estate",
    codePrivate: true,
    demo: "https://bs-real-estate-fawn.vercel.app/",
    status: "live",
    metric: "Client project with a self-managed listings system",
    accent: "cyan",
    fallbackStars: 0
  },
  {
    slug: "life-insurance-risk",
    figure: { src: "/figures/life-var.png", alt: "Monte Carlo claims distribution over 5,000 scenarios with the 95 and 99 percent value-at-risk points." },
    title: "Life Insurance Risk Model",
    tagline: "An actuarial risk model for Sub-Saharan Africa",
    description:
      "Standard actuarial models are calibrated on US and UK data and understate the constant background mortality that dominates in Sub-Saharan Africa. Using synthetic data, I built the model from the mortality table upward to demonstrate the method: Gompertz-Makeham mortality, select-and-ultimate tables, a Cox proportional hazards model, and Monte Carlo simulation of claims over 5,000 scenarios. The Cox model reaches a C-index of 0.765 on a held-out 30 percent of the data. Baseline value-at-risk is $8.19 million against mean claims of $6.04 million; under a 1.6 times mortality shock, mean claims rise to $9.59 million, above the 1-in-200 capital requirement.",
    tech: ["Python", "lifelines", "NumPy", "Next.js", "Recharts"],
    github: "https://github.com/Balisa50/life-insurance-risk",
    githubRepo: "Balisa50/life-insurance-risk",
    demo: "https://life-insurance-ab.vercel.app/",
    status: "live",
    metric: "Cox model C-index 0.77 on synthetic data · 5,000 Monte Carlo scenarios",
    accent: "violet",
    fallbackStars: 0,
    featured: true
  }
];


export const PROFILE = {
  name: "Balisa",
  fullName: "Abdoulie Balisa",
  title: "Statistics student. Statistical modelling, machine learning, and the software around them.",
  email: "abdouliebalisa904@gmail.com",
  github: "https://github.com/Balisa50",
  githubHandle: "Balisa50",
  linkedin: "https://www.linkedin.com/in/abalisa",
  linkedinHandle: "abalisa",
  location: "Fajikunda, The Gambia",
  cv: "/Abdoulie-Balisa-CV.pdf",
  tagline: "Retrieval and forecasting systems, and the checks around them."
} as const;

/* ----------------------------------------------------------------- */
/*  Skills - grouped for the skills section                          */
/* ----------------------------------------------------------------- */

export interface SkillGroup {
  title: string;
  items: string[];
}

export const SKILLS: SkillGroup[] = [
  {
    title: "AI & LLMs",
    items: [
      "Agentic systems",
      "LLM integration",
      "Prompt engineering",
      "Fine-tuning",
      "RAG pipelines",
      "ML engineering"
    ]
  },
  {
    title: "AI Software Engineering",
    items: [
      "Python + FastAPI",
      "TypeScript + Next.js",
      "Tailwind, React",
      "Prisma, Postgres, SQLite",
      "Playwright, SSE, Docker"
    ]
  },
  {
    title: "Data Science",
    items: [
      "Pandas, NumPy, scikit-learn",
      "Feature engineering",
      "Time-series & forecasting",
      "Plotly, Matplotlib",
      "SQL, ETL"
    ]
  },
  {
    title: "Statistics & Actuarial",
    items: [
      "Probability & inference",
      "Regression analysis",
      "Statistical modelling in R",
      "Actuarial science (learning)",
      "Survival + risk modelling (learning)"
    ]
  }
];

/* ----------------------------------------------------------------- */
/*  Certifications                                                   */
/* ----------------------------------------------------------------- */

export interface Certificate {
  name: string;
  issuer: string;
  date?: string;
  credentialUrl?: string;
  category: "ai" | "data" | "software" | "other";
}

export const CERTIFICATES: Certificate[] = [
  {
    name: "Software Engineering",
    issuer: "PLP Academy",
    date: "2026",
    credentialUrl: "/certs/SOFTWARE ENGINEER - PLP ACADEMY.pdf",
    category: "software"
  },
  {
    name: "AI Engineering",
    issuer: "Udemy",
    date: "2026",
    credentialUrl: "/certs/UDEMY -AI ENGINEERING.jpg",
    category: "ai"
  },
  {
    name: "Prompt Engineering",
    issuer: "DataCamp",
    date: "2024",
    credentialUrl: "/certs/Prompt Engineering-Datacamp.pdf",
    category: "ai"
  },
  {
    name: "Data Science Bootcamp",
    issuer: "Axia Africa",
    date: "2024",
    credentialUrl: "/certs/DATA SCIENCE - AXIA AFRICA.pdf",
    category: "data"
  },
  {
    name: "Associate Data Scientist",
    issuer: "DataCamp",
    date: "2024",
    category: "data"
  },
  {
    name: "Data Science Career Track",
    issuer: "DataCamp",
    date: "2024",
    category: "data"
  },
  {
    name: "AI Ethics",
    issuer: "DataCamp",
    date: "2024",
    category: "ai"
  },
  {
    name: "Frontend Engineering Bootcamp",
    issuer: "Techy Jaunt",
    date: "2023",
    category: "software"
  },
  {
    name: "Peer Tutor Certification",
    issuer: "TechUp Africa",
    date: "2024",
    category: "other"
  }
];

/* ----------------------------------------------------------------- */
/*  Experience                                                       */
/* ----------------------------------------------------------------- */

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  bullets: string[];
}

export const EXPERIENCE: Experience[] = [
  {
    // Self-directed, not employment, and labelled so it cannot be read as a job.
    // An earlier version named a product (ColdPilot) the work page does not
    // list and counted FORGE as shipped while it sat at 90%.
    company: "Self-directed",
    role: "Independent research and engineering",
    period: "2024 - present",
    location: "Alongside the degree",
    bullets: [
      "Three working papers asking whether a model, or the uncertainty it reports, survives being moved to a country it was not fitted on. Unrefereed, with code.",
      "Eleven projects built end to end, from data pipeline to model to deployed interface: nine live, two in progress. Most are open source; client and data-licensed work stays private.",
      "Corrected my own published results more than once, including a projection re-based after the 2024 census and a model whose apparent accuracy was an artefact of the train-test split."
    ]
  },
  {
    company: "BS Real Estate",
    role: "Freelance Web Developer",
    period: "Jun 2026 · contract",
    location: "The Gambia",
    bullets: [
      "Built a real estate website with a private admin dashboard for a property firm in The Gambia, so the team manages their own listings without touching code.",
      "Built with Next.js 16 and Prisma 7, with an admin-only login and the firm's real listings.",
      "Handled the design, the listings dashboard and the deployment."
    ]
  },
  {
    company: "TechUp Africa",
    role: "Peer Tutor",
    period: "2024",
    location: "Remote",
    bullets: [
      "Mentored learners through the data science curriculum: Python, pandas, statistics, and project reviews.",
      "Ran code-review sessions and helped unblock learners on ML fundamentals."
    ]
  },
  {
    company: "Lujo Heights Real Estate",
    role: "AI Automation Developer",
    period: "Mar 2024 · 3-week contract",
    location: "Remote · Nigeria",
    bullets: [
      "Short-term engagement to automate their manual lead pipeline, built a Python script that pulled CRM data and tagged prospects as Hot, Warm, or Cold based on engagement signals.",
      "Wired up n8n workflows to route leads automatically so the sales team stopped doing it by hand.",
      "Handed over a working system with a short guide at the end of the three weeks."
    ]
  }
];

/* ----------------------------------------------------------------- */
/*  Education                                                        */
/* ----------------------------------------------------------------- */

export interface Education {
  institution: string;
  degree: string;
  field: string;
  standing?: string;
  period: string;
  location: string;
  coursework?: string[];
}

export const EDUCATION: Education[] = [
  {
    institution: "Kwame Nkrumah University of Science and Technology (KNUST)",
    degree: "BSc",
    field: "Statistics",
    period: "2023 - present",
    location: "Kumasi, Ghana",
    coursework: [
      "Probability Theory",
      "Statistical Inference",
      "Regression Analysis",
      "Linear Algebra",
      "Stochastic Processes",
      "R programming"
    ]
  }
];
