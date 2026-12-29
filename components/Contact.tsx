import { CONTACT_CONFIGURED } from "@/lib/contact";
import { PROFILE } from "@/lib/projects";
import { ContactForm } from "./ContactForm";

/** The phone number stays in the CV, not in the page source. */
export function Contact() {
  return (
    <section data-room="ink" aria-labelledby="contact-heading" className="flex-1">
      <div className="mx-auto w-full max-w-shell px-5 pb-20 pt-16 sm:px-10 sm:pb-28 sm:pt-24">
        <h1 id="contact-heading" className="display text-[clamp(4.26rem,15.62vw,14.2rem)]">Contact</h1>
        <div className="mt-10 grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-12">
          <p className="prose-body measure text-text lg:col-span-6">
            Thank you for taking the time to look through my work. If you have a question about a project or a paper,
            email is the most reliable way to reach me. The CV sets out the record on one page.
          </p>
          <dl className="lg:col-span-6">
            {[
              ["Email", PROFILE.email, `mailto:${PROFILE.email}`],
              ["CV", "Download, one page, PDF", PROFILE.cv],
              ["GitHub", `github.com/${PROFILE.githubHandle}`, PROFILE.github],
              ["LinkedIn", `linkedin.com/in/${PROFILE.linkedinHandle}`, PROFILE.linkedin]
            ].map(([k, v, href]) => (
              <div key={k} className="grid grid-cols-[6rem_1fr] items-baseline border-t border-rule-strong py-4">
                <dt className="ui text-[1rem] text-text-faint">{k}</dt>
                <dd className="min-w-0">
                  <a href={href} {...(k === "CV" ? { download: true } : href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})} className="ui break-words text-[clamp(1.0625rem,1.8vw,1.375rem)] font-semibold text-ink transition-colors hover:text-here">{v}</a>
                </dd>
              </div>
            ))}
            <div className="grid grid-cols-[6rem_1fr] items-baseline border-y border-rule-strong py-4">
              <dt className="ui text-[1rem] text-text-faint">Based in</dt>
              <dd className="ui text-[clamp(1.0625rem,1.8vw,1.375rem)] text-text">Kumasi, Ghana, from The Gambia</dd>
            </div>
          </dl>
        </div>
        {CONTACT_CONFIGURED && <ContactForm />}
      </div>
    </section>
  );
}
