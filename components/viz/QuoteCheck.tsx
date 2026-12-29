"use client";

import { useState } from "react";

/**
 * A true quote that gave a wrong answer.
 *
 * This happened in testing and is written up in the case study. The text is
 * section 10 of the 1997 Constitution as the app quotes it. The first check
 * asked only whether the words were real; the second reads on.
 */
export function QuoteCheck() {
  const [full, setFull] = useState(false);
  return (
    <figure>
      <figcaption className="ui text-[1.0625rem] font-medium text-text-secondary">
        Someone asks: &ldquo;I was born abroad to a Gambian father. Am I a citizen?&rdquo;
      </figcaption>
      <blockquote className="mt-6 text-[clamp(1.5rem,3.3vw,3rem)] leading-[1.28] text-ink">
        &ldquo;<mark className="bg-elsewhere box-decoration-clone px-1.5 text-background">shall be a citizen of The Gambia by descent if at the time of his or her birth either of his or her parents is a citizen of The Gambia</mark>{" "}
        <span className={`box-decoration-clone px-1.5 transition-[background-size,color] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] [background-image:linear-gradient(rgb(var(--here)),rgb(var(--here)))] [background-repeat:no-repeat] ${full ? "text-background [background-size:100%_100%]" : "text-text-faint [background-size:0%_100%]"}`}>
          otherwise than by virtue of this section
        </span>&rdquo;
      </blockquote>
      <div className="mt-8 grid grid-cols-1 items-start gap-x-12 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-5" role="group" aria-label="Which check">
          <button type="button" className="seg" aria-pressed={!full} onClick={() => setFull(false)}>First version</button>
          <button type="button" className="seg" aria-pressed={full} onClick={() => setFull(true)}>Now</button>
        </div>
        <div className="min-h-[7.5rem] lg:col-span-7" aria-live="polite">
          <p className="ui text-[clamp(1.25rem,2vw,1.75rem)] font-semibold leading-snug text-ink">
            {full ? "Probably yes, but it depends on how your father became a citizen." : "Yes."}
          </p>
          <p className="mt-2 max-w-[52ch] text-text-secondary">
            {full
              ? "The check now reads to the end of the sentence and looks for words that turn it, such as otherwise and unless."
              : "Every word quoted was real, so the check passed it. The quote stopped just before the exception."}
          </p>
        </div>
      </div>
    </figure>
  );
}
