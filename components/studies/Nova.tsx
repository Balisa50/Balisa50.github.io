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
        <h2>The generator took three weeks. Knowing whether to believe it took longer.</h2>
        <div className="scores">
          <article>
            <b>4%</b>
            <h3>of columns passed my first test</h3>
            <p>It looked like failure. With 10,000 rows, a Kolmogorov-Smirnov p-value goes to almost nothing for differences too small to matter. I changed to the size of the difference, and similarity came out at 0.94.</p>
          </article>
          <article>
            <b>0.99</b>
            <h3>on what I thought was a privacy test</h3>
            <p>A classifier could tell the made-up rows from the real ones, and I nearly reported that as a privacy failure. But a model that had memorised every person would pass that test. So I measure how close each new row sits to a real one instead: 1.1% are near-copies.</p>
          </article>
          <article>
            <b>41%</b>
            <h3>of made-up borrowers defaulted</h3>
            <p>In the reference data it is 25%. I had balanced the rare cases during training, and the model learned that balance as if it were true. Training on the true frequencies brought it back.</p>
          </article>
          <article>
            <b>0.81</b>
            <h3>when a model trained on it met the reference data</h3>
            <p>I assumed it needed more training. It did not. I was drawing the samples wrongly. The same saved model reached 0.92 once I drew defaults at their real rate.</p>
          </article>
        </div>
        <p>
          One number I cannot fix with a better metric. A classifier still spots the made-up rows 89% of the time, and the
          app shows that beside the four checks that pass.
        </p>
      </section>

      <section>
        <h2>Written from the paper</h2>
        <p>
          There is a good library for this, called SDV. I wanted to understand every piece, so I wrote the model from the
          CTGAN paper (Xu and others, 2019) in PyTorch, and then ran the two against each other on public datasets. Mine
          follows the shape of the data more closely. Theirs keeps more distance from real people, and did better in the one test of training a model on the result.
        </p>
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
        <p>
          I began thinking synthetic data meant copying. The more useful case is data that should exist and does not. For
          that, a neural network is the wrong tool. You describe the columns and the rules between them, and NOVA draws
          records that obey them. Seven financial domains come ready, and a strict parser reads the rules, so a rule typed
          by a stranger cannot run code.
        </p>
        <p>
          My own reference data was made this way: 10,000 microfinance borrowers and 29 columns, with income driving loan
          size and risk driving default. No bank gives a student its loan book. That also means nothing here has been tested
          on a real one.
        </p>
      </section>

      <section>
        <h2>Fitting it in 512 MB</h2>
        <p>
          The first Docker image was heading for 2.5 GB, because PyTorch brings graphics-card files a free server never uses.
          Without them it is 367 MB. Then it crashed on starting, over a saved model written by a newer NumPy. The server
          goes to sleep when nobody visits, so the first request can be slow.
        </p>
        <p>
          Distance from real records is evidence of privacy. It is no guarantee. Training with differential privacy would
          give one, and I would like to add it, then move on to transactions over time, where fraud actually shows.
        </p>
      </section>
    </Frame>
  );
}
