import Link from "next/link";
import { Reel } from "@/components/Reel";
import { Code } from "@/components/Source";
import { code, Frame, Out, site } from "./Frame";

export function Ayat() {
  const slug = "ayat";
  return (
    <Frame slug={slug} name="ayat" onward={<>Another feature that did not survive its test is in <Link href="/papers/#site-invariant-cough-screening">the cough study</Link>.</>}>
      <p className="cs-lead">
        I have read the Qur&rsquo;an my whole life, and for years on a phone, where it is a list of 6,236 numbered verses. But
        the book keeps referring back to itself, and a list hides that. AYAT is a map where verses that say similar things
        sit close together.
      </p>
      <div className="win-view"><Reel name="ayat" title="AYAT" /></div>
      <p className="cs-go"><Out href={site(slug)} solid>Open the map</Out><Out href={code(slug)}>See the code</Out></p>

      <div className="column">
        <h2>Every app is a list</h2>
        <p>
          Before writing anything I went through the apps people already use: Quran.com, Tarteel, Muslim Pro, Bayyinah. They
          do a great deal well, and every one of them opens on a list. I wanted to know what the book would look like if
          place meant meaning.
        </p>
        <p>
          That needs two things. A language model turns each verse into numbers, and a second method lays those numbers
          out in three dimensions. For the second I read about t-SNE and UMAP and chose UMAP, because it holds on to the
          shape of the whole and not only the nearest neighbours. For the first I tried two models on 200 verses. The larger
          one grouped them about 3% better. The smaller ran two and a half times faster on my laptop, and I knew I would be
          running it again and again, so I took the smaller.
        </p>

        <h2>The ring I had to give up</h2>
        <p>
          I had a feature in mind that I loved. You would ask about mercy, and the verses would open into a ring: mercy as
          forgiveness here, mercy as provision there, each arc with its own name. I built a demo on made-up vectors and it was
          beautiful. I wrote about it in public.
        </p>
        <p>
          Then I tried it on the real text. Once you take away the question itself, the verses differ along one direction and
          hardly any other. The first carried 22 to 33% of the variation and the second only 4 to 6%, no better than the
          third or fourth. Half of my ring was noise. I tried grouping the verses instead, and the groups lay almost
          completely on top of each other.
        </p>
        <p>
          One direction was real, though, and it reads well. For mercy it runs from the Most Merciful, as a name of God, to
          mercy being shown to people. For patience it runs from the advice to be patient to the hardship itself. So the map now
          opens along that single line. An afternoon&rsquo;s check at the beginning would have told me. The demo had fooled me
          because I had planted the groups in it myself.
        </p>

        <h2>Half an hour for one question</h2>
        <p>
          The idea of a map that rearranges itself around a question came from a 2025 paper by Aupetit and Espadoto. In
          their method a large model reads every item again for each question. At the speed they report, 6,236 verses would
          take about half an hour, and I had no money for that many calls.
        </p>
        <p>
          So I looked for the part that did not need a model. Turning the map towards a question is only geometry once the
          verses are numbers, and a browser does it in about 22 milliseconds. One model call is left, to name the two ends of
          the line, and its answer is saved. The movement came free as well. Every star was already on a spring
          pulling it home, so I left the springs alone and changed where home is.
        </p>

        <h2>Letting it say nothing</h2>
        <p>
          Every search gives you something, as if there were always an answer. I wanted this one to be able to say that the
          text does not speak to your question. For that, a score has to mean the same thing every time.
        </p>
        <p>
          My first search only matched words, and mercy matched every verse with merciful in it, which is a large part of the
          book. So I moved to matching meaning.
        </p>
        <p>
          The map already carried a short version of each verse, 64 numbers, so I expected to search with that for free. It
          could rank verses well enough. But over 34 test questions it could not tell a question the Qur&rsquo;an speaks to
          from one it does not. It did slightly worse than tossing a coin. The full 384 numbers separated them every time. So
          the full version ships, squeezed from 9.6 MB to 2.4.
        </p>
        <p>
          Even then I spoiled it once. I stretched the scores to fill the screen, and a question about server software lit up
          1,416 verses, against 510 for mercy. It would have looked perfectly fine to anyone watching. I had already made the
          same mistake once, in the line that says how strong a match is, and had not recognised it the second time.
        </p>
        <p>
          The floor comes from questions I wrote to fail. Twenty that have nothing to do with the Qur&rsquo;an scored between
          0.187 and 0.442 on their best verse. Fourteen that do scored from 0.412 to 0.735. The two overlap a little, so near
          the line it will sometimes be wrong.
        </p>
      </div>
      <Code name="ayat" mark={[]} note="The search. It stops at the first verse that is not close enough, so some questions come back empty." />

      <div className="column">
        <h2>On the phones people here have</h2>
        <p>
          My first version drew each verse as its own object and ran at four frames a second on a phone. I had never written a
          shader. Two weeks with The Book of Shaders later, all 6,236 are drawn in one go, at a steady sixty, and that was the
          goal: a Tecno or an Infinix, on 3G. The usual advice for drawing many things is instancing, but that carries a
          full rotation for each one, and a star that always faces you never turns. A plain cloud of points was enough.
        </p>
        <p>
          My first version also worked out the map when you opened it, and that took eight seconds. The text has not changed
          in fourteen centuries, so there was no reason to compute it twice. The heavy work is now done once on my laptop, and
          the search runs in your own browser. The written explanations follow the same thought. The first reader to
          ask about a verse waits for the model, and everyone after gets the saved answer. I also stopped fetching them until
          someone asks, since most people only skim, and that cut what I was spending by about 70%.
        </p>
        <p>
          I coloured the verses by where they were revealed, Mecca or Medina, because a reader already knows what that means.
          The computer&rsquo;s own groups would have meant nothing to them.
        </p>

        <h2>The one star that was missing</h2>
        <p>
          For a while the best answer to every question was not on the screen. The scores were stored with less precision
          than the limits I compared them to, so the top one could round to just above 1. The next step raised a negative
          number to a fraction, and the result was not a number at all. Only one verse in 6,236 was ever affected, and it was
          the one the reader had come for. Everything else drew perfectly, which is why I did not see it.
        </p>
      </div>

      <div className="column second">
        <h2>What closeness is not</h2>
        <p>
          A language model decides which verses are near each other. That makes this a way to explore, and nothing more
          than that. For months my notes said the verses were grouped by a clustering method, when 78% of them had come out
          as noise and I had never looked. The layout measured angles between verses while the clustering measured straight-line
          distance across 384 dimensions, where everything is far from everything. I had checked the picture and not the
          numbers.
        </p>
        <p>
          Clustering on the reduced space took the noise from 78% to 1.2%, which sounds like success. Then I
          measured the groups themselves. There are two, and they barely separate. This text runs on from one subject into the next,
          so I do not claim the map reveals themes.
        </p>
      </div>
    </Frame>
  );
}
