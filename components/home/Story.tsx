/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Wall } from "@/components/Wall";
import { Portrait } from "./Portrait";
import { Rich } from "./Rich";

/** Me, the question, then the work. The full display of each piece is on its own page. */
export function Story() {
  return (
    <div className="story">
      <section aria-label="Introduction" className="open">
        <Portrait />
        <img src="/img/abdoulie.webp" alt="Abdoulie Balisa" width={1100} height={1386} className="open-me" />
        <div className="open-words">
          <h1><span>Abdoulie</span> <span>Balisa</span></h1>
          <div className="open-foot">
          <p className="open-role">Statistical modelling, machine learning, and the software around them.</p>
          <p className="open-text"><Rich>Many of the models used to make decisions in West Africa were built on data from somewhere else: mortality tables, credit scores, screening tools. I am a final-year statistics student from The Gambia, and my research asks =whether a model still works in a country it was not built for=.</Rich></p>
          <div className="open-go">
            <a href="#research" className="pill solid">See the research</a>
            <a href="#work" className="pill">See the work</a>
          </div>
          </div>
        </div>
      </section>

      <section id="research" className="part">
        <h2>Research</h2>
        <p className="part-lead">I test models on countries or years they were not trained on. One paper is a working draft, and one study is being revised. Most of the projects below can be tried online.</p>
        <div className="asks">
          <article data-in className="piece-words">
            <h3>Can a model hear illness in a cough?</h3>
            <p className="piece-text"><Rich>Programs that listen to coughs often do badly in a new clinic. I am testing why, on recordings from nine countries. I found a mistake in my first version, so =the study is being revised=.</Rich></p>
            <p className="piece-links"><Link href="/papers/#site-invariant-cough-screening" className="pill">About the cough study</Link></p>
          </article>
          <article data-in className="piece-words">
            <h3>Why is my forecast so sure of itself?</h3>
            <p className="piece-text"><Rich>My range for life expectancy in The Gambia is *four to eight times narrower* than the UN’s. I blamed the rebuilt death records. Then I tested that in thirty countries, and =it explained little of it=.</Rich></p>
            <p className="piece-links"><Link href="/papers/#reconstructed-mortality-uncertainty" className="pill">Read the forecast study</Link></p>
          </article>
        </div>
      </section>

      <section id="work" className="part">
        <h2>Projects</h2>
        <Wall home slugs={["balisa", "gambia-legal-aid", "gambia-population-projection", "election-night", "nova"]} />
        <p className="rest">
          Also here: <Link href="/case-studies/ayat/">a map of the Qur&rsquo;an by meaning</Link>, <Link href="/case-studies/life-insurance-risk/">a life insurance model</Link> and <Link href="/work/">the rest of my work</Link>.
        </p>
      </section>
    </div>
  );
}
