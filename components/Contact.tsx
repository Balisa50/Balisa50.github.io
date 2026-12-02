import { Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { PROFILE } from "@/lib/projects";
import { ContactForm } from "./ContactForm";
import { CONTACT_CONFIGURED } from "@/lib/contact";

/**
 * Contact.
 *
 * The copy used to ask people to request the CV through a form, while the PDF
 * sat on the server unlinked. A reader deciding whether to shortlist someone
 * should not have to start a conversation to get the document they need to
 * decide. The CV is a download, and the address is printed in full.
 *
 * The phone number stays off the page itself: it is in the CV for the people
 * who download it, not in the HTML for every scraper that passes.
 */
export function Contact() {
  return (
    <section
      id="contact"
      className="mx-auto w-full max-w-shell scroll-mt-20 px-6 pb-20 pt-28 sm:px-10 sm:pt-36"
      aria-labelledby="contact-heading"
    >
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="label">Contact</p>
          <h1 id="contact-heading" className="display mt-6 text-[clamp(2.25rem,5vw,3.75rem)]">
            Write to me.
          </h1>
          <p className="measure mt-6 text-[1.0625rem] leading-[1.75] text-text">
            I am looking for internships and research assistant roles in
            statistics, data science and actuarial work, and for a funded
            master&apos;s place in statistics or data science. If you are
            reviewing an application, the CV has everything in one place.
          </p>

          <div className="mt-10 flex flex-col items-start gap-4 text-[15px]">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex min-h-11 items-center gap-3 font-medium text-ink link-underline"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {PROFILE.email}
            </a>
            <a
              href={PROFILE.cv}
              download
              className="inline-flex min-h-11 items-center gap-3 text-ink link-underline"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download the CV (PDF)
            </a>
          </div>

          {CONTACT_CONFIGURED && <ContactForm />}
        </div>

        <aside className="lg:col-span-4 lg:col-start-9">
          <dl className="space-y-5 border-t border-rule pt-6 text-[14px] lg:border-t-0 lg:pt-2">
            <div>
              <dt className="label">GitHub</dt>
              <dd className="mt-1">
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 text-text transition-colors hover:text-accent"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  github.com/{PROFILE.githubHandle}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label">LinkedIn</dt>
              <dd className="mt-1">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 text-text transition-colors hover:text-accent"
                >
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                  linkedin.com/in/{PROFILE.linkedinHandle}
                </a>
              </dd>
            </div>
            <div>
              <dt className="label">Based in</dt>
              <dd className="mt-1 inline-flex items-center gap-2 text-text">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                Kumasi, Ghana · from The Gambia
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
