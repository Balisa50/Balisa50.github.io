/**
 * Case studies, the engineering memo behind each project.
 *
 * Each project is presented as eight sections that mirror how I actually
 * built it: the problem I felt in the world, what I read before writing
 * any code, what I couldn't do, the decisions that shaped the system,
 * what broke and how I changed course, what I didn't know that I had
 * to learn, what shipped, and what I'd still do differently.
 *
 * Written first-person. Grounded in real commits, not abstract polish.
 * Designed to be read in 2-3 minutes by someone who wants to know how
 * I think before they decide to talk to me.
 */

import { PROJECTS } from "./projects";

export interface Decision {
  call: string;       // headline of the decision
  reason: string;     // why this over the alternative
}

/** Why the project is needed, and how it does against what people use now. */
export interface Why {
  need: string;
  compare: { headers: [string, string, string]; rows: Array<[string, string, string]> };
  note: string;       // how the comparison was made, and where it falls short
}

export interface CaseStudy {
  slug: string;
  problem: string;
  why?: Why;
  research: string[];        // what I read / studied before / during
  constraints: string[];
  decisions: Decision[];
  pivots: string[];          // what broke + how I changed course (with specifics)
  weaknesses: string[];      // what I didn't know + how I learned
  outcome: string[];
  regret: string;
  takeaway: string;
}

const ALL_CASE_STUDIES: Record<string, CaseStudy> = {
  "election-night": {
    slug: "election-night",
    problem:
      "On election night in The Gambia, results arrive as spoken announcements, social-media posts and photographs of tally sheets. The electoral commission publishes no machine-readable results, and for 2026 it has suspended its digital results system. Afterwards, even the record is unreliable: the two public transcriptions of the 2021 constituency results disagree in 24 places, and neither adds up to the official national totals. I wanted a system that takes results as they are declared, checks each one before anyone sees it, keeps a reconciled record that matches the official totals to the vote, and then says plainly what the result means compared with the last election.",
    why: {
      need: "On election night a wrong figure travels as fast as a right one. And for 2021, there was no constituency record that added up. People need results they can check.",
      compare: {
        headers: ["What you need", "What was available", "This system"],
        rows: [
          ["2021 results by constituency", "Two public transcriptions that disagree in 24 places; neither adds up to the national totals", "All 53 constituencies match the official totals to the vote, after 6 corrections"],
          ["Results on the night", "Announcements, posts and photographs, with no file a program could read", "One live page, with every result checked against that constituency's register"],
          ["Deciding what to trust", "Up to the reader", "The automatic watcher publishes only when two outlets agree; a disagreement waits for a person"],
        ],
      },
      note: "This is not an official source, and it never calls a winner before the electoral commission does.",
    },
    research: [
      "The IEC's counting procedures: polling-station counts are posted at the station, then collated per constituency and passed up to the regional officer. That fixed the unit of the system as the constituency declaration, never a station figure or a partial count.",
      "The IEC's 2026 register by constituency (53 constituencies, 730 polling centres, 1,146,474 voters). It gives the hard ceiling every result is checked against.",
      "The two transcriptions of 2021 (Premium Times and Gambiana) set cell by cell against the IEC's national totals. That showed which disagreements a correction could explain and which it could not.",
      "Laakso & Taagepera (1979) on the effective number of parties, Pedersen (1979) on electoral volatility, and the uniform-swing reading from British election studies. These are standard, interpretable measures, so the verdict can be checked by hand.",
      "GitHub's contents API: every write must name the version (sha) it was based on. That gave three independent writers a safe way to share one file without a server."
    ],
    constraints: [
      "No budget and no server: the site is a static export on GitHub Pages, so the live feed had to be a file the site serves.",
      "No official data feed. On the night the sources are news websites, and the IEC's Facebook page cannot be read without signing in.",
      "One person operating it, on a night when results land minutes apart and a wrong figure is worse than a late one.",
      "It is not my place to call an election. Everything had to be labelled unofficial, and the page could not speak of a winner before the IEC declares one.",
      "Per-constituency registers exist for 2026 but not for 2021, so turnout can only be compared nationally."
    ],
    decisions: [
      {
        call: "Reconcile the two 2021 transcriptions by exhaustive search, not by trusting either.",
        reason:
          "For each candidate, the cells where the sources disagree form a small set. I searched every subset of switches for the smallest one that closes the gap to the IEC's national total. Five candidates have exactly one solution. Barrow has two, and the smaller (2 cells rather than 4) is taken; the difference is 50 votes in two constituencies and changes no winner. Six corrections bring all 53 constituencies to the official totals exactly."
      },
      {
        call: "One set of checks, run before writing and again after reading.",
        reason:
          "The same function validates a result in the entry tool, on the phone page and in the browser that displays it. A result must name a real constituency, give a whole-number count for all seven candidates, and stay within that constituency's register. A repeat is dropped and a correction must carry a higher version. A figure edited by hand in the file is caught as well."
      },
      {
        call: "A result is published only when two outlets report identical figures.",
        reason:
          "On the night, an automated watcher reads the news sites and records each outlet's figures. One outlet is pending; two matching outlets publish; any disagreement, or any difference from what is already published, is held for a person. Corrections are never automatic."
      },
      {
        call: "Three writers, one file, no overwrites.",
        reason:
          "The watcher, the phone page and the command line all write through GitHub's contents API with the sha they read. If someone wrote in between, the write is refused, so the writer rereads the fresh file and checks the result again before retrying. I tested it with three writes fired at the same instant; all three landed."
      },
      {
        call: "The verdict is arithmetic, and it waits for the IEC.",
        reason:
          "The reading compares like with like: only constituencies declared in both elections. It reports the vote-weighted swing, a regression of this election's share on the last (slope 1 is a uniform swing, below 1 means strongholds narrowed), the seats that changed hands, the effective number of candidates and the Pedersen index. Until the national declaration it says 'leads', never 'won'."
      }
    ],
    pivots: [
      "The first live design committed results with git from my laptop. That would have collided the moment a second writer existed, so every writer moved to the contents API with sha checks instead.",
      "A full rehearsal with invented results showed that a repeated result arriving in the same poll as its original slipped past the duplicate check, which looked only at results already published. Validation now also checks results still in flight.",
      "The same rehearsal showed the 'lead' figure comparing the lead with every registered voter not yet counted, even after all 53 constituencies had declared. The correct bound is the register of the constituencies still to declare, which is zero at the end.",
      "I had planned to read results from the IEC. Its site has no results page, its Facebook page is closed to automated readers, and its digital results system is suspended for 2026. So the watcher reads five news sites and leans on the two-outlet rule.",
      "The deploy workflow cancelled a running deploy whenever a new commit arrived. With results minutes apart, the site might not have updated for a long time. Deploys now queue, so the newest results always go out."
    ],
    weaknesses: [
      "Optimistic concurrency was new to me in practice. I learned it by writing the retry loop and then trying to break it with simultaneous writes.",
      "React's rules for an animation loop: the simulation state has to live in state rather than a ref for rendering to stay pure, with the ref kept only for the loop and event handlers.",
      "Political measures were new territory. I chose ones that a reader can recompute from the published table, rather than anything model-based that would need trust."
    ],
    outcome: [
      "2021: all 53 constituencies reconciled to the IEC's national totals to the vote, with 6 corrections, replayed in declaration order through the five-stage pipeline",
      "2026: live from the night of 5 December, every result checked against the IEC's 2026 register before publication",
      "An automated watcher that publishes only on agreement between two outlets, a phone page for results heard first, and a command-line tool, all sharing one set of checks",
      "A verdict recomputed with every result: swing, the shape of the swing, seats changing hands, fragmentation and volatility, compared with 2021 constituency by constituency",
      "Moves on by itself: once the IEC declares, 2026 joins 2021 as a past election and the next one is listed"
    ],
    regret:
      "I'd want polling-station results, which would allow a proper check of turnout and vote distributions within constituencies. They are posted on paper at each station and never collected publicly. I would also like the 2021 register per constituency, so turnout could be compared seat by seat, and a reader for the IEC's own posts if it ever publishes them in a readable form. National Assembly elections need a different model (local candidates, party labels), so they are a separate project.",
    takeaway:
      "Most of the work on election night is checking the figures, not drawing them. Every number on this page has to survive the register, a second outlet and the national total before it appears."
  },
  "nova": {
    slug: "nova",
    problem:
      "Banks in West Africa hold data that could support local research, but they cannot share it. Privacy law, customer trust, and competitive advantage keep loan books and transaction histories on bank servers. For rural borrowers, the informal economy, and most of the interior, though, the data does not exist anywhere to begin with. I did not want to build another model that copies a dataset somebody already has. I wanted two things. Learn a real dataset when one exists. Generate realistic data from domain knowledge when none does. Privacy-safe either way, with the validation numbers shown rather than claimed.",
    why: {
      need: "Banks cannot share their loan data, and for many rural borrowers it was never collected. Made-up data can help, but only if people can see how far to trust it.",
      compare: {
        headers: ["Question about the data", "The first measure I used", "What NOVA reports now"],
        rows: [
          ["Does it look like the real data?", "A test that failed almost everything, because large samples exaggerate tiny differences", "0.94 similarity, not affected by sample size"],
          ["Is it private?", "A real-or-fake test, which a model that memorised people could pass", "Distance to the closest real record: ratio 1.10, with 1.1% near-duplicates"],
          ["Is it useful?", "A score of 0.81, sampled the wrong way", "0.92 for a model trained on synthetic data and tested on the reference data"],
          ["Can it be told apart?", "Not something the four main scores show", "Yes, 89% of the time, and the page says so"],
        ],
      },
      note: "I have not tested NOVA against other tools, so I do not claim it beats them. Its reference data is simulated, not a real loan book.",
    },
    research: [
      "The CTGAN paper (Xu et al., 2019) is the basis for the model. Two ideas make tabular GANs work: mode-specific normalisation for multimodal continuous columns, and conditional training-by-sampling for imbalanced categoricals. Neither is obvious, and both are implemented from the paper rather than inherited from a library.",
      "The synthetic-data survey (Jordon et al., 2022) and the SDMetrics scoring conventions set the evaluation. They are why the first validation run was measuring the wrong thing. A KS p-value is meaningless at n=10,000. The field scores the KS statistic, the effect size, instead.",
      "WGAN-GP (Gulrajani et al., 2017) is the stabiliser. Plain GAN training on tabular data is unstable. The gradient penalty keeps the critic honest, and PacGAN packing is a cheap defence against mode collapse.",
      "TimeGAN (Yoon et al., 2019) covers sequential data. This project is tabular, so it was not used. It would be a sensible next step for real fraud data.",
      "West African microfinance dynamics set the calibration. Loan sizes run 50 to 2,000 USD. APRs sit at 8 to 30 percent. Default rates at 20 to 30 percent. Group-lending lowers that. Rural borrowers skew agricultural, urban borrowers skew trading. None of this is in the architecture papers, and without it the ground-truth data would be a fantasy.",
    ],
    constraints: [
      "No real financial data. Banks do not hand loan books to students, and the compliance burden makes it a non-starter even when someone is willing. Every number had to be either synthetic-by-design or sourced. Nothing invented and passed off as real.",
      "No generic training set either. German Credit and Kaggle loan dumps do not reflect West African dynamics: group lending, sector-specific default, the informal economy. A model trained on those learns the wrong structure, and I would not be able to defend it.",
      "No GPU. Everything trains on a CPU laptop, so the architecture and the training budget had to stay CPU-feasible. That ruled out the largest networks and forced real choices about width and epochs.",
      "The deployment target is a 512 MB machine. PyTorch plus a RandomForest validation pass is heavy. The backend had to fit a tight memory and image-size budget. That shaped the Docker build and how much I generate per request.",
    ],
    decisions: [
      {
        call: "Build CTGAN from scratch in PyTorch, not on top of SDV.",
        reason:
          "SDV ships a perfectly good CTGAN. Using it would have been a black box. I needed to understand every piece: mode-specific normalisation, the conditional generator and its cross-entropy term, the gradient penalty, the training-by-sampling loop. So I implemented all of it from the paper, with no sdv or ctgan import. That is also what later made the criteria-engine mode possible, since the generator internals were mine to reuse.",
      },
      {
        call: "Build the ground truth as a structural-causal model, not independent draws.",
        reason:
          "Sampling every column independently and forcing a correlation matrix on top produces incoherent data. Validating that a GAN preserves correlations becomes meaningless. So the relationships run through shared latent drivers: education and age load onto income, income onto loan size, risk drivers onto a calibrated default logit. Income really does drive loan size. The generator verifies all ten target correlations and seven integrity constraints on every run. Nested default flags, a borrower cannot default more loans than they took, valid ranges. It fails loudly if a change breaks them.",
      },
      {
        call: "Validate four ways, and pick the metric that tells the truth over the one that flatters.",
        reason:
          "I scored four things rather than one, because they measure different properties: statistical similarity, correlation preservation, train-on-synthetic-test-on-real utility, and privacy. Shape, relationships, usefulness, safety. Twice I changed the metric itself rather than the result. Effect size instead of KS p-values. Distance-to-closest-record instead of a real-versus-synthetic detector. The convenient metric was lying both times.",
      },
      {
        call: "Make NOVA two modes, and refuse to brute-force the second one with seven more GANs.",
        reason:
          "Copying a real dataset is one problem. Generating data for populations where none exists is a different problem, and it needs a rule engine, not a GAN. So I built a criteria engine: define columns, distributions, domain rules, and it generates from nothing. Later, the brief asked for seven separate CTGANs, one per financial domain. I did not train them. Roughly a day of CPU, seven model files, and a weaker create-from-nothing story. The seven domains became presets of the criteria engine instead. A user can define an eighth, or rural-Gambia student records, themselves.",
      },
      {
        call: "Ship a deployed web app on a real backend, not a notebook.",
        reason:
          "A notebook serves an analyst. A running app serves whoever needs the output. The model is served by a FastAPI backend behind a Next.js studio. Upload a CSV and copy it, or pick a domain and create from rules. Getting it live meant dealing with practical problems: a CPU-only torch image, a checkpoint that only unpickles under the right library versions. Those decide whether a thing runs in production or just on my machine.",
      },
    ],
    pivots: [
      "My first validation run reported a 4 percent statistical pass rate. That looked like failure. It was the metric, not the model. At n=10,000 a KS p-value collapses to near zero for differences too small to matter. I switched to effect size, mean column-shape similarity, which is sample-size independent and the SDMetrics convention. Kept the p-values as context. Real fidelity: 0.94.",
      "The CTGAN over-produced defaulters. 41 percent against a real 25. Cause: log-frequency conditioning, which I had used to help rare categories during training. It taught the generator a more balanced default base rate than reality. I switched to true-frequency conditioning and added conditional generation so a user can dial the rate directly. The marginal snapped back to real. TSTR rose from about 0.82 to 0.92.",
      "Two columns had a problem. `interest_rate_apr` and `interest_rate_daily` were independent in the generator. They should not be. Daily is apr divided by 36,500, a deterministic identity the GAN had no reason to respect. I added a post-processing step that re-imposes known identities. Synthetic data is now internally consistent instead of subtly contradictory.",
      "My first privacy metric was a real-versus-synthetic detector. It scored about 0.99. I almost reported it as a privacy failure. It is not a privacy metric at all. It measures distinguishability, and a model that simply memorised the training data would be undetectable yet maximally unsafe. I switched to distance-to-closest-record: are synthetic rows abnormally close to real training rows? Ratio 1.10, with 1.1 percent near-duplicates. Kept the detector on as a fidelity diagnostic.",
      "First Docker build was heading for 2.5 GB. The default PyTorch wheel bundles CUDA I never use on a CPU box. Installing the CPU-only wheel cut the image to 367 MB. Then the container crashed on boot. The checkpoint had been pickled under NumPy 2.x and scikit-learn 1.7. Pinning the older versions the brief suggested raised 'No module named numpy._core'. Matching the library majors fixed it.",
    ],
    weaknesses: [
      "I did not appreciate how much of this is domain knowledge rather than architecture. The CTGAN paper gives you the network. It does not tell you that microfinance default sits at 20 to 30 percent, that group lending lowers it, or that rural and urban borrowers borrow for different things. I had to learn the domain before the data meant anything.",
      "Conditional sampling was the lever for utility, and I missed it the first time. My train-on-synthetic score was 0.81 and I assumed the model was under-trained. It was not. I was generating wrong. Sampling the target freely instead of conditioning on the reference prevalence. The same checkpoint jumped to 0.92 once I used it properly.",
      "The four metrics are not redundant, and I only learned that by watching them disagree. A model can match every marginal and still break the correlations. It can be useful for prediction and still sit too close to a real row. Seeing which one disagreed is what stopped me from chasing a single score.",
      "I started out thinking synthetic data meant copying. Building the criteria engine changed that. The more useful thing is generating data that should exist but does not. Different problem, different tool. I would not have seen it if I had stopped at the GAN.",
    ],
    outcome: [
      "A fifth measure the headline four leave out: a classifier tells real from synthetic 89% of the time against a 0.50 baseline. Reported as a diagnostic rather than a gate.",
      "A structural-causal ground-truth set: 10,000 rows by 29 columns of realistic West African microfinance data, with all ten correlations and seven integrity constraints verified on every generation",
      "A CTGAN implemented from scratch in PyTorch. Mode-specific normalisation, PacGAN critic, WGAN-GP, conditional training-by-sampling, early stopping. No SDV or ctgan import.",
      "All four validation metrics pass: statistical similarity 0.94, correlation L1 0.05, TSTR 0.92 (AUC ratio 0.94), and distance-to-closest-record privacy 1.10 with 1.1 percent near-duplicates",
      "A criteria engine that generates data from columns, distributions, and domain rules with no source dataset, behind a whitelist expression evaluator so user-supplied rules cannot inject code",
      "Seven financial-domain presets for create-mode: banking, payments and fraud, insurance, remittances, macro indicators, wealth, and corporate statements",
      "A FastAPI backend serving both copy and create endpoints, live on Fly.io. A Next.js studio with a Create/Copy toggle, live on Vercel. All open source.",
    ],
    regret:
      "The backend runs on Fly's no-card trial, so the machine sleeps after five minutes and cold-starts on the next request. Making it always-on is a card away. 512 MB is tight for the heavier copy-mode validation. DCR shows no memorisation empirically, but it is not a formal guarantee. I would add a differentially-private training option for a formal guarantee. Transaction data here is tabular. Real fraud is sequential, which is why I read TimeGAN. Extending both modes to time series is the next build. I would also push TSTR across all seven domains rather than mainly loans, and add a third mode that blends a handful of real rows with domain rules, for the user who has a little data and a lot of knowledge.",
    takeaway:
      "The GAN took three weeks. Proving the data was worth trusting took longer, and it meant replacing two metrics that flattered the model with two that did not.",
  },
  "balisa": {
    slug: "balisa",
    problem:
      "I wanted to run my laptop by talking to it, and I had no budget for a paid assistant. The free models I could use were good, but they were also confident when they were wrong. One told me a file did not exist while it was on my screen. One said the music had stopped while I could hear it. One made up a verse of the Quran. So the project became a question: how much of a useful assistant can come from the program around the model, so that a small free model is enough and its mistakes are caught?",
    why: {
      need: "Good voice assistants usually cost money. Free models make mistakes with confidence. If the program around a free model guides it and checks it, people who cannot pay can use one too.",
      compare: {
        headers: ["The same 120B model", "One large prompt", "Guided by the system"],
        rows: [
          ["Commands right, out of 24 it was not tuned on", "18", "21"],
          ["Tokens used per command", "2,344", "558"],
        ],
      },
      note: "24 commands is a small test, so this is a hint, not proof. I have not compared it with paid assistants.",
    },
    research: [
      "Looked at how open-source computer agents survive long tasks, OpenHands and browser-use above all. What I took were ideas, not code: notice when it repeats itself, make it write a new plan, and let a separate check decide whether it is finished.",
      "Compared ways of seeing a screen. Asking a vision model for pixel positions was off by 30 to 290 pixels. Windows already keeps a tree of every button and box for screen readers, and pressing through that tree needs no mouse and works while the window is behind others.",
      "Read how echo cancellation works, because a microphone beside a loudspeaker hears the loudspeaker first and me second.",
      "Checked the licences of everything it plays or depends on. Videos run in YouTube's own player, podcasts come from their own feeds, and the icons are open source.",
    ],
    constraints: [
      "No budget. Every model is on a free tier, and one free plan dropped to 100 requests a day while I was using it.",
      "One ordinary laptop, so whatever runs locally has to be small enough for its processor.",
      "My room is not quiet. Friends talk and something is often playing, and it should not answer any of that.",
      "It works on my real files, my real mail and my real browser, so a mistake can cost me a file.",
    ],
    decisions: [
      {
        call: "Let the model propose and the program decide.",
        reason:
          "An instruction in a prompt can be ignored by the model. Here the code holds the action and waits for my yes, and the yes has to be in the words I really said. A yes for one search does not count for the next one.",
      },
      {
        call: "Make every claim come from something it read.",
        reason:
          "Quran text comes from the text of the Quran, emergency numbers from a table I checked by hand, and a number in a long job is refused until a page it opened contains it. In an early run it filled in a population from memory, and it looked exactly like the real ones.",
      },
      {
        call: "Tie a click to the thing it saw, not to its number in a list.",
        reason:
          "Pages renumber themselves after every click. In one run it meant to clear a test task and cleared 'Pray Asr' instead, because that task had moved into the old place. Now it holds on to the element itself, and if that is gone nothing is pressed.",
      },
      {
        call: "Test on real pages, on a desktop nobody sees.",
        reason:
          "My own test pages were easier than real ones. The long jobs are tested in real browsers on real sites, on a second hidden Windows desktop, so a run does not take over my screen.",
      },
    ],
    pivots: [
      "The first score was 18 of 20 commands, and I was pleased with it too early. I had written the examples in the prompt after reading those 20 commands. On 24 new ones it got 12. I fixed general faults and wrote another 24, and I keep the three sets apart now.",
      "The first version was slow to talk to and missed much of what I said. It cut my speech up, turned it into text and passed it along a chain. I moved to one open connection to a live voice model and kept the chain for when that connection fails.",
      "It woke for other people. The wake recogniser made my word out of 'play some music'. A second listen, with all English words allowed, brought false wakes from 6 to 0 on 84 of my ordinary sentences, and it still heard 454 of 456 calls made from recordings of my voice.",
      "I had to shout over a recitation. Balisa knows what it is playing, so it now subtracts that. In a simulation with my own recordings it went from 1 of 6 calls heard to 6 of 6. On the real laptop the microphone's own filter had already removed most of the sound, so the gain there was much smaller than the simulation said.",
    ],
    weaknesses: [
      "I thought a long job needed a stronger model. Mostly it needed bookkeeping: its steps on disk, what is proven, what was already tried, and a limit on going in circles.",
      "I did not know how much of an interface has no name. The tick boxes it kept missing were in the tree all along, without a label, and my own code threw them away.",
      "Models report success too easily. Much of the reliability work is a second look at the screen after an action.",
    ],
    outcome: [
      "In a test, one order sent it to 30 Wikipedia pages, one per country, for the capital and the population. It worked for about eleven minutes. The run was cut off after the last page, and it went on from its saved file instead of starting again. I checked the list against the pages: 30 of 30 capitals were right, and 29 of 30 populations agreed with the fact box. For Togo it had taken an older figure from the text",
      "On 24 commands it had not been tuned on, the same 120B model got 21 right with 558 tokens per command when the system guided it, against 18 with 2,344 tokens in one large prompt. That is a small test, so I treat the gap as a hint",
      "A 0.5B model fine-tuned with LoRA went from 7 to 29 of 40 on choosing the right tool with the right words, after four minutes on a free GPU",
      "Plays 246 Quran reciters, live radio, podcasts and a library of story series without saving anything, and goes on days later at the same minute",
      "Everything about one person sits in a config file and a local data folder, so it can be given to somebody else",
    ],
    regret:
      "The parts I have not proven are the parts that touch other people. Clearing a mailbox has passed on a simulated one with 1,200 messages, not on my real one, and phone access has not been used from a real phone. The evaluation sets are small. It is also tied to Windows, and it depends on a free voice model that could change its limits tomorrow. I would build the evaluation first next time, before the features.",
    takeaway:
      "Most of what made this usable was plain: ask before doing harm, look again before saying it is finished, and say so when it does not know. I still have a lot to learn here.",
  },
  "gambia-population-projection": {
    slug: "gambia-population-projection",
    problem:
      "Death registration in The Gambia is still incomplete, so there is no national time series of age-specific death rates, and the country is absent from the Human Mortality Database, the standard input for mortality forecasting. Every long-range public decision still runs on population projections: how many classrooms to build, how large the future labour force and pension bill will be, how many clinics to staff. The only figures available are the UN's. Those were finalised before The Gambia's first digital census in 2024. I wanted to build an independent projection, based on the 2024 census, with uncertainty quantified, that a Gambian could check and a planner could use.",
    why: {
      need: "Schools, clinics and pensions are planned on population figures. The UN's start from about 13% more people than the 2024 census counted, so plans built on them carry that error.",
      compare: {
        headers: ["What a planner needs", "The UN projection (WPP 2024)", "This projection"],
        rows: [
          ["Starting population", "2.73 million for 2023, finalised before the census came out", "The 2024 census count, about 2.42 million"],
          ["Population in 2074", "About 0.7 million higher", "4.66 million, with a 95% range of 4.35 to 4.98 million"],
          ["Method", "One standard method for every country", "Three mortality methods compared; they agree on life expectancy in 2074 to within about 0.8 years"],
        ],
      },
      note: "My method is not better than the UN's. With the UN's own inputs I get the UN's answer, to within 1%. What changes the result is the starting point, and a census can miss people too.",
    },
    research: [
      "Lee & Carter's 1992 paper is the basis for the model. The single-index log-bilinear structure (log m(x,t) = a_x + b_x k_t) is the backbone of every mortality forecast the UN publishes. The classical SVD version was the first implementation, as a transparent baseline.",
      "Brouhns, Denuit & Vermunt (2002) is the Poisson log-bilinear approach. The standard SVD assumes homoskedastic Gaussian errors on log-rates, which is wrong where death counts are small and noisy. Exactly The Gambia's case. Poisson-on-deaths is the principled fix and the basis for the Bayesian version.",
      "Li & Lee (2005) is the coherent forecasting method. A single small-population forecast can drift to implausible long-run mortality. The coherent extension forecasts a country jointly with a reference group so it cannot diverge, and it is why the model pools The Gambia with seven West-African neighbours.",
      "Raftery et al. (2012, PNAS) is the Bayesian hierarchical method the UN adopted for WPP in 2015. Understanding it was necessary before benchmarking against WPP rather than just citing it.",
      "Preston, Heuveline & Guillot's 'Demography' Ch. 6 is the reference for the cohort-component method: survivorship ratios from life tables, Leslie-matrix accounting, the open-age interval.",
      "The Human Mortality Database does not list The Gambia. The thing that made the project feasible is the Farafenni Health & Demographic Surveillance System, running since 1981, and Basse since 2007. Rare multi-decade empirical mortality data for a sub-Saharan country.",
    ],
    constraints: [
      "Death registration is incomplete, there is no national age-specific death-rate series, and The Gambia is not in the HMD. Any model therefore runs on reconstructed or surveillance data, and the write-up has to say so.",
      "The UN WPP data portal's /data API is token-gated (returns 401 without a generated bearer token), so the obvious programmatic route was closed.",
      "Mid-project the machine's C: drive hit ~50 MB free. The PyMC conda environment, which pulls a multi-GB compiler toolchain, could not install.",
      "PyMC on Windows had no C++ compiler available, so PyTensor fell back to its slow no-compiler mode.",
      "Every figure had to regenerate from public data, and no number could be used without a source (I left the exact census total flagged for verification rather than guess).",
    ],
    decisions: [
      {
        call: "Make the data-scarcity limitation the research question, not a footnote.",
        reason:
          "The obvious version of this project is to fit Lee-Carter to the available series and publish a point estimate. That leaves the central problem, incomplete death registration, unaddressed. So I reframed: how does one build a credible, uncertainty-honest projection for a country with incomplete death registration, and how much do the answers depend on the method and the data vintage?",
      },
      {
        call: "Pin the data to the UN team's open R package, not the token-gated API.",
        reason:
          "When the /data API returned 401, I found that the UN Population Division's own `PPgp/wpp2024` R package publishes the WPP series as plain text in its data-raw directory. I pinned to a specific commit SHA, streamed each (sometimes 50 MB) file, kept only The Gambia's rows, and wrote a checksummed manifest. No token, exact commit version, and it sidestepped the disk limit because the full multi-country files never touch disk.",
      },
      {
        call: "Bayesian Poisson Lee-Carter with a_x fixed and b ~ Dirichlet(1).",
        reason:
          "Estimating a_x, b_x and k_t jointly creates the classic Lee-Carter identifiability ridge, and NUTS would not mix (r-hat ~1.02). Fixing a_x at the empirical mean log-rate (which is literally how Lee & Carter define it) and constraining b to the simplex via a Dirichlet removed the ridge and let the chains converge, while still propagating full parameter and forecast uncertainty into life expectancy.",
      },
      {
        call: "Validate the projection engine against WPP before trusting it with my own inputs.",
        reason:
          "A cohort-component engine has a hundred places to get an index or a survivorship ratio subtly wrong. So I fed it WPP's own mortality, fertility, sex-ratio and migration and checked that it reproduced WPP's published projection. It matched to within 0.3 to 0.9% through 2074. Only then did I swap in the census base and my own mortality.",
      },
      {
        call: "Re-base the whole projection on the 2024 census, and vectorise it over 1,000 simulations.",
        reason:
          "WPP's 2023 population is ~13% above the new census, so starting from WPP would bake in the overcount. I reconciled the base to the census total and its broad age structure, then ran the cohort-component model over 1,000 simulated mortality and fertility futures, carrying the population as an (age × simulation) matrix, which vectorises the run and produces credible intervals rather than a single line.",
      },
    ],
    pivots: [
      "The UN WPP /data API returned 401 across every variant I tried. Instead of chasing a token, I reverse-engineered the download site, found it builds file URLs from a runtime manifest, and then discovered the cleaner source entirely: the UN team's `PPgp/wpp2024` package on GitHub. Pinned a commit, streamed and filtered to Gambia. The blocker turned into a more citable, more reproducible pipeline.",
      "The PyMC conda environment failed mid-install with 'No space left on device', the disk was at 50 MB. I cleared regenerable caches, confirmed system Python already had numpy/scipy/pandas, and installed PyMC lean via pip into system Python rather than the multi-GB conda toolchain. The Bayesian model that 'needed' conda ran fine on a 200-line pip install.",
      "The first Bayesian fit would not converge. The 101-dimensional Dirichlet plus a free a_x left a ridge in the posterior. Fixing a_x at the empirical mean (the classical definition) dropped max r-hat from ~1.02 to 1.010 and lifted the effective sample size into the thousands for the parameters that matter.",
      "Halfway through I noticed WPP's 2023 population (2,728,905) sits about 13% above the 2024 census (around 2.42M), and runs above every historical Gambian census too. WPP was finalised before the census came out, so I rebuilt the projection on the census base.",
    ],
    weaknesses: [
      "This was my first time fitting Lee-Carter in a fully Bayesian framework. I learned why the identifiability constraints (sum of b = 1, sum of k = 0) exist the hard way, by watching chains refuse to mix until I imposed them properly.",
      "PyMC sampled without a C compiler, so a single 4-chain run took ~8 minutes. I learned to validate the model on a short run (and on synthetic data with known parameters) before committing to longer ones, and to background the long runs.",
      "The open-ended 100+ age group in the Leslie matrix is genuinely fiddly. Rather than fake precision I used a one-year survival approximation for the open group and confirmed it doesn't move the national totals or dependency ratios, because almost no one is over 100.",
    ],
    outcome: [
      "Eleven reproducible modules, from data fetch and life tables through the classical, Bayesian and coherent mortality models to the projection engine and validation",
      "Life table reproduces WPP's published e0(2023) of 65.86 exactly",
      "Lee-Carter backtest (fit up to 2010, predict 2011 to 2023): 0.65-year mean error, with the truth inside the 95% range every year",
      "The three mortality methods agree on life expectancy in 2074 to within about 0.8 years.",
      "Cohort-component engine validated to within 1% of WPP's published projection",
      "Population reaches 4.66M by 2074 (range 4.35 to 4.98M), from a census base rather than the UN's pre-census estimate",
      "The demographic dividend quantified: the dependency ratio falls from 77 to 49 while old-age dependency triples",
      "Full research report plus a plain-language policy brief written for Gambian media and planners",
    ],
    regret:
      "I haven't yet digitised the Farafenni and Basse HDSS published life tables or run a GBD cross-check. Both would turn the validation chapter from 'validated against the UN's reconstruction' into 'validated against independent empirical Gambian data'. I flagged them as remaining data tasks rather than inventing numbers. I'd also fit the Bayesian model sex-specifically for the projection and add the UN's own bayesPop as a fourth benchmark.",
    takeaway:
      "The UN projection was finalised before the 2024 census, so its base is out of date. Re-basing on the census moves the 2074 figure down by roughly 0.7 million.",
  },
  "ayat": {
    slug: "ayat",
    problem:
      "I had been reading the Qur'an my whole life through scrolling apps that treat the book as a list of 6,236 numbered cells. The apps I used all worked the same way: scroll, tap, scroll, tap. But the Qur'an often refers back to itself. Surah 2 borrows imagery from Surah 12. Surah 12 mirrors structures from Surah 7. Reading it as a list hides those links. I wanted to try making them visible.",
    why: {
      need: "The Qur'an often refers back to itself, but a list of 6,236 numbered verses hides those links. A reader who does not already know them has no easy way to find them.",
      compare: {
        headers: ["What a reader wants", "The apps I used", "AYAT"],
        rows: [
          ["Moving between related verses", "Scroll the list, or already know where to look", "Verses close in meaning sit near each other, across all 6,236"],
          ["Asking a question", "Search for the words you typed", "Search by meaning, running inside the browser"],
          ["When the text does not address it", "A list of the nearest matches", "It says so"],
        ],
      },
      note: "This compares it with the apps I had used, not every app. Nearness is measured by a language model, so it is a way to explore, not a religious judgement. When I tested the grouping of verses, it found only two broad groups, so I do not claim it reveals themes.",
    },
    research: [
      "The UMAP paper (McInnes, Healy 2018) is the reason for picking it over t-SNE. UMAP preserves global structure better, which is what the visualisation needs: themes have to land near each other across the whole corpus, not just locally.",
      "Two sentence-transformer candidates were tested: `all-mpnet-base-v2` (768-dim, slower) and `all-MiniLM-L6-v2` (384-dim, faster). MiniLM lost about 3% on cluster coherence over a 200-verse sample but ran 2.5x faster on CPU. MiniLM was picked because the corpus is fixed and the speed allows iterating on clustering parameters at no cost.",
      "Existing Quran apps (Quran.com, Tarteel, Muslim Pro, Bayyinah) all share one thing: the verse list. None of them have a spatial sense of the corpus.",
      "Three.js batching was the constraint. Naive Three.js creates one DrawCall per object, fine for 50 cubes, fatal for 6,236 verses on a phone. Three example codebases were compared, two using InstancedMesh and one using a Points cloud, before writing this one.",
      "Aupetit and Espadoto's work on user-steerable projections (arXiv 2506.15479, June 2025) is the reference for the query-driven layout. Their approach zero-shot-classifies every item with an LLM, then re-runs UMAP. Reported throughput is 2.4-3.6 items/sec, which for 6,236 verses is roughly half an hour per question. That number is why the projection is steered geometrically from the query vector alone, and why exactly one model call runs afterwards, on labelling, instead of six thousand.",
      "The Meccan / Medinan classification is free metadata. Surahs were revealed in two distinct phases (Meccan: 13 years, cosmic, urgent, short; Medinan: 10 years, legislative, communal, long). Colouring by revelation period gives the map a layer of meaning a religious reader already recognises.",
    ],
    constraints: [
      "Free tier on everything. No GPU, no managed vector DB, no paid embeddings API. If a feature required a paid service I had to either find a free path or skip it.",
      "Static export hosted on Vercel free tier. No long-running server I'd have to pay for when I left the laptop closed.",
      "LLM spend had to stay near zero. Every uncached AI call cost real money I didn't have, so caching had to be aggressive from the first deploy.",
      "Had to render 6,236 particles smoothly on a Tecno or Infinix Android phone. Those are the devices my actual users would have. iPhone-only WebGL was unacceptable.",
      "Audio for 18 reciters had to load progressively without choking 3G connections, a single Hafs recitation of the full Qur'an is ~2GB.",
    ],
    decisions: [
      {
        call: "Embed once in Python, ship a static JSON. Never embed at runtime.",
        reason:
          "The corpus is fixed forever, 6,236 verses, never changes. So I run sentence-transformers locally, project to 3D with UMAP, cluster with HDBSCAN, then dump the result as a JSON file the frontend just downloads. No vector DB, no embedding API at runtime, zero per-user cost.",
      },
      {
        call: "One WebGL point cloud, not HTML/SVG/canvas.",
        reason:
          "6,236 DOM nodes melts a phone, sustained 60fps rotation requires GPU. I looked at InstancedMesh first, which is the usual answer for batching, but instanced geometry is overkill for particles that never rotate and always face the camera, it carries a full transform matrix per instance you'd never use. A single THREE.Points cloud with PointsMaterial draws all 6,236 as one call with three floats of position each. Getting per-particle behaviour out of it meant learning shader-level customisation, so I inject a custom vertex/fragment shader via onBeforeCompile with attribute-based color and a per-point size attribute driving the glow and pulse.",
      },
      {
        call: "Color verses by Meccan vs Medinan revelation, not by cluster ID.",
        reason:
          "Cluster IDs are abstract. A religious reader looking at the galaxy needs the visualisation to mean something they already understand. Coloring by revelation period gives the cosmos an immediate readable narrative, early Meccan verses (cosmic, urgent) cluster together, late Medinan verses (legislative, communal) cluster together. The map reads before anyone clicks anything.",
      },
      {
        call: "Ship the full 384-dim embeddings rather than reuse the PCA-64 already in the file.",
        reason:
          "The galaxy already shipped a 64-dim PCA vector per verse, so reusing it for semantic search was free and I assumed it would work. It didn't, and only measurement showed why. PCA-64 ranks fine but destroys absolute similarity calibration: projecting into a 64-dim subspace and renormalising inflates whatever component survived, so an unrelated query scores as high as a relevant one. Scored over 34 probe queries, top-10 mean cosine separates on-topic from off-topic with AUC 1.000 in 384-dim and AUC 0.480 in PCA-64, which is worse than a coin flip. So the full vectors ship, int8-quantised: 2.4 MB instead of 9.6 MB, mean cosine fidelity 0.999, 97% agreement on top-20 ranking. Absolute scores are what let the app say the Qur'an does not address something.",
      },
      {
        call: "Reprojection swaps what 'home' means instead of adding an animation system.",
        reason:
          "The galaxy's physics loop already springs every star toward a home position each frame. So query-conditioned layout doesn't animate anything itself, it just changes what home is, and the existing spring carries the whole corpus into the new geometry at damping the galaxy was already tuned for. One prop, no second tween to keep in sync, and it composes with the pulse and shooting-star states rather than fighting them. The projection maths runs client-side in about 22ms for 6,236 verses at 384 dimensions.",
      },
      {
        call: "Let an unanswerable question return nothing.",
        reason:
          "Every search interface returns something. Type anything into any Qur'an app and it returns a ranked list, which implies an answer exists. Because the 384-dim scores are absolutely calibrated I can set a floor with a measured basis rather than a guess: 20 deliberately off-topic queries score 0.187 to 0.442 on their best match, 14 on-topic ones score 0.412 to 0.735. Below the floor the galaxy stays dark and the readout says the Qur'an does not frame it that way.",
      },
      {
        call: "AI tafsir cached per verse globally, not per user.",
        reason:
          "Once the model has analysed verse 2:255, that analysis is the same for every user. I cache it server-side keyed on `surah:ayah`, so the second user pays nothing. With ~6,236 verses, the entire tafsir corpus costs about $30 to generate once, and costs nothing after that.",
      },
      {
        call: "Custom pill dropdown for reciter selection, not native <select>.",
        reason:
          "Native selects render inconsistently across mobile browsers, different on iOS, Android Chrome, Samsung Internet. I needed a dropdown that visually matched the cosmos aesthetic and wrapped its width to the reciter's name (some names are long, 'Mahmoud Khalil Al Husary'). I went through three iterations: bleed-off-screen bug, clipping inside parent containers, then portal-rendered with smart up/down placement. A small detail, hours of work, a real UX upgrade.",
      },
      {
        call: "Theme search animates the matched stars, dims the rest, and locks clicks.",
        reason:
          "When a user searches 'mercy', the matching verses light up across the cosmos. But the unmatched verses were still clickable, which broke the focus. I added a state machine: during search-results mode, all non-matched stars become un-clickable and dim, matches stay bright at their settled positions until the user clears the search. Without this, users would tap a dim star by mistake and exit the results.",
      },
    ],
    pivots: [
      "The feature I liked most did not survive measurement, so I dropped it. The plan was that a question would fan the matching verses into a ring of labelled arcs, so 'mercy' would separate into mercy-as-forgiveness, mercy-as-provision, mercy-as-withheld-punishment. I built a demo on synthetic vectors and it looked beautiful. Then I checked it against the actual corpus. The residual after removing the query direction is essentially one-dimensional: across five queries the first eigenvalue carries 22-33% of the variance and the second only 4-6%, indistinguishable from the third and fourth. My two-axis fan was spreading verses along one real direction and one axis of pure noise. I tried clustering the matched set instead, and k-means silhouette scored 0.03-0.07 for every k from 2 to 6, which is near zero, meaning the groups overlap almost entirely. This corpus is semantically continuous rather than clumpy, which is the same property that made HDBSCAN call 78% of it noise.",
      "What survived that measurement is different from what I designed. One axis of difference is real and reads as a genuine polarity: for 'mercy' it runs from divine attribute (The Most Merciful) to mercy enacted (protect them from evil consequences); for 'patience in hardship' from the counsel to be patient to the affliction itself; for 'forgiving my father' from literal kin to repentance before God. So the galaxy spreads answers along one named axis instead of a fictional ring, and the two ends are labelled by one cached model call rather than the arcs I could not produce. The visualisation now claims only as much structure as the data contains.",
      "First version did the embedding + clustering at request time on Vercel Edge. It worked but took 8 seconds on cold start. Moved everything to a one-shot Python pipeline that writes the static file at build time. Cold start is now instant. Documented in commit 9520c55: galaxy physics, video reset, debounce, shooting stars all stabilised together.",
      "Originally fetched the AI analysis on every verse open. Realised most users skim, so I made it click-to-reveal, the analysis only fetches when the user explicitly asks for it. Cut my LLM spend by ~70%. This pattern became the default for every AI feature in v2.",
      "First tour implementation had a race condition where the next step would fire before the previous step's animation finished. Caused card overlap on mobile (commit 0309957). Fixed by holding tour state in a state machine with explicit transitions instead of setTimeout chains.",
      "Theme search was originally just keyword matching. Got too many false positives, 'mercy' would match every verse with 'merciful' which is most of the Qur'an. Added synonym expansion + PCA-64 semantic boost, narrowing matches to verses that are actually about mercy as a theme.",
    ],
    weaknesses: [
      "I made the same calibration mistake twice in one feature, in two different places, and only caught it because I tested the output instead of trusting the code. Both times I normalised a score to its observed range when the meaning depended on its absolute value. First in the coherence readout, where mean-centring made a deliberately unanswerable question score highest of the four I tried. Then again in the galaxy layout, where min-max normalising relevance stretched any query to fill the range, so 'kubernetes pod autoscaling config' pulled 1,416 verses into the bright core against 510 for 'mercy'. Exactly backwards, and it would have looked plausible on screen. Relative normalisation quietly destroys any claim about absence, and absence is the thing this feature exists to express.",
      "I shipped a NaN into the single best-matching verse and did not see it for a while. Relevance was stored as float32 but the bounds were captured from the float64 accumulator, so a value that rounded above the maximum pushed the normalised term just past 1, and a negative base raised to a fractional power is NaN. It affected exactly the top hit for a query, the one verse a reader is most likely to look at, and everything else rendered fine. Now the bounds come from the stored values and the term is clamped as well.",
      "I had never written a fragment shader before this project. Spent two weeks learning GLSL through The Book of Shaders, then implemented per-particle glow on hover. The per-point size attribute I feed into the injected shader is the result of that struggle.",
      "I didn't know what UMAP and HDBSCAN actually did at the math level when I started, and it cost me. I read the papers and ran both on toy datasets, but I shipped the clustering step silently broken: UMAP was correctly using cosine distance while HDBSCAN ran euclidean on the raw 384-dim embeddings, where density estimation falls apart. 78% of the corpus came back as noise with one surviving cluster of 33 verses, and I never checked the label distribution, so 'clustered with HDBSCAN' sat in my README for months while being effectively untrue. The fix is the standard one BERTopic uses, cluster on a UMAP-reduced space rather than the raw vectors, and it took noise from 78% to 1.2%. I had validated the visualisation by looking at it, and never validated the numbers underneath it.",
      "Three.js performance was a steep learning curve. My first prototype used regular Mesh objects in a loop, 4fps on a phone. Rewriting as a single THREE.Points cloud + custom shaders + reducing pixel ratio on low-end devices got it to a steady 60fps.",
    ],
    outcome: [
      "All 6,236 verses live in the galaxy with semantic neighbour relations",
      "Semantic search that runs entirely in the browser, no inference server",
      "The galaxy reshapes itself around the question, along one measured axis of meaning",
      "Says so when the Qur'an does not address a question, instead of returning a plausible list",
      "Clustering stopped collapsing: noise fell from 78% to 1.2%. Measured afterwards it recovers only 2 coarse clusters at a silhouette of 0.06, so the noise share was never evidence of quality",
      "The trail remembers the question that led to each verse, not just the destination",
      "18 reciters with word-level audio highlighting",
      "Sub-1-second initial load on 3G",
      "AI tafsir caches globally, second user pays nothing",
      "Theme search with synonym expansion, click-locked results",
      "Custom shader-based particle glow",
      "Guided onboarding tour with state-machine transitions",
    ],
    regret:
      "I proposed the labelled-arc feature publicly before I had tested whether the structure existed. The write-up was confident, the demo was persuasive, and the whole thing rested on synthetic vectors with the clusters planted in them by construction. If I had run the eigenvalue check first, an afternoon's work, I would have designed the one-dimensional version from the start.",
    takeaway:
      "Because the text never changes, the expensive work can be done once, which keeps the running cost close to zero. The more useful lesson for me was to measure the claim a design depends on before building on it. Two thirds of the proposed feature died to an eigenvalue check and a silhouette score.",
  },
  "vantage": {
    slug: "vantage",
    problem:
      "I found it hard to keep up with technology news. Hundreds of thousands of articles are published every day, and many repeat the same story or add little to it. I wanted a feed that did the synthesis for me, scored each story by signal strength, and let me skim only what mattered across six regions. I also wanted the summaries to read like short editorials rather than lists of facts.",
    research: [
      "The Stratechery structure is the model: every piece is a verdict (the headline IS the thesis), follow the money first, name names, end with a falsifiable prediction. It became an explicit system prompt with banned phrases ('In a move that…', 'It's worth noting…') and required structures.",
      "NewsAPI's free tier sets the pipeline: 100 requests/day, language=en filter, 10 articles per query. That number rules out parallel fan-out across six regions, so the regions chain through a single daily run.",
      "Vercel's Hobby plan sets the constraints: crons run once per day max, edge functions time out at 60s. Those two limits shaped everything: chain-of-regions through a single cron, every region fits inside 60s, drop the slowest sub-pipelines.",
      "The provider's pricing tiers made Haiku the choice. Sonnet costs 3x as much. For an unattended summarise-and-score pipeline, Haiku at a third of the cost seemed a reasonable trade. The strict prompt carries the editorial voice.",
      "RSS (RFC 5005 and the general specs) is the entry point. Most regional tech publications publish RSS even if their websites are bad, Africa especially: TechCabal, Disrupt Africa, Iwacu. RSS was the cheapest way in.",
    ],
    constraints: [
      "Free Vercel Hobby plan, one cron per day max, edge functions timeout in 60 seconds.",
      "Free NewsAPI tier, 100 requests/day total across the whole pipeline.",
      "Free Supabase tier, 500 MB DB, no concurrent connection pooling.",
      "LLM budget: tight. Every article generated had to be cheap or the system breaks at scale.",
      "Editorial voice has to be consistent, no boring summaries, no generic AI prose.",
    ],
    decisions: [
      {
        call: "Chain-of-regions cron, not parallel fetch.",
        reason:
          "The single daily cron at 8 AM UTC hits `/api/generate-articles?region=global`. That route, once done, fires off `/api/generate-articles?region=africa` using a chain-secret header. Africa fires asia. Asia fires europe. Six regions, one cron entry, no fan-out, stays inside Vercel free-tier limits while still hitting every region daily. The chain is held together by a fire-and-forget fetch and a shared `x-chain-secret` env var. If one link breaks the chain dies silently, which is acceptable since the next day's run starts the chain over.",
      },
      {
        call: "Slug-based de-duplication BEFORE the AI call.",
        reason:
          "NewsAPI returns the same headline from multiple sources (Reuters, AP, then 30 outlets quoting them). I slugify the title and check Supabase first, if the slug exists, skip the model entirely. Saves the LLM call on roughly 70% of what NewsAPI returns.",
      },
      {
        call: "Edge runtime + direct fetch to the LLM provider, no SDK.",
        reason:
          "The an LLM Node SDK pulls in dependencies that don't run on Vercel Edge. I wrote a 30-line direct fetch to `the provider's messages endpoint` instead. Edge runtime keeps cold starts under 100ms (vs ~800ms for Node runtime), which matters when six chained route calls are racing the 60-second timeout. Also cuts deployment size.",
      },
      {
        call: "Strict editorial system prompt with explicit banned phrases.",
        reason:
          "VANTAGE exists so articles read like editorial, not like a language model explaining the news. The system prompt is ~400 words of explicit constraints: every headline is a verdict, follow the money first, name names, no em-dashes (use commas/colons/periods only), no 'it's worth noting' / 'interestingly' / 'in a move that…', short paragraphs (2-3 sentences), end with a falsifiable prediction.",
      },
      {
        call: "Use Haiku for the pipeline, not Sonnet.",
        reason:
          "Article synthesis is high-volume and low-stakes-per-token (the pipeline can re-generate tomorrow if today's output is mediocre). Haiku at 1/3 the cost lets the pipeline run sustainably on the budget I had. The strict editorial system prompt does the heavy lifting, Haiku follows it well enough for the format.",
      },
      {
        call: "Region-by-region article cap (1 per region per run).",
        reason:
          "Originally tried to generate 3 articles per region per cron. Hit Vercel's 60s edge timeout repeatedly. Cut to 1 per region per run. Less content per day, but the cron completes.",
      },
      {
        call: "Disable article deletion when credits run out, even though it bloats the feed.",
        reason:
          "Originally a nightly /api/expire cron deleted articles older than 48 hours to keep the feed fresh. When LLM credits exhausted, regeneration stopped, but expiration kept running. I'd wake up to a half-empty feed with no way to refill it. Disabled the expire cron, and the route now returns `{disabled: true}` even on manual trigger.",
      },
    ],
    pivots: [
      "First version stored articles forever. Quickly the feed had 800 articles and the page took 4 seconds to load. Added the /api/expire route to delete >48h. Then ran out of credits, disabled deletion. The feed now persists historic articles intentionally.",
      "Pipeline timeout was a recurring battle. First attempt with full prompt at 4000 tokens timed out. Trimmed prompt, then still timed out. Switched Haiku, then fitted. Then added Reddit + HN sub-pipelines, then timed out again. Dropped them. Final: lean RSS-only ingestion, 2500 tokens, Haiku, fits 60s. Half the iterations were add capability, blow timeout, remove capability.",
      "NEXT_PUBLIC_SITE_URL was hardcoded to a stale Vercel auto-URL (`vantage-three-chi.vercel.app`) that broke after a project rename. The chain-of-regions silently died because `fetch().catch(() => {})` swallowed the DNS error. No alarm fired; the feed just stopped updating regional content. Took me weeks to notice because global was still working.",
      "Found a stray `OneDrive/Desktop/FORGE/` folder accidentally committed inside the vantage repo (probably a Windows OneDrive sync mishap). Vercel build failed with a TypeScript error pointing into FORGE's `prisma.config.ts`. Removed the folder, added it to .gitignore.",
    ],
    weaknesses: [
      "I didn't fully understand SSE streaming when I started. Vercel Edge has different streaming semantics than Node. Spent a day debugging why chunks were buffering instead of arriving incrementally. Fix was using `controller.enqueue(encoder.encode(chunk))` instead of trying to write to the response body directly.",
      "I underestimated how aggressive Vercel's edge timeout is. 60s sounds like a lot until your pipeline does fetch, then JSON parse, then embedding lookup, then the model call, then DB insert per article. Learning to budget across the chain (under 10s per article, leave headroom for cold start) took a while.",
      "I learned the hard way that NewsAPI sorts by `relevancy` differently across regions. 'AI' in `global` returns major AI labs news. 'AI' in `africa` returns 80% Nigerian fintech. Ended up using region-specific keyword sets and RSS feeds for non-global regions to escape NewsAPI's relevancy bias.",
    ],
    outcome: [
      "6 regions × 6 categories = 36 distinct content streams",
      "Single daily cron, fully autonomous, runs on Vercel free tier",
      "Articles scored 1-100 by signal strength",
      "Each article structured: headline (verdict), what happened, why it matters, who wins/loses, what to watch (with falsifiable prediction)",
      "Slug-based de-duplication before any AI call",
      "Edge runtime + direct the LLM provider fetch (no SDK overhead)",
      "Graceful degradation: when credits exhaust, articles persist instead of dying silently",
    ],
    regret:
      "I'd add an embedding-based 'find me articles like this one' next step. Right now the user picks a region and category. Semantic similarity would be more useful than topical buckets. The same approach from AYAT would work here.",
    takeaway:
      "De-duplicating before the model call cut roughly 70% of the LLM spend. The free-tier constraints (60s timeout, 100 requests a day, 500 MB database) shaped the whole pipeline: chain-of-regions instead of parallel fetch, RSS instead of scraping, Haiku instead of Sonnet.",
  },
  "gambia-legal-aid": {
    slug: "gambia-legal-aid",
    problem: "I started this because of someone I know. Legal trouble can come without warning: a landlord says leave by Friday, or a boss sacks you without a reason. The law often has a clear answer, but it sits in long PDFs written in legal English, with the changes in separate files. In a survey by Afrobarometer, only 34% of Gambians thought they could get legal advice, and 31% thought they could afford to go to court. I wanted people to be able to say what happened in their own words, on a phone, and see what the law says and where to go next.",
    why: {
      need: "Most people here cannot pay a lawyer, so they ask around or search the web. A search mixes news, other countries' laws and long PDFs. This app gives one short answer, shows the exact words of the law, and says when it does not know.",
      compare: {
        headers: ["Question", "A web search", "This app"],
        rows: [
          ["Six months' rent in advance", "Found the D7,000 rule in news reports, mixed with Ghana's law", "One month at most for homes at D7,000 a month or less, quoting the Act"],
          ["Sacked with no reason", "Said six months to complain, but could not confirm it in the Act", "Six months, quoting the Act"],
          ["How long police can hold you", "72 hours, correct", "72 hours, quoting the Constitution"],
          ["Broken phone, no refund", "Could not find the refund rule", "Quoted the refund rule and named the office to complain to"],
        ],
      },
      note: "A small test: four questions, on 26 December 2026, with an AI web search tool, not Google itself. The search was just as good on the police question, and it covers far more subjects.",
    },
    research: [
      "27 Gambian laws, split into 2,543 sections.",
      "The 2025 criminal laws, which replaced the 1933 code my first version was still quoting.",
      "Afrobarometer's survey on access to justice in The Gambia.",
    ],
    constraints: [
      "No budget: the free AI plan allows 15 requests a minute.",
      "A wrong answer can cost someone their home, so it must say when it does not know.",
      "Some law is still missing: court decisions, and the traffic, civil marriage and divorce Acts, which I could not find online.",
    ],
    decisions: [
      {
        call: "The AI writes, and a program checks it.",
        reason: "An AI can invent a law and sound sure about it. So every point it makes must come with the section it used and the exact words that prove it. A program then looks for those words, and any numbers, in that section. If they are not there, the whole point is dropped. My first version removed the bad reference but left the claim standing, which was worse than showing nothing.",
      },
      {
        call: "Keep the law inside the app, not in a database.",
        reason: "The first version depended on a free online database, and when that could not be reached, every question failed. 27 laws are small enough to ship with the app itself. So the text and the search now live together, and there is one less service that can go down.",
      },
      {
        call: "When the AI fails, still help.",
        reason: "Free AI models run out or get busy, and that will happen while someone is worried. The app tries more than one model and remembers recent answers. The suggested questions are answered in advance. If all of that fails, the reader still gets the closest sections of the law and the right office.",
      },
      {
        call: "Ask before answering, when one fact changes the answer.",
        reason: "\"I was sacked\" has different answers for someone on probation and someone who is not. The app now asks for the missing fact first, one short question at a time and two at most, and people can skip it. It never asks first when someone sounds in danger: they see the helpline straight away.",
      },
      {
        call: "Keep offices in a separate, checked list.",
        reason: "People also need to know where to go. A wrong phone number wastes a day and bus fare, so the AI may choose an office from my list but cannot write an address or a number itself. Each entry shows its source, and I left out what I could not confirm.",
      },
    ],
    pivots: [
      "A true quote gave a wrong answer. Someone born abroad to a Gambian father asked if they were a citizen. The app said yes and quoted the Constitution correctly, but the quote stopped just before an exception: if the father is a citizen only because of his own parents, it does not pass on automatically. The words were real, so my checker let it through. It now reads the rest of the sentence and looks for words like 'unless' and 'otherwise than'.",
      "The search did not understand how people talk. Someone types 'sacked', but the Act says 'termination'. Matching words put the right section in the top three for only half of my test questions. I added a search that compares meaning, and wrote everyday phrasings for the sections people need most. That raised it to 97% on those 30 questions.",
      "One busy reply blocked everyone behind it. When a model was overloaded, the app stopped using it for a full minute. In one run, only 5 of 30 questions got an answer. Now a failed model goes to the back of the queue and gets another try, and 24 of the 25 that were left went through.",
      "The search missed a crime nobody had named. I asked about a pregnant 15-year-old, and the app explained her right to stay in school but not that the man may have committed a crime, because the question never used the word. When a child may have been harmed, the right law is now always included and the child helpline comes first.",
      "Some of the law was out of date. My first version quoted a 1933 criminal code that was replaced in 2025. The text of the Children's Act online also misses the 2016 change that made child marriage a crime. The old code is gone, and those sections now carry a warning instead of the old rule.",
    ],
    weaknesses: [
      "I wrote the test questions and the everyday phrasings myself, so 91% is probably too kind. Questions from other people will show the real figure.",
      "A real quote does not prove the AI understood it. I checked the 30 prepared answers against the Acts and corrected eight. No lawyer has reviewed them yet, and answers to new questions are only checked by the program.",
    ],
    outcome: [
      "Answers from 2,543 sections of 27 laws, asked in everyday words",
      "Finds the right section in the top three for 91% of 80 test questions I wrote",
      "Shows the exact words of the law behind every point, what to do next and who can help",
      "Asks for a missing detail first when the answer depends on it",
      "Links sections that mention each other, and copies a citation in one tap",
      "Tested with a fake AI that lies on purpose: none of its lies got through",
      "Online and free to use, with no account needed",
    ],
    regret: "Test it with other people's questions and have a lawyer read the answers. Then Wolof and Mandinka.",
    takeaway: "A true quote that stops one line too early can mislead as badly as an invented one.",
  },
  "dalasi-pulse": {
    slug: "dalasi-pulse",
    problem:
      "Remittances are ~20% of The Gambia's GDP. Many Gambian families rely on money sent from relatives abroad. The Central Bank of The Gambia has internal forecasts of FX rates and remittance inflows; ordinary Gambians don't. There is no public-facing forecast of what the Dalasi will do next month, no dashboard showing diaspora corridors, no calculator for 'what will £100 be worth when I receive it'. I wanted to try a public version: a dashboard that shows what the Dalasi is doing, where remittances are coming from, and what the next six months look like, so a family deciding when to send or receive can plan instead of guess.",
    research: [
      "The Central Bank of The Gambia's annual reports (2019-2024) set the currency list (USD, EUR, GBP, CHF, JPY) and the seasonality: remittance peaks during Ramadan, Eid, school-year start in September.",
      "The World Bank KNOMAD methodology on bilateral remittance estimation is the source. The data is corridor-level: UK to GM, US to GM, ES to GM, DE to GM. The methodology matters because the numbers are mostly imputed from migration stocks and sender-country incomes, not actual transaction data.",
      "Prophet's Bayesian framework (Taylor and Letham 2017) is the reference for handling Ramadan and Eid, which drift 11 days a year against the Gregorian calendar and are invisible to a month-of-year seasonal term. Prophet is better at multi-period seasonality, SARIMA at short cyclicality. Both are used in ensemble.",
      "Reverse-engineered the Central Bank of The Gambia website's network behaviour by opening their FX rates page in Chrome devtools. Saw an undocumented JSON endpoint at `cbg.gm/ajax/indicative-exchange-rates/{CURRENCY}` returning 25 years of daily rates. Authoritative, free, no key required. Confirmed it worked across all major currencies before betting the project on it.",
      "GitHub Actions cron is the scheduler, not Vercel's. Vercel's Hobby cron wakes the function once per day at a non-customisable time. Actions gives precise scheduling and a free workflow log.",
    ],
    constraints: [
      "All data sources had to be free. No Bloomberg terminal, no paid APIs, no licensed datasets.",
      "Forecast accuracy had to be honest about uncertainty (intervals, not point estimates).",
      "Dashboard had to load in seconds on a Gambian 3G connection, most users are on Tecno/Infinix phones, not iPhones.",
      "Could not call any paid API at runtime (per-user cost would crush the project).",
      "Had to be visually trustworthy. Financial data on a badly designed page reads as wrong even when it is not.",
    ],
    decisions: [
      {
        call: "Reverse-engineer the CBG's undocumented JSON endpoint as the primary data source.",
        reason:
          "The Central Bank publishes daily indicative rates as a webpage with no documented API. Opened the network tab and found `cbg.gm/ajax/indicative-exchange-rates/{CURRENCY}` returning 25 years of daily rates as JSON, no auth required. Official, authoritative, free. Built the entire pipeline on it; cross-validated against `exchangerate.host` as a backup.",
      },
      {
        call: "SARIMA only, and the holiday model is still unbuilt.",
        reason:
          "The plan was a Prophet and SARIMA ensemble: Prophet for the Ramadan and Eid remittance spikes, which drift 11 days a year against the Gregorian calendar and are therefore invisible to a month-of-year seasonal term, and SARIMA for the shorter cyclicality in the FX series. What ships is SARIMA(1,1,1)(1,1,1,12) alone. Prophet is named as the next step in the exploration notebooks and was never built, so the holiday model is the largest open item rather than a shipped feature.",
      },
      {
        call: "Static export pre-rendered at build time, not server-rendered per request.",
        reason:
          "The data updates daily, not by user request. Pre-render once at build time with the latest forecast, ship as static HTML + JSON, host on Vercel free tier. Loads instantly anywhere, costs nothing per visitor. The build is triggered by the daily Actions job that refreshes the forecast.",
      },
      {
        call: "Daily GitHub Actions refresh + auto-commit, not Vercel cron.",
        reason:
          "Vercel Hobby cron runs once per day but at a server-determined time. Actions cron runs at a precise schedule, has free unlimited minutes for public repos, and produces a visible workflow log. The Actions job: fetch CBG rates, then recompute Prophet/SARIMA, then commit `data/processed/*.csv`, then push, then Vercel auto-deploys the updated build. The ~25 commits visible in `git log` (`Refresh forecasts 2026-04-12`, `2026-04-13`, …) are this loop running on autopilot.",
      },
      {
        call: "Bypass Next.js fetch cache + use browser-like headers when querying CBG.",
        reason:
          "First version had `/api/fx` returning year-2000 rates instead of latest. Spent half a day debugging, turned out Next.js's fetch cache was holding a stale CBG response from build time. Worse: CBG occasionally returned different data based on user-agent (presumably to discourage scraping). Fix was to set `cache: 'no-store'` AND send a normal browser User-Agent header. Two unrelated bugs on the same code path (commits 06a6d18, 4e2d1e2).",
      },
      {
        call: "Plain-language interpretation alongside the chart.",
        reason:
          "A line chart with a forecast band is not enough for the average user. Added a plain-English interpretation paragraph: 'The Dalasi has weakened ~3% against the Pound this year. Forecasts suggest moderate stability through the next 6 months with a wider band around Eid. £100 today buys GMD 8,750, and the forecast suggests it will buy 8,400-9,100 next month.' The chart is for analysts; the prose is for everyone else (commit ac5e78f).",
      },
      {
        call: "Live-status badge with CBG date stamp, polled every 15 minutes.",
        reason:
          "Users don't trust financial data without knowing when it last updated. Added a 'Live · CBG date 2026-05-08' badge that polls the API every 15 minutes. If the date is more than 24 hours stale, it visibly flags it (commit db5e7b1).",
      },
    ],
    pivots: [
      "First version was just FX. Added remittances as an afterthought. Realised they mattered MORE than FX for the typical Gambian family, most don't trade currencies, they receive transfers. Reframed the dashboard around remittances and made FX the supporting layer.",
      "Used `exchangerate.host` as the primary FX source initially. Then discovered the CBG endpoint by accident while inspecting the bank's website. Switched primary to CBG and kept exchangerate.host as a cross-validation backup.",
      "Original ETL pipeline had no cleaning layer, just fetched, plotted. Found that CBG had occasional duplicate rows from their backend, plus a methodology break around 2010 where the calculation changed and rates jumped 8% overnight. Wrote a cleaning script: dedupe, outlier removal (3-sigma), and a methodology-break correction factor for pre-2010 rates. The forecasts stopped having weird spikes (commit ba82a7e).",
      "Mobile UX broke because the currency selector pills wrapped onto a second line under the amount input on narrow screens, pushing content off-screen. Restructured the layout so currency pills sit above the amount field on mobile, side-by-side on desktop (commit 64e7bec).",
    ],
    weaknesses: [
      "I did not know how Prophet and SARIMA differed before this project. I read both papers and fitted SARIMA with walk-forward holdouts, but I never got Prophet running on the Dalasi series, so the comparison I set out to make is still unmade.",
      "I was new to GitHub Actions cron schedules. First version had the wrong cron syntax and the job ran every minute. Fortunately discovered before committing API-key usage to that.",
      "Time-series cross-validation is different from random-split CV. Shuffling time-ordered data leaks the future into the training set. The evaluation pipeline was rewritten around walk-forward validation. Forecast metrics dropped from optimistic to realistic.",
      "I underestimated how much pre-2010 Dalasi data was non-comparable to post-2010 data due to a methodology break. Adding the correction factor was a research task rather than a coding task. I had to read the CBG's methodology footnotes to find the conversion ratio.",
    ],
    outcome: [
      "Live FX dashboard for Dalasi vs USD, EUR, GBP, CHF, JPY",
      "25 years of daily CBG rates",
      "6-month-horizon forecasts with confidence intervals (SARIMA, walk-forward validated against a random-walk baseline)",
      "Bilateral remittance corridor breakdown (UK, US, Spain and Germany to GM)",
      "'£100 next month' calculator for diaspora users",
      "60-day daily forecasts + monthly sending calendar",
      "Plain-language interpretation paragraph",
      "Daily auto-refresh via GitHub Actions, deploys on commit",
      "Static export, instant load on 3G",
    ],
    regret:
      "I'd add a free SMS-out for non-smartphone users, text the dashboard a query like 'GBP forecast' and get the answer back. Most of the audience that would benefit most is not on smartphones. Would need a free SMS gateway (Africa's Talking has limited free credits) or a Telegram bot as a stopgap. Adding next.",
    takeaway:
      "The CBG endpoint was sitting in the network tab the whole time. For financial forecasts, uncertainty intervals, model ensembles, plain-language interpretation, and last-updated timestamps are what make the numbers usable.",
  },
  "forge": {
    slug: "forge",
    problem:
      "FORGE started as a personal tool. I kept skipping days of study and telling myself I had not, and streak apps did not help because a single tap marks a day as done. The first version was a lock screen that asked what I had done that day and questioned vague answers. Using it taught me that a conversation can be talked around, while finished work cannot. So FORGE became what it is now: a mentored learning platform in which a week only counts once it is backed by real commits and deployed work, and a mentor has approved it.",
    research: [
      "Work on commitment devices (stickK, Beeminder) suggested that a commitment holds better when failing it has a visible cost. That shaped the early streak design.",
      "Structured interviewing guidance suggested that specific questions ('what was the bug, what did you try first?') are harder to answer vaguely than general ones. That shaped the first version's questions.",
      "Screen Time and Focus Mode can both be switched off from inside themselves, which made me think about where a constraint should live so that it still works when motivation is low.",
      "For the current platform, existing curricula and roadmaps were the reference for the 13 career tracks, and the Society of Actuaries syllabi for Exams P and FM were the reference for the practice engine.",
    ],
    constraints: [
      "Progress had to be checked against something outside the learner's own report.",
      "Checks had to be strict enough to mean something without feeling punishing, or people would stop using it.",
      "Running costs had to stay close to zero, since it runs on free tiers.",
      "It could not rely on surveillance or public shaming to work.",
    ],
    decisions: [
      {
        call: "Verify the week against commits and deployed work.",
        reason:
          "In the first version a language model questioned the learner about their day. It helped, but a confident description could still get through. Checking each week against the learner's actual GitHub commits and a deployed URL is harder to fake and easier to review.",
      },
      {
        call: "A mentor releases and approves each week.",
        reason:
          "Automated checks can confirm that work exists, not that it is good. A mentor's approval covers the part software cannot judge.",
      },
      {
        call: "Settings that cannot be changed on impulse (first version).",
        reason:
          "In the lock-screen version, settings sat behind a PIN set in advance, because I found I wanted to switch the app off on exactly the days it mattered.",
      },
      {
        call: "Signed certificates.",
        reason:
          "A certificate is only useful if an employer can check it, so each one is signed and verifiable.",
      },
    ],
    pivots: [
      "The first questioning prompt accepted answers like 'I studied for 2 hours' without follow-up. I rewrote it several times to ask for specifics without sounding harsh.",
      "I tried asking the user to appear on camera during check-ins. I removed it: it was intrusive, and it showed that someone was present without showing what they had done.",
      "I added a public streak leaderboard and later removed it, because it encouraged people to protect a number rather than do the work.",
      "When a streak broke, the early version showed a zero and a sad face. I changed it to ask for the first specific thing the user would build next, which felt more like a restart than a penalty.",
      "Sign-up was required from the start, so I added a guest mode (commit 12cdb83) that lets people try it with data wiped when the tab closes.",
      "The biggest change was moving from questioning a learner about their day to verifying finished work against roadmaps, with a mentor in the loop.",
    ],
    weaknesses: [
      "I had not used NextAuth v5 before, and its configuration differs a lot from v4, so I spent several days rebuilding the authentication around it.",
      "I underestimated how quickly I would try to get around my own rules. Testing on myself is what led to the PIN on settings.",
      "Writing a prompt that is sceptical without being unkind took many attempts, and I am still not sure it is right.",
      "Vercel's free tier allows one scheduled job a day, so the daily job triggers the others in sequence.",
    ],
    outcome: [
      "13 career roadmaps, 12 to 43 weeks long, with curated video resources",
      "Weekly progress verified against GitHub commits and deployed URLs",
      "Mentors who release and approve each week",
      "Signed certificates that an employer can verify",
      "An Exam P and FM practice engine with graded, non-repeating questions",
      "Guest mode for trying it without an account",
      "Still in development",
    ],
    regret:
      "I would have tested the core idea, that verified work beats self-reporting, with a few real learners much earlier, instead of building features for a version I was the only user of.",
    takeaway:
      "The first version tried to judge what people said they had done. The current one checks what they actually produced, which so far seems both simpler and fairer.",
  },
  "hireiq": {
    slug: "hireiq",
    problem:
      "Application forms are frustrating on both sides. Candidates often hear nothing back, and hiring teams receive many applications that are hard to compare. The conversation that should be happening, 'tell me about a project, I'll ask follow-ups', is replaced with a static form. A static form can't ask follow-ups, can't probe weak answers, and can't tell a strong candidate from a polished CV. I built a system that holds that conversation instead and produces a scored report at the end, with the reasoning shown.",
    research: [
      "Structured-interview research (Schmidt & Hunter 1998 meta-analysis, more recent McDaniel reviews) is the basis. Structured interviews predict job performance about 2x better than unstructured ones. Key levers: rubric-based scoring, anchored rating scales, multiple criteria per run.",
      "Workday, Greenhouse and Lever structure their candidate pipelines around the static form, which is what 1990s HR software was. The conversation is absent from all three.",
      "Gemini Flash 2.0 was the choice for latency and cost: fast responses at a much lower cost than larger models. For a high-volume conversational interviewer, latency and cost matter more than peak reasoning ability.",
      "Legal hiring constraints (EEOC US, GDPR EU, employment law) set the boundaries on what the AI can ask and what the report can say. Protected-category questions are avoided; assessments are role-relevant.",
      "WeasyPrint and CSS-print specs are the PDF path. PDF generation from HTML is well-trodden, but small mistakes (missing print stylesheet, browser-quirk fonts) ruin the output.",
    ],
    constraints: [
      "The conversation has to feel like a real interview. Multi-second response delays kill the flow.",
      "Hiring teams have to justify their decisions internally, so the scoring has to be defensible on its own terms.",
      "Couldn't pay for GPT-4 on every candidate at scale.",
      "Candidates apply on slow connections; all interactions had to feel instant.",
      "Render free tier for the Python backend, which means cold starts of ~30s if no traffic for 15 min.",
    ],
    decisions: [
      {
        call: "Gemini Flash 2.0, not GPT-4 or the model.",
        reason:
          "Conversational interviewing is high-volume, low-stakes-per-token (the report is where reasoning matters, not the question generation). Flash is fast, much cheaper than larger models, and good enough for structured questions. Saving budget for scoring, where quality actually matters.",
      },
      {
        call: "Adaptive follow-up, not a fixed question list.",
        reason:
          "If the candidate gives a weak answer, the system asks for specifics. If they nailed it, it moves on. Mirrors how a good interviewer behaves. A fixed list of questions cannot do that.",
      },
      {
        call: "Scored report with strengths + concerns + binary recommendation.",
        reason:
          "Hiring teams need to defend decisions to compliance, to other interviewers, to themselves. The report breaks down what the candidate did well, what was weak, and gives a hire/no-hire recommendation. Hiring manager can override but has the structure to override against.",
      },
      {
        call: "PDF reports via WeasyPrint, not browser print.",
        reason:
          "Recruiters live in PDF, they print, share, attach to ATS systems. Generating the report as styled HTML and converting via WeasyPrint gives me a clean PDF without writing PDF layout code by hand. Picked WeasyPrint over alternatives (ReportLab too low-level, Puppeteer needs Chrome) because it renders CSS faithfully on a Python-only stack.",
      },
      {
        call: "LocalStorage session persistence with auto-resume.",
        reason:
          "Candidates abandon mid-interview if they lose connection or close the tab. Lost candidates = wasted interview cost. I persist the conversation state to localStorage on every turn. On refresh, the app silently resumes from the last turn without re-asking anything. Removed the auth screen entirely for `/apply`. Anyone with the link can apply, and the session token is in the URL (commits a370f33, 540b575).",
      },
      {
        call: "Knockout questions + severity engine, not just open Q&A.",
        reason:
          "Some criteria are non-negotiable, such as whether the candidate has legal authorisation to work in country X, or a driver's licence for a delivery role. Those should be knockout questions that auto-reject if failed. Built a severity engine where each question carries a hire/maybe/reject weight, and a single 'reject' on a knockout ends the interview gracefully (commits 920c3d7, 5113156).",
      },
      {
        call: "Job form v2 with structured fields (visibility, language proficiency, candidate info sections).",
        reason:
          "Original job form was free-text. Realised employers need structured fields for: job visibility (public vs private link), required language proficiency (CEFR levels), candidate info collection sections. Rewrote the form as v2 with these as first-class fields. Took months but the data model now supports filtering by language, by role type, by seniority (commit 7803262).",
      },
      {
        call: "Cold-start CORS warmup gate.",
        reason:
          "Render free tier sleeps the backend after 15 min idle. First candidate after a sleep hits a 30-second cold start that ALSO causes CORS failures (preflight fails before the function is up). Built a `/health` warmup gate that the frontend pings before showing the chat UI. UI shows 'getting interview ready…' for the cold-start window, then transitions cleanly (commit 0c55a07).",
      },
    ],
    pivots: [
      "First version generated all questions upfront from the job description, then asked them in order. Felt robotic. Switched to streaming question generation per turn, conditioning on prior answers. Slower per turn but the conversation flowed (commit 354462b).",
      "Initial scoring model gave wildly different scores for the same answer when re-run. Added temperature=0 plus a structured prompt with an explicit rubric (1-5 on each criterion). Consistency went up 80%.",
      "Tried AsyncGroq SDK first, then ran into mysterious connection bugs in production. Switched to direct httpx REST calls (commit f2b896d).",
      "Originally used Gemini Flash everywhere. Hit rate-limit issues during traffic spikes. Added Groq as a fallback (commit 5b3df5d, 6874a2e). Multi-provider with automatic failover became table stakes after that.",
      "Auth flash bug: candidates would briefly see a login screen even though /apply doesn't require auth. Caused by a race condition, AuthProvider mounted before checking the route. Excluded /apply from AuthProvider entirely (commit 1109b40).",
      "OAuth loop: signing in with Google would redirect into an infinite cycle on certain edge cases. Spent two days debugging Supabase OAuth + Vercel SSR + Render API CORS interactions. Fix involved hardcoding the production CORS origin instead of wildcard+credentials (which is invalid CORS), and a fix in the redirect_to flow (commit 3e651e0).",
    ],
    weaknesses: [
      "I had not built a multi-page Streamlit-like flow with state persistence before. Streamlit's state model resets on every interaction. Switched to Next.js pages with localStorage hydration after a frustrating week.",
      "CORS in production with credentials + multiple origins is genuinely confusing. I shipped wildcard+credentials twice before realising it's silently invalid. Now I default to hardcoded explicit origins per environment.",
      "I underestimated how brittle SSE streaming is across reverse proxies. Vercel's edge proxy buffered chunks instead of forwarding them. Had to set explicit response headers (`X-Accel-Buffering: no`, `Cache-Control: no-cache, no-transform`) to force pass-through (commit a2bbe53 in coldpilot, but the lesson came from hireiq first).",
      "Scoring rubric design is its own field. The first scoring prompt produced inconsistent results because it asked the model to score on multiple dimensions simultaneously without clear weight. The multi-criteria decision-analysis literature is the reference. Scoring was rewritten as per-criterion 1-5 with explicit anchors, then aggregated.",
    ],
    outcome: [
      "Full pipeline: job posting, then adaptive interview, then scored report, then PDF",
      "Runs on NVIDIA's free OpenAI-compatible endpoint (mistral-medium-3.5-128b), after pivoting off Gemini for rate limits and then off Groq",
      "Supabase + RLS for candidate data",
      "WeasyPrint PDF reports for hiring teams",
      "LocalStorage session resume, candidates can refresh / lose connection without losing the interview",
      "Knockout question + severity engine",
      "Job form v2 with structured fields (visibility, language proficiency, candidate sections)",
      "Cold-start warmup gate hides Render's 30s wakeup from candidates",
    ],
    regret:
      "Should have added video question support from the start. Some senior roles want to see candidates speak, not just type. Roadmap. Also should have built an ATS-export integration (Greenhouse, Lever, Workday) earlier, recruiters live in those tools and copying scored reports manually is friction.",
    takeaway:
      "A static form can be replaced with an interview at roughly the same UX cost if the model is chosen for the job. The remaining work was edge cases: CORS, cold starts, OAuth loops.",
  },
  "credit-risk-scorecard": {
    slug: "credit-risk-scorecard",
    problem:
      "Microfinance institutions in West Africa often make lending decisions with limited analytical support. Decisions can depend heavily on the individual loan officer's judgement. I wanted to build a credit scorecard following the Basel II approach myself, rather than through a library, to understand WoE, IV, points conversion, validation and stress testing properly. It gives the loan officer a quantified second opinion rather than taking the decision off them.",
    why: {
      need: "A lender can check a model, see that it looks stable, and still lose money. I wanted to see when the usual check misses trouble.",
      compare: {
        headers: ["Check", "What it said", "What happened"],
        rows: [
          ["Stability check (PSI), the usual warning sign", "0.002, which reads as stable", "Defaults rose from 12.3% to 15.9%"],
          ["Testing on loans from the same months", "Looked slightly better, by about 0.02 Gini", "Testing on later loans gave 0.27, which is the figure I report"],
        ],
      },
      note: "The loans are synthetic, and the model is weaker than a lender would accept (Gini 0.27, target 0.4). The useful part is what the checks missed.",
    },
    research: [
      "Naeem Siddiqi's 'Credit Risk Scorecards' is the methodology reference. The WoE/IV chapter is the core of the pipeline.",
      "The Basel II framework (BCBS Pillar 1) sets the target. The Internal Ratings-Based Approach has three components: PD (probability of default), LGD (loss given default), EAD (exposure at default). The scorecard implements PD; the rest are placeholders for the next iteration.",
      "Regulatory technical standards from BCBS, EBA and the Federal Reserve set the validation requirements. The gauntlet (Gini, KS, PSI, ROC) is non-negotiable for a regulated model. All four are implemented.",
      "Population Stability Index methodology (Karakoulas 2004) sets the drift check. PSI compares score distributions between training and out-of-time samples. Below 0.1 is no shift, 0.1 to 0.25 is moderate, above 0.25 is significant. The industry threshold for 'do not deploy' is 0.25.",
      "West African microfinance dynamics set the generator: group lending (joint liability), seasonal income (agricultural cycles), gender roles in finance (women's repayment rates often higher than men's). The synthetic generator reflects those patterns rather than cloning German Credit defaults.",
    ],
    constraints: [
      "No real loan data. Privacy, NDAs, none of it accessible to a student researcher.",
      "Had to be explainable end-to-end, every step audit-able for a regulator.",
      "Aspirational target: Basel II framework, the international standard.",
      "Models like XGBoost or random forest, while higher-accuracy, are NOT permitted in regulated credit scoring without extensive explainability layers. Logistic regression with WoE was the only sound choice.",
      "Validation: Gini, KS, PSI, all required to pass.",
    ],
    decisions: [
      {
        call: "Generate 12,000 synthetic West African microfinance loans with regionally-calibrated distributions.",
        reason:
          "I can't get real microfinance data, and toy datasets like German Credit don't reflect West African dynamics (group lending, sector-specific defaults, dependent counts that matter). I built a synthetic generator with fields specific to the region: `group_lending` (boolean), `has_collateral` (boolean), `country` (categorical), `sector` (agriculture, services, manufacturing), `dpd_history_days` (days past due in prior loans). Default rates calibrated to public microfinance default-rate stats. Not perfect, but more honest than a German Credit clone.",
      },
      {
        call: "WoE/IV feature selection, then logistic regression, no fancier model.",
        reason:
          "Basel II requires explainability. Random forests and XGBoost are forbidden in production credit scoring without extensive explainability layers because regulators can't audit them. Logistic regression with WoE-transformed features is the industry standard for a reason: the points-per-feature can be read off the model, and a score of 480 can be explained exactly.",
      },
      {
        call: "WoE binning by deciles for continuous features, optimal binning for categoricals.",
        reason:
          "Raw `monthly_income_usd` had high IV but skewed distribution and unstable bands. Binned into deciles via WoE, became more stable across the population. For categorical features (`sector`, `loan_purpose`), used optimal binning to merge low-volume categories together. The trade-off: lose some information, gain stability and explainability.",
      },
      {
        call: "Validation gauntlet: Gini, KS, PSI, ROC, all required to pass.",
        reason:
          "Three different lenses on model quality: Gini (overall discrimination, want > 0.4), KS (best cutoff separation, want > 0.3), PSI (population stability over time, want < 0.1). A model that passes one and fails another is a red flag. I rejected several feature sets that had high Gini but unstable PSI before settling on the final set. Final: Gini 0.27 and KS 0.21 on the time-based holdout, both short of those thresholds, with PSI 0.002 comfortably inside. The discrimination ceiling is set by the generator, not the modelling: no feature reaches Strong information value (the strongest, dti_ratio, reaches IV 0.15, and the ten selected features sum to about 0.59), and a scorecard cannot separate better than its features do. The number reported is the one the pipeline actually produces.",
      },
      {
        call: "Time-based holdout, not random-split holdout.",
        reason:
          "The first version validated on a random split, so the holdout came from the same months as the training data and every stability measure was flattering by construction. The loan book had no origination date at all, so a time-based split was not merely unused, it was impossible. Adding a vintage column and refitting on the earlier 70 percent of the book cost about 0.02 Gini, and it produced a result I did not expect: PSI stayed at 0.002 while realised defaults rose from 12.3 to 15.9 percent. PSI compares score distributions, so it cannot see a deterioration driven by something no feature measures. Monitoring PSI alone would have reported this model as stable.",
      },
      {
        call: "Multi-scenario stress tests: drought, currency crisis, pandemic.",
        reason:
          "Real lenders need to know: what happens to default rates under shock? I implemented stress tests that multiply default probabilities by scenario-specific factors (drought: 1.5x for agriculture loans, currency crisis: 1.3x across the board, pandemic: 2.0x for services). The output shows band-by-band default-rate impact and capital-requirement implications. The stress test runs the whole book through the scenario.",
      },
      {
        call: "Basel II points conversion with explicit factor + offset.",
        reason:
          "Logistic regression coefficients are abstract. Points conversion turns them into a 300-850 score every loan officer can use. Picked factor 28.85 / offset 487.123 (industry standard) so the score doubles odds at every 20-point increment. The points card is what a loan officer actually sees.",
      },
    ],
    pivots: [
      "First feature set had monthly_income as raw, high IV but skewed. WoE-binning by deciles became more stable across population shifts. Standard scorecard practice but I had to discover it via the validation failing.",
      "I assumed a time-based holdout would make PSI reveal the drift. It did not. The split was still the right change, because a same-period holdout measures nothing, but the number I expected to move stayed flat and the damage showed up in the outcome rate instead. That taught me more than a confirming result would have: a stability metric can only see the thing it is computed on.",
      "Originally tried XGBoost first because the accuracy was higher. Realised the explainability requirement made it disqualifying. Killed the XGBoost branch and went back to logistic regression. The right model is the one regulators allow.",
      "Stress tests originally hardcoded scenario multipliers in the script. Refactored to a `SCENARIOS` config so new shocks (climate, geopolitical) could be added without rewriting validation code.",
    ],
    weaknesses: [
      "WoE/IV was new to implement from scratch. The Siddiqi chapter is the reference, and `compute_all_woe_iv` and `woe_transform` are the implementation. Writing the code made the formulas concrete.",
      "Population Stability Index was new. The intuition, comparing two distributions via a sum of `(actual - expected) * ln(actual/expected)`, wasn't obvious at first. Built a synthetic test where I manually shifted the distribution and watched PSI track it.",
      "Synthetic data generation is more art than science. My first generator produced loans where every feature was uniformly distributed; the model learned nothing because there was no real signal. Re-built the generator with realistic correlations: higher income, lower default; longer term, higher default; group lending, lower default.",
      "Capital-requirement math (RWA, capital floor) is in the Basel II framework but I'm only at the PD layer. I have not implemented LGD or EAD.",
    ],
    outcome: [
      "12,000 synthetic West African microfinance loans, regionally-calibrated",
      "WoE/IV feature selection pipeline, optimal binning for categoricals",
      "Basel II points conversion (factor 28.85, offset 487.123)",
      "Validation: Gini 0.27, KS 0.21 on a later-vintage holdout, below industry thresholds and reported as such, capped by the synthetic generator's weak feature signal rather than by the fitting",
      "PSI 0.002 across vintages: the score distribution held while realised defaults rose from 12.3 to 15.9 percent, because the deterioration came from a macro shock no feature observes. PSI alone would have called the model stable",
      "Multi-scenario stress testing (drought, currency crisis, pandemic)",
      "Live Next.js + Recharts dashboard",
      "Explainable end-to-end: every score traceable back to feature contributions",
    ],
    regret:
      "I'd swap synthetic data for real anonymised data the moment I have access. The synthetic generator is calibrated to public stats, but it cannot capture interaction effects I have not thought of. I also need to extend to LGD and EAD for full Basel II coverage.",
    takeaway:
      "In a regulated setting, being able to explain the model mattered as much as its accuracy, which is a large part of why WoE logistic regression is so widely used. I also learned that a random split can make a model look better than it will be on later loans.",
  },
  "life-insurance-risk": {
    slug: "life-insurance-risk",
    problem:
      "I wanted to learn actuarial science by applying it as well as reading it, so I built a full life insurance risk model for Sub-Saharan Africa from first principles: mortality, survival analysis, premium pricing and Monte Carlo VaR. All data is synthetic, so the project demonstrates the method and does not measure real mortality experience. Every step is implemented myself rather than imported from an actuarial package. Sub-Saharan Africa specifically, because the standard models are calibrated on US and UK data. They under-represent the constant background hazard rate that matters here: accidents, infectious disease, road traffic. They also over-represent old-age mortality patterns that do not apply to a younger population.",
    research: [
      "Gompertz (1825) and Makeham (1860) are the basis. Pure Gompertz models exponential mortality increase with age; Makeham adds a constant background hazard. For Sub-Saharan Africa, where the constant hazard is materially higher (malaria, road traffic, infectious disease), the Makeham term is essential. The original papers, rather than the textbook summaries, are where the second term's role becomes clear.",
      "Cox (1972) Proportional Hazards is the survival-analysis standard. The C-index (concordance) is the equivalent of AUC. Industry-standard 'good' is above 0.7, 'excellent' above 0.8.",
      "Klein & Moeschberger's 'Survival Analysis' is the reference for censoring and truncation handling. Most insurance data has both: right-censoring when a policy term ends, left-truncation for delayed entry.",
      "Monte Carlo variance-reduction techniques (control variates, antithetic variables) stabilise VaR at 5,000 scenarios.",
      "Sub-Saharan Africa health stats from the World Bank and WHO set the profile calibration: life expectancy distributions, mortality ratios by age band, leading causes of death.",
      "COVID-era mortality data set the pandemic stress calibration. Sub-Saharan Africa's reported pandemic mortality was lower than other regions, with higher uncertainty bands.",
    ],
    constraints: [
      "No real African insurance data, most insurers don't share, and what's published is too aggregate to fit individual-level models.",
      "Pandemic was recent. Any stress test had to take that seriously without overfitting to a one-time event.",
      "Target: Cox PH C-index above 0.75 (industry good).",
      "Actuarial work is regulated. Black-box ML does not pass review.",
    ],
    decisions: [
      {
        call: "Gompertz-Makeham, not just Gompertz.",
        reason:
          "Pure Gompertz models the exponential mortality increase with age. Makeham adds a constant background hazard rate, accidents, infectious disease, baseline causes that don't depend on age. For Sub-Saharan Africa, where the constant hazard is materially higher (malaria, road traffic), the Makeham term matters. Implemented via maximum likelihood with scipy.optimize rather than a canned package.",
      },
      {
        call: "Cox Proportional Hazards via lifelines, not bespoke.",
        reason:
          "Implementing Cox PH from scratch is a rabbit hole, Breslow ties, partial likelihood, baseline hazard estimation. lifelines is solid for the regression part. I implemented Gompertz-Makeham fitting myself, where the learning was, and used lifelines for Cox.",
      },
      {
        call: "Add age × risk-class interaction term to Cox PH.",
        reason:
          "First Cox PH had C-index of 0.62, below industry standard. The marginal effect of being a smoker is different at age 25 vs age 65. Adding the interaction term (age × risk_class) jumped C-index to 0.77. Cox PH's proportional-hazards assumption is violated when interactions matter, and the low C-index is what surfaced it.",
      },
      {
        call: "Monte Carlo VaR with 5,000 scenarios + pandemic shock.",
        reason:
          "VaR at 95% and 99% gives the insurer two budget constraints. Single-point projections are useless for capital reserves; only the tail matters. The pandemic scenario multiplies mortality by 1.8x to 3.5x, calibrated to COVID excess-mortality data. 5,000 scenarios is enough for a stable 99th-percentile VaR.",
      },
      {
        call: "5,000 synthetic profiles calibrated to regional age distributions.",
        reason:
          "Same constraint as the credit scorecard, no real data. The profiles match Sub-Saharan Africa World Bank data on age, sex, and risk class. The model learns regional patterns, not American textbook ones. Real data would be better, and calibrated synthetic is the next best alternative.",
      },
      {
        call: "Vectorise Monte Carlo in NumPy, not pandas.",
        reason:
          "First implementation looped over 5,000 scenarios in a pandas DataFrame. Took 4 minutes per run. Rewrote in NumPy with vectorised sampling. Same results, 30x faster, 8 seconds per run.",
      },
      {
        call: "Mobile-first dashboard with responsive percentile cells.",
        reason:
          "Actuarial dashboards are usually desktop-first. The percentile table (P50, P75, P95, P99 of loss distribution) overflowed on phones. Rewrote each cell as a responsive grid with label-left and value-right on phone, full row on desktop (commits 3882545, b89e8c2).",
      },
    ],
    pivots: [
      "First Cox PH had C-index of 0.62, below industry standard. Realised I'd left out interaction effects between age and risk class. Adding the interaction term jumped C-index to 0.77.",
      "Monte Carlo initially ran in pandas. 4 minutes per run. Rewrote in NumPy with vectorised sampling. 8 seconds. Same results.",
      "Pandemic stress factor was originally a single 2.5x multiplier across all ages. Realised the COVID excess-mortality data shows much higher concentration at older ages. Re-calibrated to age-band-specific multipliers: 1.5x at 30-50, 3.5x at 70+.",
      "Survival curve plots had inconsistent y-axis ranges across risk groups, making them hard to compare. Standardised the y-axis range and added grid lines so the curves compare directly.",
    ],
    weaknesses: [
      "I had not used scipy.optimize for MLE before this project. Spent a day learning the BFGS optimiser's quirks and how to set initial parameter estimates so it converges.",
      "Censoring and truncation are subtle. My first survival fit ignored left-truncation (delayed entry into the risk pool), which biased the hazard rate downward. Re-read Klein & Moeschberger, fixed the entry-time handling.",
      "Cox PH's proportional-hazards assumption is exactly that, an assumption. When violated, the model is wrong in subtle ways. Schoenfeld residuals are what surface a violation. I check them as part of every fit.",
      "Variance reduction in Monte Carlo (control variates, antithetic variables) reduced the run time and stabilised the tail estimates once implemented.",
    ],
    outcome: [
      "Gompertz-Makeham mortality model fitted from scratch via MLE",
      "Cox PH C-index 0.78 on a held-out 30 percent, 0.77 in-sample, with 0 of 5 covariates breaching proportional hazards",
      "Kaplan-Meier curves with log-rank tests across risk groups",
      "5,000-scenario Monte Carlo VaR (95%, 99%)",
      "Pandemic stress test calibrated to COVID excess-mortality data",
      "Age-band-specific shock multipliers",
      "Vectorised NumPy implementation (8s for full Monte Carlo)",
      "Live Next.js + Recharts mobile-responsive dashboard",
    ],
    regret:
      "I'd add a reserves projection module: given current policies and the mortality model, what's the IBNR (incurred but not reported) estimate? I also need to add LGD and EAD analogues for life products (sum-assured at risk).",
    takeaway:
      "Reading about Gompertz-Makeham explained the formula. Fitting it myself showed me why the second term matters.",
  }
};

/**
 * Studies that no longer match their code, held back until rewritten.
 * life-insurance-risk claims fitted mortality, an interaction term and no
 * proportional-hazards breach; the repository has none of these.
 */
const OUT_OF_DATE = new Set(["life-insurance-risk"]);

/** Only studies for projects the site shows. */
export const CASE_STUDIES: Record<string, CaseStudy> = Object.fromEntries(
  Object.entries(ALL_CASE_STUDIES).filter(
    ([slug]) => !OUT_OF_DATE.has(slug) && PROJECTS.some((p) => p.slug === slug)
  )
);

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES[slug];
}
