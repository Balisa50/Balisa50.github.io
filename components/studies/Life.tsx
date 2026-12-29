import Link from "next/link";
import { Results } from "@/components/Source";
import { Shock } from "@/components/viz/Shock";
import { code, Frame, Out, site } from "./Frame";

export function Life() {
  const slug = "life-insurance-risk";
  return (
    <Frame slug={slug} name="life" onward={<>Real death rates, or the nearest thing The Gambia has to them, are in <Link href="/case-studies/gambia-population-projection/">The Gambia 2074</Link>.</>}>
      <p className="cs-lead">
        While I was studying actuarial science I wanted to see how the pieces fit: a mortality table, a premium, a survival
        model, and the money an insurer has to keep aside. So I invented 10,000 policyholders and built all of it. None of
        this should price a real policy.
      </p>
      <p className="cs-go"><Out href={site(slug)} solid>Open the dashboard</Out><Out href={code(slug)}>See the code</Out></p>

      <section>
        <h2>The premium looked finished, and it was too low</h2>
        <p>
          My first version assumed that premiums would arrive for the whole term, whether or not the person was still alive or
          still paying. Everything ran and the charts looked right. I only found it by asking what the two sides of the sum
          had to equal. Now claims and premiums are weighted by the same chance of still being on the books, and a test fails
          if that ever changes.
        </p>
      </section>

      <section>
        <h2>A bad year</h2>
        <p>Each run is five years of deaths and lapses for the whole book. Choose more deaths and watch where the average goes.</p>
        <div className="cs-wide"><Shock /></div>
        <p>
          Here every death is independent of the others. In a real epidemic they would not be, so the worst years would be worse
          than this.
        </p>
      </section>

      <section>
        <h2>Three things I had to assume</h2>
        <Results
          title="What each one does to the answer"
          head={["Assumption", "Why", "Effect"]}
          rows={[
            ["Some people stop paying", "Someone who has left cannot claim, so death and lapse compete every year", "34.8% of policies reach the end of their term, and the book is 15.7% cheaper"],
            ["New customers are healthier", "They have just passed a medical check", "They start at 45% of normal mortality and rise to it over five years"],
            ["Risk rises in a straight line with BMI", "The simplest form for the survival model", "It fails the check, at p = 0.034. The model still ranks unseen policies well, at 0.765"]
          ]}
          note="If customers stay longer than I assumed, the cheaper price is too cheap. The dashboard shows both."
        />
      </section>

      <section>
        <h2>Whose deaths are these?</h2>
        <p>
          The usual tables come from the US and the UK, where a constant risk from infections and accidents matters less than
          it does here. My curve has room for it, but its values are my own choice. I had no real deaths to fit, and prices
          are in dollars at a flat 6%. With real records, I would start by replacing those choices.
        </p>
      </section>
    </Frame>
  );
}
