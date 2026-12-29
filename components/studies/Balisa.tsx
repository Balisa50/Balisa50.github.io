import Link from "next/link";
import { Drawn } from "@/components/BalisaDrawings";
import { Reel } from "@/components/Reel";
import { Results } from "@/components/Source";
import { SystemMap } from "@/components/viz/SystemMap";
import { SYSTEMS } from "@/lib/systems";
import { Frame } from "./Frame";

const WRONG: [string, string][] = [
  ["It made up a verse of the Quran.", "Quran text now comes only from the text of the Quran, and emergency numbers from a table I checked by hand."],
  ["It filled in a country's population from memory. It looked exactly like the real ones.", "In a long job, a number is refused until a page it has opened contains it."],
  ["It was told to clear a test task and cleared “Pray Asr”. The page had renumbered itself after a click.", "It holds on to the thing it saw, not the place in the list. If that thing is gone, nothing is pressed."],
  ["It said a job was finished when it was not.", "A separate check reads the page, and can send it back to work."]
];

const RUN: [string, string, string?][] = [
  ["34 s", "Opens the to-do page and types in all six tasks."],
  ["49 s", "Ticks Old notes and Old receipts."],
  ["60 s", "Types Wash clothes a second time.", "The mistake"],
  ["68 s", "Presses Clear completed. One action before it had no name the program knows, so the program refused it."],
  ["71 s", "Reads the page: “5 items left!” There should be four.", "Caught"],
  ["101 s", "Writes a new step for itself, “Refresh the TodoMVC page to start clean”, and does the whole job again."],
  ["125 s", "Reads the page: “4 items left!” Only now may it say it is finished.", "Proven"]
];

export function Balisa() {
  return (
    <Frame slug="balisa" name="balisa" onward={<>The same rule, that a program checks what the model says, is what holds up <Link href="/case-studies/gambia-legal-aid/">Gambia Legal Aid</Link>.</>}>
      <p className="cs-lead">
        Balisa lives on my laptop. I say its name and then what I want, and it finds the file, reads the page, plays the
        reciter, or works through a long job in a window of its own. I had no budget for a paid assistant, so it runs on
        free models. They are good. They are also very sure of themselves when they are wrong.
      </p>

      <section>
        <h2>Four things it got wrong, and what stops them now</h2>
        <ol className="wrongs">
          {WRONG.map(([did, now]) => <li key={did}><h3>{did}</h3><p>{now}</p></li>)}
        </ol>
        <p>
          A model can ignore an instruction in a prompt. So here it can only suggest, and ordinary code decides.
          Anything that would delete, send or buy waits for my yes, and the yes has to be in words I really said. A yes
          for one search does not count for the next.
        </p>
      </section>

      <section>
        <h2>Two minutes of it working</h2>
        <p>
          I asked for six tasks on a practice page, then for everything with “Old” in it to be ticked and cleared. This is
          the run of 29 December 2026. The recording shows the second go, with the waiting cut out.
        </p>
        <div className="run">
          <div className="win-view"><Reel name="balisa" title="Balisa" /></div>
          <ol className="trace">
            {RUN.map(([at, did, shows]) => <li key={at} className={shows ? "on" : undefined}><span>{at}</span><p>{did}{shows && <b>{shows}</b>}</p></li>)}
          </ol>
        </div>
      </section>

      <section>
        <h2>How should it see the screen?</h2>
        <div className="trio">
        <p>
          I first asked a vision model where a button was. It was off by 30 to 290 pixels, which is enough to press the
          wrong thing. Then I found that Windows already keeps a list of every button and box on the screen, for people who
          use screen readers. Pressing through that list needs no mouse, and it works while the window is behind another one.
        </p>
        <p>
          It still kept missing tick boxes. They had been in the list all along, without a name, and my own code was throwing nameless things away.
        </p>
        </div>
      </section>

      <section>
        <h2>The loop it goes round</h2>
        <p>
          I used to think a long job needed a stronger model. Then I read how OpenHands and browser-use, two open-source
          agents, get through long tasks, and I took three ideas from them: notice when it is repeating itself, make it
          write a new plan, and let something else decide whether it has finished. What was left was mostly bookkeeping. Its
          steps are on disk, with what is proven, what was already tried, and a limit on going in circles.
        </p>
        <div className="cs-wide"><SystemMap system={SYSTEMS.balisa} /></div>
        <div className="cs-wide"><Drawn name="balisa-architecture" caption="The parts, and where each one runs. The gold ones are ordinary code I can test, and they have the last word." /></div>
      </section>

      <section>
        <h2>My room is not quiet</h2>
        <div className="trio">
        <p>
          The first version cut my speech into pieces, turned them into text and passed the text down a chain. It was slow,
          and it missed much of what I said. I replaced the chain with one open line to a live voice model, and kept the
          chain for when that line drops.
        </p>
        <p>
          Friends talk, and something is often playing. The first wake word made its name out of “play some music”. Now a
          second listen, with every English word allowed, has to agree. On 84 of my ordinary sentences that took false
          wakes from six to none, and it still heard 454 of 456 calls made from recordings of my voice.
        </p>
        <p>
          I also had to shout over a recitation. Balisa knows what it is playing, so it subtracts it. In a simulation that
          took it from one call heard in six to all six. On the real laptop the microphone&rsquo;s own filter was already
          doing most of that work, so the gain was much smaller than the simulation had promised.
        </p>
        </div>
      </section>

      <section>
        <h2>I was pleased with it too early</h2>
        <p>
          The first test said 18 of 20 commands right. But I had written the examples in the prompt after reading those 20
          commands. On 24 new ones it got 12. I fixed the general faults, wrote another 24, and have kept the three sets
          apart since.
        </p>
        <p>
          My own test pages were too easy as well. The long jobs now run in real browsers on real sites, on a second Windows
          desktop that stays hidden, so a test does not take over my screen.
        </p>
        <Results
          title="24 commands it had never been tuned on, same 120B model"
          head={["", "One large prompt", "With the program around it"]}
          rows={[["Commands right", "18", "21"], ["Tokens for each command", "2,344", "558"]]}
          note="24 commands is a small test, so this is a hint. I have not compared it with paid assistants."
        />
        <p>
          The longest test was one order: the capital and population of 30 countries, one Wikipedia page each. It worked for
          about eleven minutes, was cut off after the last page, and went on from its saved file. All 30 capitals were
          right and 29 of the 30 populations. For Togo it had taken an older figure from the text.
        </p>
        <p>
          I also wanted to know if a very small model could learn the job, since one free plan dropped to 100 requests a day
          while I was using it. I fine-tuned one of half a billion parameters with LoRA, for four minutes on a free graphics
          card. It went from 7 to 29 out of 40 on choosing the right tool with the right words. That is not enough to rely on yet.
        </p>
      </section>

      <section>
        <h2>What I cannot promise yet</h2>
        <p>
          The parts I have not proven are the ones that touch other people. Clearing a mailbox has passed on a pretend one
          with 1,200 messages, never on my real one. It only runs on Windows, and it leans on a free voice model that could
          change its limits tomorrow. If I began again I would build the tests before the features.
        </p>
      </section>
    </Frame>
  );
}
