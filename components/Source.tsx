import excerpts from "@/lib/excerpts.json";

/** Lines copied from one of my public repositories at a fixed commit. `mark` lifts the lines the text is about. */
export function Code({ name, mark, note }: { name: keyof typeof excerpts; mark: [number, number][]; note: string }) {
  const { file, start, lines, url } = excerpts[name];
  let doc = false;
  return (
    <figure data-in className="src">
      <figcaption><span>{file}</span><a href={url} target="_blank" rel="noreferrer noopener">Open on GitHub<span className="sr-only"> in a new tab</span></a></figcaption>
      <pre tabIndex={0} aria-label={`Code from ${file}`}>
        {lines.map((l, i) => {
          const n = start + i, quotes = l.split('"""').length - 1;
          const quiet = doc || quotes > 0 || /^\s*(\/\/|#)/.test(l);
          if (quotes === 1) doc = !doc;
          return <code key={n} className={mark.some(([a, b]) => n >= a && n <= b) ? "on" : quiet ? "quiet" : ""}><i aria-hidden="true">{n}</i>{l || " "}{"\n"}</code>;
        })}
      </pre>
      <p>{note}</p>
    </figure>
  );
}

/** What a script printed when I ran it. */
export function Printed({ command, lines, note }: { command: string; lines: string[]; note?: string }) {
  return (
    <figure data-in className="src">
      <figcaption><span>{command}</span></figcaption>
      <pre tabIndex={0} aria-label={`Output of ${command}`}>{lines.map((l, i) => <code key={i}>{l || " "}{"\n"}</code>)}</pre>
      {note && <p>{note}</p>}
    </figure>
  );
}

/** A plain table of results. */
export function Results({ title, head, rows, note, best }: { title: string; head: string[]; rows: (string | number)[][]; note?: string; best?: (row: (string | number)[], col: number) => boolean }) {
  return (
    <figure data-in className="results">
      <figcaption>{title}</figcaption>
      <div tabIndex={0} role="region" aria-label={title}>
        <table>
          <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.slice(0, 2).join()}>{r.map((c, i) => (i ? <td key={i} className={best?.(r, i) ? "best" : ""}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody>
        </table>
      </div>
      {note && <p>{note}</p>}
    </figure>
  );
}
