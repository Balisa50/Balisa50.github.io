import { Ayat } from "./Ayat";
import { Balisa } from "./Balisa";
import { LegalAid } from "./LegalAid";
import { Life } from "./Life";
import { Nova } from "./Nova";
import { Population } from "./Population";
import { Votes } from "./Votes";

/** Every project has a page of its own. There is no shared form behind them. */
export const STUDIES: Record<string, React.ComponentType> = {
  balisa: Balisa,
  "gambia-legal-aid": LegalAid,
  "gambia-population-projection": Population,
  nova: Nova,
  "election-night": Votes,
  ayat: Ayat,
  "life-insurance-risk": Life
};
