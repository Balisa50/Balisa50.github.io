import Link from "next/link";
import { ElectionFold } from "@/components/ElectionFold";
import { Code } from "@/components/Source";
import { code, Frame, Out } from "./Frame";

export function Votes() {
  const slug = "election-night";
  return (
    <Frame slug={slug} name="votes" onward={<>For the other count this site leans on, the 2024 census, see <Link href="/case-studies/gambia-population-projection/">The Gambia 2074</Link>.</>}>
      <p className="cs-lead">
        On election night here, results come as announcements, posts and photographs of tally sheets. A wrong figure travels
        as fast as a right one. This page holds the count of 5 December 2026. It checks every result before showing it, and works out what changed since 2021.
      </p>
      <div id="election" className="cs-wide scroll-mt-20"><ElectionFold /></div>
      <p className="cs-go"><Out href={code(slug)}>See the code</Out></p>

      <div className="nights">
        <section>
          <p className="when">Before any code</p>
          <div>
            <h2>What counts as one result?</h2>
            <p>
              I started with how a vote travels. It is counted at the polling station and the figures are posted there.
              Then they are added up for the constituency and passed to the regional officer. A reporter could be reading out
              one station, half a constituency or all of it. I decided the page would only ever hold one kind of figure: a
              whole constituency, declared.
            </p>
            <p>
              That gave me something to check against. The commission publishes its 2026 register: 53 constituencies, 730
              centres, 1,146,474 voters. I had no budget and no server, so whatever I built had to be a file that a free website could serve.
            </p>
          </div>
        </section>

        <section>
          <p className="when">2021</p>
          <div>
            <h2>A record that did not add up</h2>
            <p>
              I wanted to compare 2026 with the election before it. There were two public transcriptions of the 2021 results
              by constituency. They disagree in 24 places, and neither adds up to the official national totals.
            </p>
            <p>
              I did not want to pick a favourite. So for each candidate the program tries every way of swapping the figures
              where the two disagree, and keeps the smallest set that reaches the official total to the vote. Six corrections
              settle all 53 constituencies. Five candidates have only one solution. Barrow has two, and I took the smaller.
              The difference is 50 votes in two constituencies, and no winner changes.
            </p>
            <Code name="election" mark={[]} note="It tries every set of switches where the sources differ, and keeps the smallest one that matches the official total." />
          </div>
        </section>

        <section>
          <p className="when">Before the vote</p>
          <div>
            <h2>A full night with invented results</h2>
            <p>
              My first design saved each result with git, from my laptop. It worked, for exactly one person. The moment my phone wrote
              something too, the two would have collided. I moved every writer to GitHub&rsquo;s own interface, which asks
              you to name the version you read and refuses you if it has changed. I had only read about this way of
              sharing a file. I learned it by writing the retry and then trying to break it.
            </p>
            <p>
              I rehearsed the whole count, and it was worth it. A result that arrived twice in the same moment slipped past
              the duplicate check. The lead was compared with every registered voter not yet counted, even after everyone had
              declared. And each new result cancelled the update before it, so with results minutes apart the page might have
              stood still for a long time.
            </p>
            <p>
              I had also planned to read results from the electoral commission. It has no results page, its Facebook page is
              closed to programs, and its digital results system was suspended for 2026. That left five news sites.
            </p>
          </div>
        </section>

        <section>
          <p className="when">5 to 8 December 2026</p>
          <div>
            <h2>Late is better than wrong</h2>
            <p>
              On the night I entered one constituency, from my phone, and had to correct it ten minutes later. The other 52 went in on 8 December, once The Standard and The Alkamba Times both had them. </p> <p> One news site alone is not enough. A result appears by itself only when two of them report the same figures. If
              they disagree, it waits for me, and a correction is never automatic. No constituency can have more votes than
              the voters on its register.
            </p>
            <p>
              The same check runs three times: when I type a result, when my phone sends it, and again in your browser before
              it is drawn. If someone edits the file by hand, the page will still refuse a figure that cannot be true. A
              correction has to say that it is one.
            </p>
            <p>
              Results can come from the watcher, from my phone or from the command line, all writing to one file. If someone
              has written since you last read it, your write is refused and checked again on the fresh copy. I tried three at
              the same instant and all three landed.
            </p>
          </div>
        </section>

        <section>
          <p className="when">After the count</p>
          <div>
            <h2>It is not my place to call an election</h2>
            <p>
              Until the commission declares, the page says a candidate leads. It never says won. What it adds is arithmetic
              you can redo from the table: the swing since 2021, whether it was the same everywhere, and which constituencies
              changed hands.
            </p>
            <p>
              Political measures were new to me. I could have built a model of the vote, and nobody could have checked it
              that night. I chose three old measures instead. One is the uniform swing from British election studies. The others are the
              effective number of parties (Laakso and Taagepera, 1979) and Pedersen&rsquo;s index of how much votes moved (also
              1979). Only constituencies declared in both elections are compared, so an early lead in one region
              does not look like a national swing. Turnout is compared for the country only, because I never found the 2021
              register by constituency.
            </p>
            <p>
              The 2026 constituency figures come from press reports, so they are labelled unofficial. The results of each
              polling station are posted there on paper and never collected in public. Those are the figures I would most like
              to have. With them I could look inside a constituency for a turnout that does not fit.
            </p>
          </div>
        </section>
      </div>
    </Frame>
  );
}
