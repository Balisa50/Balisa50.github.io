import Image from "next/image";
import Link from "next/link";
import { Cover } from "@/components/Cover";
import { ElectionFold } from "@/components/ElectionFold";
import { FinalYearProject } from "@/components/FinalYearProject";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";
import { Hero } from "@/components/home/Hero";
import { RoomFacts, RoomQuestion } from "@/components/home/RoomParts";
import { Columns } from "@/components/viz/Columns";
import { Futures } from "@/components/viz/Futures";
import { OutOfTime } from "@/components/viz/OutOfTime";
import { CoughChart, SigmaChart } from "@/components/viz/PaperCharts";
import { QuoteCheck } from "@/components/viz/QuoteCheck";
import { Shock } from "@/components/viz/Shock";
import { Swing } from "@/components/viz/Swing";
import { VerseMap } from "@/components/viz/VerseMap";
import { PAPERS } from "@/lib/papers";
import { swingRows } from "@/lib/swing";

/** Under each cover: the question, something you can work, then the plain facts. */
function Body({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-shell px-5 py-20 sm:px-10 sm:py-32 ${className}`}>{children}</div>;
}

export default function HomePage() {
  const swing = swingRows();
  return (
    <>
      <LegacyHashRedirect />
      <Hero />
      <h2 id="work" className="sr-only">Selected work</h2>

      <section id="gambia-2074" data-room="ink">
        <Cover slug="gambia-population-projection" />
        <Body className="!pb-16"><RoomQuestion slug="gambia-population-projection" /></Body>
        <Futures />
        <Body>
          <OutOfTime />
          <div className="mt-24"><RoomFacts slug="gambia-population-projection" /></div>
        </Body>
      </section>

      <section id="gambia-legal-aid" data-room="ink">
        <Cover slug="gambia-legal-aid" />
        <Body>
          <RoomQuestion slug="gambia-legal-aid" />
          <div className="mt-20"><QuoteCheck /></div>
          <div className="mt-24"><RoomFacts slug="gambia-legal-aid" /></div>
        </Body>
      </section>

      <section id="election" data-room="light" className="scroll-mt-16">
        <Cover slug="election-night" />
        <Body>
          <div className="grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-12">
            <div className="lg:sticky lg:top-28 lg:col-span-6 lg:self-start">
              <RoomQuestion slug="election-night" />
              <div className="mt-14"><RoomFacts slug="election-night" columns={2} /></div>
            </div>
            <div className="lg:col-span-6"><Swing rows={swing.rows} regions={swing.regions} /></div>
          </div>
          <div className="mt-20"><ElectionFold /></div>
        </Body>
      </section>

      <section id="nova" data-room="ink">
        <Cover slug="nova" />
        <Body>
          <RoomQuestion slug="nova" />
          <div className="mt-20"><Columns /></div>
          <div className="mt-24"><RoomFacts slug="nova" /></div>
        </Body>
      </section>

      <section id="ayat" data-room="ink">
        <Cover slug="ayat" />
        <Body className="!pb-10"><RoomQuestion slug="ayat" /></Body>
        <VerseMap />
        <Body><RoomFacts slug="ayat" /></Body>
      </section>

      <section id="life-insurance" data-room="ink">
        <Cover slug="life-insurance-risk" />
        <Body>
          <div className="grid grid-cols-1 gap-x-20 gap-y-14 lg:grid-cols-12">
            <div className="lg:col-span-5"><RoomQuestion slug="life-insurance-risk" /></div>
            <div className="lg:col-span-7"><Shock /></div>
          </div>
          <div className="mt-24"><RoomFacts slug="life-insurance-risk" /></div>
        </Body>
      </section>

      <FinalYearProject />

      <section id="research" data-room="light">
        <div data-room="ink" className="relative flex min-h-[64svh] flex-col justify-end overflow-hidden">
          <Image src="/img/cough.jpg" alt="Code from the cough paper: the gradient reversal that makes the network forget the recording site" width={1760} height={1100} sizes="100vw" className="cover-img" />
          <div className="cover-shade" aria-hidden="true" />
          <div className="relative mx-auto grid w-full max-w-shell grid-cols-1 items-end gap-x-12 gap-y-5 px-5 pb-12 pt-40 sm:px-10 sm:pb-16 lg:grid-cols-12">
            <h2 className="display text-[clamp(3rem,8vw,7.5rem)] !leading-[0.94] lg:col-span-7">Two papers, one question</h2>
            <p className="text-[1.125rem] leading-[1.45] text-text lg:col-span-5">
              Does a model, or the uncertainty it reports, survive a move to a country it was not built for? Both are
              working papers: not peer reviewed, not yet submitted.
            </p>
          </div>
        </div>
        <Body>
          <div className="grid grid-cols-1 gap-x-20 gap-y-24 lg:grid-cols-2">
            {PAPERS.map((p) => (
              <article key={p.slug}>
                <h3 className="text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.18] tracking-[-0.03em] text-ink">{p.title}</h3>
                <p className="mt-5 text-[1.0625rem] leading-[1.55] text-text-secondary">{p.finding}</p>
                <div className="mt-3 flex flex-wrap gap-x-7">
                  <Link href={`/papers/#${p.slug}`} className="link">Question, method and limits</Link>
                  <a href={p.pdf} target="_blank" rel="noreferrer noopener" className="link">PDF, {p.pages} pages</a>
                </div>
                <div className="pt-12">{p.slug.includes("cough") ? <CoughChart /> : <SigmaChart />}</div>
              </article>
            ))}
          </div>
        </Body>
      </section>

      <section id="about" data-room="ink">
        <Body className="sm:!py-44">
          <h2 className="display max-w-[21ch] text-[clamp(2.25rem,5.6vw,5.25rem)] !leading-[1.04]">
            I build things, usually because I ran into a question I could not answer with what already existed.
          </h2>
          <div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-4 lg:grid-cols-12">
            <p className="text-[1.1875rem] leading-[1.5] text-text-secondary lg:col-span-6">
              I am from The Gambia, in the final year of a BSc in Statistics at KNUST in Ghana, as a Mastercard
              Foundation Scholar. I care more about whether a number can be trusted than about how good it looks.
            </p>
            <div className="lg:col-span-6 lg:justify-self-end"><Link href="/about" className="link">More about me</Link></div>
          </div>
        </Body>
      </section>
    </>
  );
}
