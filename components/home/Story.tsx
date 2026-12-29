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
          <p className="open-text"><Rich>Many of the models used to make decisions in West Africa were built on data from somewhere else: mortality tables, credit scores, screening tools. I am a final-year statistics student from The Gambia, and my work asks a simple question about them: =do they still hold here?=</Rich></p>
          <div className="open-go">
            <a href="#research" className="pill solid">See the research</a>
            <a href="#work" className="pill">See the work</a>
          </div>
          </div>
        </div>
      </section>

      <section id="research" className="part">
        <h2>Research</h2>
        <p className="part-lead">I test that question on data the model has never seen, such as a whole country held out, and I report the result even when it goes against me. Where a method does hold up, I turn it into a working tool. So far that has produced two research papers, written up as working drafts, and the projects below, most of which you can try online.</p>
        <div className="asks">
          <article data-in className="piece-words">
            <h3>Can a model hear illness in a cough?</h3>
            <p className="piece-text"><Rich>I trained a network to spot COVID-19 from a cough and tested it on nine countries it had never heard. I made it forget where each cough was recorded. It did, and =the illness still could not be found=.</Rich></p>
            <p className="piece-links"><Link href="/papers/#site-invariant-cough-screening" className="pill">Read the cough study</Link></p>
          </article>
          <article data-in className="piece-words">
            <h3>Why do some forecasts look too sure?</h3>
            <p className="piece-text"><Rich>Many countries do not register every death, so their history is rebuilt by models. The rebuilding =smooths out the bad years=, and a forecast trained on it looks *more certain than it should*.</Rich></p>
            <p className="piece-links"><Link href="/papers/#reconstructed-mortality-uncertainty" className="pill">Read the forecast study</Link></p>
          </article>
        </div>
      </section>

      <section id="work" className="part">
        <h2>Projects</h2>
        <Wall home slugs={["balisa", "gambia-legal-aid", "gambia-population-projection", "nova"]} />
        <p className="rest">
          Also here: <Link href="/case-studies/election-night/">the live count of the 2026 election</Link>, <Link href="/case-studies/ayat/">a map of the Qur&rsquo;an by meaning</Link>, <Link href="/case-studies/life-insurance-risk/">a life insurance model</Link> and <Link href="/work/">the rest of my work</Link>.
        </p>
      </section>
    </div>
  );
}
