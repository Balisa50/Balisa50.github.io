import { Columns } from "./Columns";
import { Futures } from "./Futures";
import { OutOfTime } from "./OutOfTime";
import { QuoteCheck } from "./QuoteCheck";
import { Shock } from "./Shock";
import { Swing } from "./Swing";
import { VerseMap } from "./VerseMap";
import { swingRows } from "@/lib/swing";

/** The working visual that belongs to a project, used on its room and its case study. */
export function Showpiece({ slug }: { slug: string }) {
  switch (slug) {
    case "gambia-population-projection":
      return (
        <>
          <div className="-mx-5 mb-28 sm:-mx-10 sm:mb-40"><Futures /></div>
          <OutOfTime />
        </>
      );
    case "election-night":
      return <Swing {...swingRows()} />;
    case "gambia-legal-aid":
      return <QuoteCheck />;
    case "nova":
      return <Columns />;
    case "ayat":
      return <VerseMap />;
    case "life-insurance-risk":
      return <Shock />;
    default:
      return null;
  }
}
