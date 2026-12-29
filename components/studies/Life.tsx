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
        <div className="beside">
        <p>
          My first version assumed that premiums would arrive for the whole term, whether or not the person was still alive or
          still paying. Everything ran and the charts looked right. I only found it by asking what the two sides of the sum
          had to equal. Now claims and premiums are weighted by the same chance of still being on the books, and a test fails
          if that ever changes.
        </p>
        <p>
          That changed how I write tests. I used to check that the answer was still yesterday&rsquo;s answer, which would have
          protected the wrong premium for ever. Now they check what must be true whatever I assume. The life table has to
          balance. Death and lapse together can never remove more people than there are. Someone who has just passed a medical
          can never look worse than everyone else.
        </p>
        </div>
      </section>

      <section>
        <h2>Leaving is not dying</h2>
        <div className="beside">
        <p>
          Most people in a book like this never claim and never finish. Of my 10,000, 688 die and 5,836 stop paying. I had not
          worked with two ways out at once, and it took me a few attempts. If you take the yearly chance of each and add
          them, you count some people twice, because someone who has left in March cannot die on your books in June.
        </p>
        <p>
          The survival model needs the same care in the other direction. Someone who stopped paying walked away alive. Counting them as a
          death would make the whole book look sicker than it is, and dropping them would throw away the years in which they
          did survive. So they stay in until the day they leave.
        </p>
        </div>
      </section>

      <section>
        <h2>A bad year</h2>
        <p>Each run is five years of deaths and lapses for the whole book. Choose more deaths and watch where the average goes.</p>
        <div className="cs-wide"><Shock /></div>
        <p>
          The capital line is set so that only one normal run in 200 goes past it. With 1.6 times the deaths, the average run already does: $9.59 million against $8.19 million. The table on the dashboard once disagreed with its own headline, because each had drawn
          its own random sample. They now share one run.
        </p>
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
        <div className="beside">
        <p>
          Gompertz noticed in 1825 that the risk of dying climbs with age at a steady rate. Makeham added a second part in 1860,
          for the risk that does not depend on age at all: infections, accidents. The usual tables come from the US and the
          UK, where that second part matters less than it does here. Neither says much about small children, so I added
          that separately.
        </p>
        <p>
          The values are my own choice. I had no real deaths to fit, and prices
          are in dollars at a flat 6%. With real records, I would start by replacing those choices. The BMI line would go next. I
          generated that risk as a threshold and then fitted it as a straight line, so the failed check in the table is the
          model telling me something I already knew was wrong.
        </p>
        </div>
      </section>
    </Frame>
  );
}
