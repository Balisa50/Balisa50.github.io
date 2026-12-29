import Link from "next/link";
import { Code, Results } from "@/components/Source";
import { code, Frame, Out, site } from "./Frame";

/** backend/benchmarks/results.json in the NOVA repository. */
const BENCH = [
  ["adult", "Quality", "0.821", "0.790"],
  ["news", "Quality", "0.785", "0.763"],
  ["insurance", "Quality", "0.877", "0.822"],
  ["adult", "Privacy distance", "1.61", "1.88"],
  ["news", "Privacy distance", "1.22", "1.74"],
  ["insurance", "Privacy distance", "1.49", "1.66"],
  ["adult", "Use for training", "0.592", "0.705"]
];

export function Nova() {
  const slug = "nova";
  return (
    <Frame slug={slug} name="nova" onward={<>The policyholders in <Link href="/case-studies/life-insurance-risk/">the life insurance model</Link> are invented too, for the same reason.</>}>
      <div className="nova-top">
        <p className="cs-lead">
          Banks in West Africa hold records that could support research, and they cannot share them. For many rural borrowers
          there are no records at all. NOVA writes made-up ones, either by learning from a real table or from a set of rules.
        </p>
        <p className="cs-go"><Out href={site(slug)} solid>Make some data</Out><Out href={code(slug)}>See the code</Out></p>
      </div>

      <section>
        <h2>First I needed borrowers worth copying</h2>
        <div className="flow">
        <p>
          No bank gives a student its loan book. The public ones, like German Credit, describe people who borrow for other
          reasons, in another economy, so a model trained on them would learn the wrong country. I had to make my own
          reference data before I could test anything against it.
        </p>
        <p>
          The architecture papers were no help there. I read about microfinance instead: loans of 50 to 2,000 dollars, yearly
          rates of 8 to 30%, defaults of 20 to 30% and fewer where people borrow as a group, farming in the villages and
          trading in the towns.
        </p>
        <p>
          The quick way is to draw each column on its own and force the correlations in afterwards. The totals look right and
          the people make no sense. So I built it from causes. Age and schooling move income, income moves the size of the loan, and
          what makes someone risky moves default. That gave 10,000 borrowers with 29 columns. Each run checks ten
          relationships and seven rules, such as nobody defaulting on more loans than they took, and stops if one breaks.
        </p>
        </div>
      </section>

      <section>
        <h2>Is the made-up data any good?</h2>
        <div className="scores">
          <article>
            <b>9 of 28</b>
            <h3>columns passed my first test</h3>
            <p>It looked like failure. With this many rows, a Kolmogorov-Smirnov p-value goes to almost nothing for differences too small to matter. I changed to the size of the difference, and similarity is 0.94.</p>
          </article>
          <article>
            <b>89%</b>
            <h3>of the time, a classifier can tell a made-up row from a reference one</h3>
            <p>I was reporting this as the privacy score. But a model that had memorised every person would pass that test. It measures how real the rows look, so it now has its own line.</p>
          </article>
          <article>
            <b>1.1%</b>
            <h3>of made-up rows are near-copies</h3>
            <p>This is the privacy check. It measures how close each new row sits to a reference one, against how close fresh reference rows sit to each other.</p>
          </article>
          <article>
            <b>92%</b>
            <h3>of the accuracy, training only on made-up rows</h3>
            <p>A model trained on NOVA’s rows gets 85% right on reference data it has not seen. Trained on the reference data itself, it gets 92% right.</p>
          </article>
        </div>
        <div className="flow">
        <p>
          The four checks often disagree. Data can match every column
          and lose the links between them.  It can train a good model and still sit too close to a real person.
        </p>
        <p>
          One mistake was outside all four. The yearly and the daily interest rate came out unrelated, when one is
          the other divided by 36,500. A network has no reason to respect a formula nobody told it about, so known
          formulas are now put back after it has finished.
        </p>
        <p>
          And the 89% is still a weakness. The app shows it beside the four checks that pass.
        </p>
        </div>
      </section>

      <section>
        <h2>Written from the paper</h2>
        <div className="flow">
        <p>
          There is a good library for this, called SDV. I wanted to understand every piece, so I wrote the model from the
          CTGAN paper (Xu and others, 2019) in PyTorch. Two ideas make it work on tables. Incomes bunch around several
          values, so each number is stored as which bunch it belongs to and how far it sits from the middle. And rare cases
          are shown to the network more often, or it learns to ignore them. I took that second idea too far at first, and far too many made-up borrowers defaulted. Training on the true frequencies fixed it.
        </p>
        <p>
          Two networks trained against each other are easy to upset, so I added the gradient penalty from Gulrajani and
          others (2017), and let the critic judge records in small packs, so that repeating one good answer no longer
          fools it. I had no graphics card, so all of it had to be small enough to train on a laptop.
        </p>
        <p>
          Then I ran mine and the library against each other on public datasets. Mine
          follows the shape of the data more closely. Theirs keeps more distance from real people, and did better in the one test of training a model on the result.
        </p>
        </div>
        <div className="pair">
          <Results
            title="Mine and SDV's"
            head={["Dataset", "Measure", "Mine", "SDV"]}
            rows={BENCH}
            best={(r, i) => i > 1 && Number(r[i]) >= Number(r[5 - i])}
            note="Higher is better, and the better score is in gold. Quality is scored by SDV's own tool. One seed, 3,000 rows, 100 epochs."
          />
          <Code name="nova" mark={[]} note="The penalty that keeps the critic stable, computed over groups of records instead of one at a time." />
        </div>
      </section>

      <section>
        <h2>When there is nothing to copy</h2>
        <div className="flow">
        <p>
          I began thinking synthetic data meant copying. The more useful case is data that should exist and does not. For
          that, a neural network is the wrong tool. You describe the columns and the rules between them, and NOVA draws
          records that obey them. Seven financial domains come ready, and a strict parser reads the rules, so a rule typed
          by a stranger cannot run code.
        </p>
        <p>
          The plan had been to train seven more networks, one for each domain. That was about a day of computing and seven
          model files, for data that still had to be copied from somewhere. I dropped it. As sets of rules the seven are easy to read
          and change, and someone can write an eighth, for student records say, without asking me.
        </p>
        <p>None of this has been tested on a real loan book.</p>
        </div>
      </section>

      <section>
        <h2>Fitting it in 512 MB</h2>
        <div className="flow">
        <p>
          The first Docker image was heading for 2.5 GB, because PyTorch brings graphics-card files a free server never uses.
          Without them it is 367 MB. Then it crashed on starting, over a saved model written by a newer NumPy. The server
          goes to sleep when nobody visits, so the first request can be slow.
        </p>
        <p>
          Distance from real records is evidence of privacy. It is no guarantee. Training with differential privacy would
          give one, and I would like to add it. After that I want transactions over time, where fraud actually shows. I read
          the TimeGAN paper for this and left it out, since everything here is a table with no order to it.
        </p>
        </div>
      </section>
    </Frame>
  );
}
