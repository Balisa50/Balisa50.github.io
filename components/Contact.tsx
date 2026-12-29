import { CONTACT_CONFIGURED } from "@/lib/contact";
import { PROFILE } from "@/lib/projects";
import { ContactForm } from "./ContactForm";
import { Address, Write } from "./ContactParts";

/** What to say on the left, a message on the right. The phone number stays in the CV, not in the page source. */
export function Contact() {
  return (
    <section data-room="ink" aria-labelledby="contact-heading" className="touch">
      <div>
        <h1 id="contact-heading" className="display">Get in touch</h1>
        <p>Thank you for taking the time to look through my work. If you have a question about a project or a paper, email is the most reliable way to reach me.</p>
        <Address email={PROFILE.email} />
        <p className="touch-links">
          <a href={PROFILE.cv} download>Download the CV (PDF)</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noreferrer noopener">LinkedIn</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer noopener">GitHub</a>
        </p>
        <p className="touch-place">Based in Kumasi, Ghana. From The Gambia.</p>
      </div>
      {CONTACT_CONFIGURED ? <ContactForm /> : <Write email={PROFILE.email} />}
    </section>
  );
}
