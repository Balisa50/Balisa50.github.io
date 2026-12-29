/**
 * Long-form research article for "The Gambia 2074".
 * The readable companion to the code and the engineering case study: the actual
 * findings, written plainly for a journalist, planner or examiner, with the
 * charts inline. Wide editorial layout (sticky contents rail + main column),
 * flat, no cards.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "The Gambia in 2074: an independent population projection",
  description:
    "Built on the 2024 census and the UN's own methods, an independent projection puts The Gambia at 4.66 million by 2074 (4.35 to 4.98 million), about 13% below the official figure. The findings, the charts, and what they mean.",
};

const FIG = "/research/gambia-2074";
const REPO = "https://github.com/Balisa50/gambia-population-projection";

const SECTIONS = [
  ["why", "Why this matters"],
  ["data", "The numbers we actually have"],
  ["surprise", "A 13% gap"],
  ["mortality", "How mortality has fallen"],
  ["models", "Three mortality models"],
  ["engine", "Checking the method"],
  ["result", "What the projection says"],
  ["dividend", "The dividend, and the ageing"],
  ["limits", "What I'm not sure about"],
  ["bottom", "The bottom line"],
] as const;

/** The charts were drawn for a dark ground, so they get one. */
function Fig({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="my-12 lg:-mr-24 xl:-mr-40">
      <div data-room="ink" className="p-4 sm:p-7">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${FIG}/${src}`} alt={alt} className="w-full" loading="lazy" />
      </div>
      <figcaption className="mt-3 max-w-[64ch] text-[1rem] leading-[1.5] text-text-faint">{caption}</figcaption>
    </figure>
  );
}

function H({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="display mt-20 scroll-mt-24 text-[clamp(2.485rem,4.828vw,3.905rem)] first:mt-0">{children}</h2>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="ui mt-5 text-[1.125rem] leading-[1.65] text-text">{children}</p>;
}

export default function GambiaResearchArticle() {
  return (
    <>
    <Nav />
    <main id="main" data-room="ink">
      <header data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 pb-16 pt-14 sm:px-10 sm:pb-24 sm:pt-20">
          <h1 className="display text-[clamp(3.905rem,13.49vw,12.78rem)]">The Gambia in 2074</h1>
          <p className="ui mt-7 max-w-[44ch] text-[clamp(1.25rem,2vw,1.75rem)] font-medium leading-[1.3] text-text">
            An independent projection for The Gambia, built on the 2024 census and the same family of methods the UN
            applies. It lands about 13% below the official figure by 2074. The code and inputs are open, so the numbers
            can be checked.
          </p>
          <p className="ui mt-6 text-[1rem] text-text-secondary">Abdoulie Balisa, June 2026, a 12-minute read</p>
          <dl className="mt-14 grid grid-cols-1 gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { v: "4.66m", l: "people by 2074, with a 95% range of 4.35 to 4.98 million" },
              { v: "13%", l: "below the UN's current figure" },
              { v: "77 to 49", l: "the fall in the dependency ratio" },
              { v: "1%", l: "from the UN projection when given the same inputs" }
            ].map((s) => (
              <div key={s.l} className="flex flex-col-reverse justify-end border-t-2 border-ink pt-3">
                <dt className="mt-1 max-w-[26ch] text-[1.0625rem] leading-snug text-text-secondary">{s.l}</dt>
                <dd className="num text-[2.25rem] font-semibold leading-none text-ink">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto w-full max-w-shell px-5 pb-28 pt-14 sm:px-10 sm:pt-20">
        <div className="lg:grid lg:grid-cols-[13rem_minmax(0,46rem)] lg:gap-20 xl:gap-32">
          <nav aria-label="Contents" className="hidden lg:block">
            <ol className="sticky top-28">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="ui block border-l-2 border-rule py-1.5 pl-4 text-[1rem] leading-snug text-text-secondary transition-colors hover:border-here hover:text-ink">{label}</a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="min-w-0">
            <H id="why">Why this matters</H>
            <P>
              Almost every big decision a government makes leans on one quiet number: how many people
              there will be, and of what ages. It decides how many classrooms and teachers the country
              needs, how big the future workforce and the pension bill will be, how many clinics to
              build and where. Get the number wrong and you under-build schools for a generation, or
              you plan a pension system for a population that never arrives.
            </P>
            <P>
              For The Gambia, that number has only ever come from one place, the United Nations. And the
              UN&apos;s current projection was finished before the country counted itself for the first
              time in over a decade. So I did something simple. I took the new 2024 census, used the same
              modelling the UN uses, and worked out the future population myself, in the open, so anyone
              can check it. This is that second opinion.
            </P>

            <H id="data">The numbers we actually have</H>
            <P>
              Here is the hard part. Death registration in The Gambia is still incomplete, so there is no full
              national record of who dies at what age, year after year. That record is exactly what you need to
              forecast mortality, and without it The Gambia does not appear in the Human Mortality Database, the dataset
              researchers normally reach for.
            </P>
            <P>
              What we do have is a patchwork. The UN publishes reconstructed estimates that fill the gaps.
              Two long-running research sites, at Farafenni and Basse, have tracked births and deaths in
              their districts since 1981 and 2007. National surveys measure child deaths fairly well and
              adult deaths roughly. And every decade or so, a census counts everyone. The honest way to
              work here is not to hide that thinness behind a single confident figure. It is to build the
              forecast carefully, say out loud how uncertain each piece is, and carry that uncertainty all
              the way through to the answer.
            </P>

            <H id="surprise">A 13% gap</H>
            <P>
              The first real finding fell out before I forecast anything. The UN puts The Gambia at about
              2.73 million people in 2023. The 2024 census counted roughly 2.42 million. That is a gap of
              around 300,000 people, about 13%, and it runs the same way in every past census too. The UN
              has consistently sat above the count on the ground.
            </P>
            <P>
              This is not the UN being careless. Their 2024 estimates were locked in before the census
              results came out, and they deliberately adjust counts upward for people they think get
              missed. But the gap is real, and it matters, because if you start a 50-year projection from
              a number that is already above the census count, every future year inherits the difference. Re-basing the whole
              thing on the census is the single most important decision in this project.
            </P>

            <H id="mortality">How mortality has fallen</H>
            <P>
              The good news first. Life in The Gambia has gotten dramatically longer. A baby born in 1950
              could expect to live about 31 years. By 2023 that was 66. Infant mortality fell by more than
              four-fifths over the same stretch. The chart below shows the whole picture at once. Every
              point is the death rate at one age in one year, and the surface steadily lightens, meaning
              fewer deaths, as the decades pass.
            </P>
            <Fig
              src="eda_mortality_surface.png"
              alt="Heatmap of mortality by age and year, with age curves for selected years"
              caption="Mortality in The Gambia from 1950 to 2023. On the left, the death-rate surface gets lighter over time. On the right, the age pattern of death drops decade by decade, with the familiar spike in infancy easing the most."
            />

            <H id="models">Three mortality models</H>
            <P>
              To project mortality forward I used the Lee-Carter model. It is the workhorse behind the
              UN&apos;s own forecasts, and the idea is intuitive: find the overall trend in how fast death
              rates are falling, then carry it forward. I built it three ways, each more careful than the
              last, partly to be thorough and partly to see how much the choice of method actually changes
              the answer.
            </P>
            <P>
              The plain version fits the trend directly. The Bayesian version does the same thing but
              keeps track of its uncertainty, using a method called Markov-chain Monte
              Carlo, so the final forecast comes with a proper range rather than a single line. The third,
              coherent version forecasts The Gambia alongside seven West-African neighbours at once, so the
              country cannot quietly drift off to a life expectancy its region has never seen. All three
              landed in the same place: life expectancy reaching about 75 years by 2074.
            </P>
            <P>
              They disagreed about one thing, and the disagreement is itself worth reporting. My forecasts
              all produced a fairly tight range around that 75-year figure. The UN&apos;s forecast is much
              wider. The reason is that the UN&apos;s method builds in a kind of structural doubt about how
              fast mortality can keep improving over half a century, doubt that simple trend-extrapolation,
              even a careful Bayesian one, does not capture. In plain terms: my models may be a little too
              confident about the long run, and the UN&apos;s wide band is doing real work.
            </P>
            <Fig
              src="bayes_lc_vs_wpp_e0.png"
              alt="Life expectancy forecast comparing the Bayesian model with the UN, with uncertainty bands"
              caption="Life expectancy to 2074. My Bayesian forecast (red) tracks close to the UN's middle estimate (blue) but with a much narrower band. The UN's wide band reflects long-run uncertainty that trend models tend to understate."
            />

            <H id="engine">Checking the method</H>
            <P>
              A forecast engine is only worth trusting if it can reproduce an answer we already know. So
              before I fed it my own inputs, I fed it the UN&apos;s, and asked whether it could rebuild the
              UN&apos;s published projection. It did, staying within 1% all the way to 2074. That tells me
              the population accounting, the part that ages people forward, adds births and subtracts
              deaths, is sound.
            </P>
            <P>
              I also tested the mortality model the way you would test any forecast: I trained it only on
              data up to 2010 and asked it to predict 2011 to 2023, years it had never seen. It was off by
              about two-thirds of a year on average, and the truth landed inside its range every single
              year. That is a reassuring track record for something now being asked to look fifty years
              ahead.
            </P>
            <Fig
              src="projection_overview.png"
              alt="Total population versus the UN, population pyramids for 2023 and 2074, and dependency ratios"
              caption="Three views. Left, my engine (red) sitting on top of the UN's line (dashed) during the validation test. Middle, the age pyramid shifting from a wide young base toward a fuller adult shape. Right, the dependency ratio falling then slowly rising."
            />

            <H id="result">What the projection says</H>
            <P>
              With the engine trusted and the base re-set to the census, I ran the projection a thousand
              times over, each run drawing a slightly different mortality and fertility future, so the
              spread of results becomes a real measure of uncertainty. The population reaches about 3.74
              million by 2050 and 4.66 million by 2074, with a 95% range of 4.35 to 4.98 million.
            </P>
            <P>
              Because it starts from the census rather than the UN&apos;s higher 2023 figure, it runs about
              0.7 million below the UN&apos;s own line all the way out. That difference, the size of a
              decent-sized region, is not a modelling quirk. It is what happens when you take the new count
              seriously.
            </P>
            <Fig
              src="independent_projection.png"
              alt="The Gambia's projected population to 2074 with credible bands, and the 2024 versus 2074 pyramid"
              caption="The headline. On the left, my census-based projection (gold, with its 80% and 95% bands) sits steadily below the UN's line (blue) right through to 2074. On the right, how the age structure changes between 2024 and 2074."
            />

            <H id="dividend">The dividend, and the ageing</H>
            <P>
              The most important part of this is not the headcount, it is the shape. Today, for every 100
              working-age Gambians there are about 77 dependents, mostly children. By the 2070s that drops
              to around 49. Economists call the gap that opens up the demographic dividend. It is the same
              window that lifted South Korea and much of East Asia, when a large, growing working-age
              population can pull a country up fast. The catch is that it only pays off if those workers
              find real jobs and real schooling. The window opens on its own. The dividend does not.
            </P>
            <P>
              At the same time, a quieter shift is coming. The number of Gambians over 65 grows more than
              sevenfold, from about 73,000 today to roughly 550,000, and their share of the population rises
              from 3% to about 12%. Measured against the working-age population, old-age dependency roughly
              triples, from 5 to 18 per 100. The Gambia is young today and will stay young for decades, but it will need
              pensions and elderly healthcare it has barely begun to build, and the cheapest time to start
              building them is during the dividend years, while the working population is large and the
              elderly one is still small.
            </P>

            <H id="limits">What I&apos;m not sure about</H>
            <P>
              Every number here comes with a range rather than a single figure. The biggest open questions are migration, which is volatile for The Gambia and
              which I handled as a single central scenario, and the fine detail of the new census, which
              will sharpen the starting point once it is fully published. Two checks are still on my list:
              comparing the model against the actual life tables from the Farafenni and Basse research
              sites, and against an independent global reconstruction. Both need data I have to dig out by
              hand, so I have flagged them openly rather than quietly skipped them.
            </P>

            <H id="bottom">The bottom line</H>
            <P>
              Working in the open, on public data, with the methods the UN itself trusts, an independent
              projection puts The Gambia at about 4.7 million people by 2074. That is meaningfully below the
              figure in circulation today, once the new census is taken into account, and the country is
              heading into a window of falling dependency that is also the run-up to an ageing society. The figure
              in circulation today was set before the 2024 census. Any plan that still starts from the
              older numbers now starts from a base roughly 13% above the census count.
            </P>

            <nav className="mt-16 flex flex-col gap-4 border-t border-rule pt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8">
              <a href={REPO} target="_blank" rel="noreferrer noopener" className="link">
                Code and data
              </a>
              <a href={`${REPO}/blob/main/reports/research-report.md`} target="_blank" rel="noreferrer noopener" className="link">
                Full technical report
              </a>
              <Link href="/case-studies/gambia-population-projection/" className="link">
                How I built it
              </Link>
            </nav>
          </article>
        </div>
      </div>
    </main>
    <Footer />
    </>
  );
}
