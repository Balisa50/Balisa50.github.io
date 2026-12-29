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
          mercy being shown to people. So the map now opens along that single line. An afternoon&rsquo;s check at the
          beginning would have told me.
        </p>

        <h2>Letting it say nothing</h2>
        <p>
          Every search gives you something, as if there were always an answer. I wanted this one to be able to say that the
          text does not speak to your question. For that, a score has to mean the same thing every time.
        </p>
        <p>
          The map already carried a short version of each verse, 64 numbers, so I expected to search with that for free. It
          could rank verses well enough. But over 34 test questions it could not tell a question the Qur&rsquo;an speaks to
          from one it does not. It did slightly worse than tossing a coin. The full 384 numbers separated them every time. So
          the full version ships, squeezed from 9.6 MB to 2.4.
        </p>
        <p>
          Even then I spoiled it once. I stretched the scores to fill the screen, and a question about server software lit up
          1,416 verses, against 510 for mercy. It would have looked perfectly fine to anyone watching.
        </p>
      </div>
      <Code name="ayat" mark={[]} note="The search. It stops at the first verse that is not close enough, so some questions come back empty." />

      <div className="column">
        <h2>On the phones people here have</h2>
        <p>
          My first version drew each verse as its own object and ran at four frames a second on a phone. I had never written a
          shader. Two weeks with The Book of Shaders later, all 6,236 are drawn in one go, at a steady sixty, and that was the
          goal: a Tecno or an Infinix, on 3G. The text never changes, so the heavy work was done once on my laptop, and the
          search runs in your own browser.
        </p>
        <p>
          I coloured the verses by where they were revealed, Mecca or Medina, because a reader already knows what that means.
          The computer&rsquo;s own groups would have meant nothing to them.
        </p>
      </div>

      <div className="column second">
        <h2>What closeness is not</h2>
        <p>
          A language model decides which verses are near each other. That makes this a way to explore, and nothing more
          than that. For months my notes said the verses were grouped by a clustering method, when 78% of them had come out
          as noise and I had never looked. I had checked the picture and not the numbers. Fixed, it finds two broad groups that
          barely separate, so I do not claim the map reveals themes.
        </p>
      </div>
    </Frame>
  );
}
