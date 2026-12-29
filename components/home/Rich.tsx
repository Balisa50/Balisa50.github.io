/** *stars* lift a word, =equals= run a marker over it. */
export function Rich({ children }: { children: string }) {
  return children.split(/(\*[^*]+\*|=[^=]+=)/).map((s, i) =>
    s[0] === "*" ? <em key={i}>{s.slice(1, -1)}</em> : s[0] === "=" ? <mark key={i}>{s.slice(1, -1)}</mark> : s
  );
}
