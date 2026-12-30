/**
 * The article behind The Gambia 2074, laid out like the case studies: a
 * heading on the left that stays while its text is read on the right, and the
 * graphs at full width between the chapters.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { DependentBars, LifeBars, PopulationBars, WidthBars } from "@/components/Graphs";
import { Nav } from "@/components/Nav";
import { OnThisPage } from "@/components/OnThisPage";

export const metadata: Metadata = {
  alternates: { canonical: "/research/gambia-2074/" },
  title: "The Gambia in 2074: an independent population projection",
  description:
    "An independent projection from the 2024 census puts The Gambia at 4.66 million people by 2074, about 13% below the United Nations figure.",
};

const REPO = "https://github.com/Balisa50/gambia-population-projection";

const STOPS: [string, string][] = [["why", "Why"], ["surprise", "The gap"], ["models", "The models"], ["result", "The result"], ["dividend", "What it means"], ["limits", "What is uncertain"]];

function Part({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="essay-part">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function GambiaResearchArticle() {
  return (
    <>
      <Nav />
      <main id="main" data-room="ink">
        <header className="cover">
          <h1 className="display">The Gambia in 2074</h1>
          <div className="cover-words">
            <div>
              <p className="methods">June 2026, a 6-minute read</p>
              <p className="cover-line">Abdoulie Balisa</p>
              <div className="cover-links">
                <a href={REPO} target="_blank" rel="noreferrer noopener" className="pill solid">Code and data</a>
                <Link href="/case-studies/gambia-population-projection/" className="pill">How I built it</Link>
              </div>
            </div>
            <p className="cover-problem">An independent projection for The Gambia, built on the 2024 census. It lands about 13% below the official figure by 2074. The code and inputs are open, so the numbers can be checked.</p>
          </div>
          <dl className="essay-facts">
            {[["4.66m", "people by 2074 on the central path; the 95% range is 3.10 to 7.38 million"], ["13%", "below the UN's current figure"], ["1%", "from the UN projection when given the same inputs"]].map(([v, l]) => (
              <div key={v}><dt>{l}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </header>
        <OnThisPage stops={STOPS} />
        <article className="essay">
        <Part id="why" title="One number, many classrooms">
          <p>Schools, clinics, pensions and jobs are all planned from one number: how many people there will be, and of what ages. If it is too low, a country builds too few classrooms for a generation. If it is too high, it plans a pension system for people who never arrive.</p>
          <p>For The Gambia that number comes from the United Nations, and the UN finished its current projection before the results of the 2024 census came out. I took the new census and worked out the future population again, in the open, so anyone can check it. This is a second opinion.</p>
        </Part>
        <Part id="data" title="The numbers we actually have">
          <p>The Gambia does not have a full record of deaths. Many are never registered, so there is no national series of who dies at what age, year after year. That series is what a mortality forecast needs, and its absence is why The Gambia is not in the Human Mortality Database, the dataset researchers normally use.</p>
          <p>Other sources fill part of the gap. The UN publishes reconstructed estimates. Two research sites, at Farafenni and Basse, have followed births and deaths in their districts since 1981 and 2007. National surveys measure child deaths fairly well and adult deaths roughly. A census counts everyone about once a decade.</p>
          <p>With data this thin, a single confident figure would mislead. I state how uncertain each part is and carry that uncertainty through to the final answer.</p>
        </Part>
        <Part id="surprise" title="A 13% gap">
          <p>The first finding came before any forecasting. The UN puts The Gambia at about 2.73 million people in 2023. The 2024 census counted about 2.42 million. The difference is around 300,000 people, or 13%, and the UN has also been above the count in every past census.</p>
          <p>This does not mean the UN was careless. Its 2024 estimates were fixed before the census results came out, and it adjusts counts upwards for people it expects a census to miss. But a 50-year projection that starts above the census count carries that difference into every later year. Starting from the census is the most important decision in this project.</p>
        </Part>
        <Part id="mortality" title="How mortality has fallen">
          <p>People in The Gambia live much longer than they used to. A baby born in 1950 could expect to live about 31 years. By 2023 that was 66. Infant mortality fell by more than four-fifths over the same years.</p>
        </Part>
        <div className="essay-fig"><LifeBars /></div>
        <Part id="models" title="Three mortality models">
          <p>The UN forecasts life expectancy with a Bayesian model that learns from many countries at once. I used a simpler one, the Lee-Carter model. It finds the overall trend in how fast death rates are falling and continues it. I built it in three ways, to see how much the choice of method changes the answer.</p>
          <p>The first version fits the trend directly. The second is Bayesian: it uses Markov-chain Monte Carlo to keep track of its uncertainty, so the forecast comes with a range instead of a single line. The third forecasts The Gambia together with seven West African neighbours, so the country cannot drift to a life expectancy its region has never seen. All three reach about 75 years by 2074. The population figures below use the first version; the other two are comparisons.</p>
          <p>My ranges around 75 years are narrow, and the UN&apos;s is four to eight times wider. A small part of that is doubt about how fast mortality can keep improving over half a century, which a model that only continues a trend leaves out. Most of the gap is already there in the first year. I compared the two methods in thirty countries, and the UN&apos;s range was the wider one in every case. I do not know yet which is right for The Gambia, but my models may well be too confident.</p>
        </Part>
        <div className="essay-fig"><WidthBars /></div>
        <Part id="engine" title="Checking the method">
          <p>Before using my own inputs, I gave the projection engine the UN&apos;s inputs and asked it to rebuild the UN&apos;s published projection. It stayed within 1% all the way to 2074. So the part that ages people forward, adds births and subtracts deaths does what it should.</p>
          <p>I also tested the mortality model on years it had not seen. Trained on data up to 2010 and asked to predict 2011 to 2023, it was off by about two-thirds of a year on average, and the UN&apos;s estimate was inside its range every year. That is encouraging, but 13 years is a much shorter test than the 50 years it is used for here.</p>
        </Part>
        <Part id="result" title="What the projection says">
          <p>I then ran the projection from the census a thousand times, each run with a different future for mortality and fertility. The spread of those runs gives the range. On the central path the population reaches about 3.74 million by 2050 and 4.66 million by 2074. The 95% range for 2074 is 3.10 to 7.38 million.</p>
          <p>Nearly all of that width comes from births. If families stay larger or smaller than expected for decades, the difference compounds with every generation. An earlier version of this page gave a much narrower range, because my code drew a new birth rate every year and the high and low years cancelled out. I corrected it in December 2026 and checked the new method against the range the UN publishes.</p>
          <p>The central figure for 2074 is about 0.7 million below the UN&apos;s, and the UN&apos;s is well inside my range. Given the UN&apos;s inputs, my engine gives nearly the UN&apos;s answer. Almost all of the difference between the two comes from starting at the census count.</p>
        </Part>
        <div className="essay-fig"><PopulationBars /></div>
        <Part id="dividend" title="More workers, then more elders">
          <p>The ages matter more than the total. Today there are about 77 dependents, mostly children, for every 100 Gambians of working age. By the 2070s there are about 50. Economists call this the demographic dividend: with more workers for each person they support, a country can grow faster, as South Korea and much of East Asia did. It only pays off if those workers find schooling and jobs.</p>
          <p>The older population grows at the same time. The number of Gambians over 65 rises more than sevenfold, from about 73,000 to roughly 550,000, and their share from 3% to about 12%. For every 100 people of working age, the number over 65 goes from 5 to 18. The Gambia will stay young for decades, but it will need pensions and care for the elderly that it has barely begun to build. </p>
        </Part>
        <div className="essay-fig"><DependentBars /></div>
        <Part id="limits" title="What I&apos;m not sure about">
          <p>Future births are the biggest unknown, and the range includes them. Migration is outside it: it changes a lot from year to year in The Gambia, and I treated it as one central scenario. The true range is probably wider still. The detailed census tables will also sharpen the starting point once they are fully published.</p>
          <p>Two checks are still to do: comparing the model with the actual life tables from the Farafenni and Basse research sites, and with an independent global reconstruction. Both need data I have to collect by hand.</p>
        </Part>
          <section id="bottom" className="essay-end">
            <h2>About 4.7 million</h2>
            <p>A plan that still starts from the UN&apos;s figure starts about 13% above the census count. The report has the full method, and the code is open.</p>
            <p className="cover-links"><a href={`${REPO}/blob/main/reports/research-report.md`} target="_blank" rel="noreferrer noopener" className="pill solid">Full technical report</a></p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
