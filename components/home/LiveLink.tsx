/** A link to a running app. The dot says it is up. */
export function LiveLink({ href, title }: { href: string; title: string }) {
  return <a href={href} target="_blank" rel="noreferrer noopener" className="live-link"><i />Try it live<span className="sr-only">: {title}, opens in a new tab</span></a>;
}
