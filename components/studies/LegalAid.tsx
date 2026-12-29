import Link from "next/link";
import { Results } from "@/components/Source";
import { QuoteCheck } from "@/components/viz/QuoteCheck";
import { SystemMap } from "@/components/viz/SystemMap";
import { SYSTEMS } from "@/lib/systems";
import { Frame, Out, site } from "./Frame";

export function LegalAid() {
  const slug = "gambia-legal-aid";
  return (
    <Frame slug={slug} name="legal" onward={<>Checking a figure before anyone sees it is also the whole of <Link href="/case-studies/election-night/">The Gambia Votes</Link>.</>}>
      <p className="cs-lead">
        A landlord says leave by Friday, or a boss sacks you without a reason. If you have no lawyer to call, you ask Google, and it may answer with another country&rsquo;s law. The Gambian law often has a clear answer, but it sits in long PDFs in legal English. Here you say what happened in your own words, on a phone, and see what the law says.
      </p>
      <p className="cs-go"><Out href={site(slug)} solid>Ask it something</Out></p>
      <p className="cs-aside">
        In <a href="https://www.afrobarometer.org/publication/ad951-access-to-justice-in-gambia-courts-seen-as-untrustworthy-unfair-and-ineffective/" target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">a survey by Afrobarometer</a>, 34% of Gambians thought they could get legal advice, and 31% thought they could afford
        to go to court.
      </p>

      <section>
        <h2 className="asked">&ldquo;I was born abroad to a Gambian father. Am I a citizen?&rdquo;</h2>
        <p>
          The app said yes and quoted the Constitution. Every word of the quote was real, so my checker let it through. It
          was still the wrong answer. Switch between the two versions to see where the first one stopped reading.
        </p>
        <div className="cs-wide"><QuoteCheck /></div>
        <p>
          I had been guarding against invented law, and this was real law cut one line short. The checker now reads on to the
          end of the sentence and looks for words like unless and otherwise than. It catches this kind of mistake. It
          cannot tell me that the model understood what it quoted.
        </p>
      </section>

      <section>
        <h2 className="asked">&ldquo;I was sacked.&rdquo;</h2>
        <p>
          The Act never says sacked. It says termination. Matching words put the right section in the top three for only
          half of my test questions, so I added a search that compares meaning, and wrote everyday phrasings for the
          sections people need most. On those 30 questions it went up to 97%.
        </p>
        <p>
          The answer also changes if you are on probation. So the app asks for the missing fact first: one short question at
          a time, two at most, and you can skip them. It never does that when someone sounds in danger. They get the
          helpline straight away.
        </p>
      </section>

      <section>
        <h2 className="asked">&ldquo;A 15-year-old is pregnant. Can she stay in school?&rdquo;</h2>
        <p>
          It explained her right to stay in school and said nothing about the man, who may have committed a crime. The
          question had not used the word, so the search had not looked. Now, when a child may have been harmed, that law is
          always included and the child helpline comes first.
        </p>
        <p>
          The same question led me to a gap in the law as published. The Children&rsquo;s Act I found online does not have the 2016 change
          that made child marriage a crime. I could not correct the text of an Act myself, so those sections carry a
          warning instead of the old rule.
        </p>
      </section>

      <section>
        <h2 className="asked">&ldquo;Can&rsquo;t I just search the web?&rdquo;</h2>
        <p>Sometimes. I put four questions to an AI web search on 26 December 2026, to see. It was just as good on the police question, and it covers far more subjects than I do.</p>
        <div className="cs-wide">
          <Results
            title="Four questions, asked both ways"
            head={["Question", "Web search", "This app"]}
            rows={[
              ["Six months' rent in advance", "Found the D7,000 rule in news reports, mixed with Ghana's law", "One month at most for homes at D7,000 a month or less, quoting the Act"],
              ["Sacked with no reason", "Six months to complain, but it could not confirm that in the Act", "Six months, quoting the Act"],
              ["How long police can hold you", "72 hours, correct", "72 hours, quoting the Constitution"],
              ["Broken phone, no refund", "Could not find the rule", "Quoted the rule and named the office to complain to"]
            ]}
          />
        </div>
      </section>

      <section>
        <h2>A model writes, a program checks</h2>
        <p>
          An AI can invent a law and sound sure about it. So each point it makes has to come with a section and the exact
          words that prove it, and a program looks for those words, and any numbers, in that section. If they are not there
          the point is dropped. My first version removed the bad reference and left the claim standing, which was worse than
          showing nothing. I also tested it with a fake AI that lies on purpose. None of its lies got through.
        </p>
        <div className="cs-wide"><SystemMap system={SYSTEMS[slug]} /></div>
        <p>
          The AI may choose an office from my list, but it cannot write an address or a phone number. A wrong number costs
          someone a day and the bus fare. Each entry shows where I got it, and I left out the ones I could not confirm.
        </p>
      </section>

      <section>
        <h2>Free models get busy</h2>
        <p>
          I had no budget, and the free plan allows 15 requests a minute. Someone who has just been told to leave their house
          should not meet an error page because of that. So the questions people ask most are answered in advance, recent answers are
          kept, and there is more than one model to try.
        </p>
        <p>
          The queue still broke. In one run, only 5 of 30 questions got an answer, because one overloaded model was holding up everyone behind it.
          Now a model that fails goes to the back of the queue, and 24 of the 25 left over went through. The 27 laws travel
          inside the app, since the first version needed an online database and failed completely whenever that was down. 2,543 sections are small enough to carry. If
          every model is busy you still get the closest sections and the right office.
        </p>
      </section>

      <section>
        <h2>No lawyer has read it yet</h2>
        <p>
          It finds the right section in the top three for 91% of 80 test questions, but I wrote those questions, so expect
          less on yours. I checked the 30 prepared answers against the Acts and had to correct eight. My first version was
          still quoting a 1933 criminal code that was replaced in 2025. Court decisions are missing, and so are the traffic,
          civil marriage and divorce Acts, which I could not find online.
        </p>
        <p>Next I want other people&rsquo;s questions and a lawyer&rsquo;s eye. Then Wolof and Mandinka.</p>
      </section>
    </Frame>
  );
}
