"use client";

import { useState } from "react";

/** The address, and a button that copies it. */
export function Address({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  return (
    <p className="touch-mail">
      <a href={`mailto:${email}`}>{email}</a>
      <button type="button" onClick={() => navigator.clipboard.writeText(email).then(() => { setDone(true); setTimeout(() => setDone(false), 2000); }, () => {})}><span aria-live="polite">{done ? "Copied" : "Copy"}</span></button>
    </p>
  );
}

const ABOUT = ["A role", "Research", "A project", "Something else"];

/** A message written here and sent from the reader's own email app, so nothing they type is kept by this site. */
export function Write({ email }: { email: string }) {
  const [about, setAbout] = useState(ABOUT[0]);
  return (
    <form className="write" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget), name = String(f.get("name")).trim();
      location.href = `mailto:${email}?subject=${encodeURIComponent(`${about}, from ${name}`)}&body=${encodeURIComponent(`${String(f.get("message")).trim()}\n\n${name}`)}`;
    }}>
      <fieldset>
        <legend>What is it about?</legend>
        <div>{ABOUT.map((a) => <label key={a}><input type="radio" name="about" checked={about === a} onChange={() => setAbout(a)} /><span>{a}</span></label>)}</div>
      </fieldset>
      <label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>Your message<textarea name="message" required rows={6} maxLength={1500} /></label>
      <button type="submit" className="pill solid">Continue in your email app</button>
    </form>
  );
}
