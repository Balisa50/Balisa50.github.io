import type { Metadata } from "next";
import { FinalYearProject } from "@/components/FinalYearProject";
import { WorkIndex } from "@/components/WorkIndex";
import { PROJECTS } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Projects by Abdoulie Balisa: a population projection, an election results system, a legal question-answering app, synthetic financial data, a map of the Qur'an and an insurance risk model."
};

export default function WorkPage() {
  const client = PROJECTS.find((p) => p.slug === "bs-real-estate")!;
  return (
    <>
      <section data-room="ink">
        <div className="mx-auto w-full max-w-shell px-5 pb-20 pt-20 sm:px-10 sm:pb-28 sm:pt-32">
          <h1 className="display text-[clamp(4.615rem,13.064vw,12.78rem)]">Work</h1>
          <p className="mb-14 mt-6 max-w-[30em] text-[clamp(1.1875rem,1.7vw,1.5rem)] leading-[1.4] text-text-secondary">
            Each of these began with a question about a place I know, and each one says where it falls short.
          </p>
          <WorkIndex />
        </div>
      </section>
      <FinalYearProject />
      <section data-room="ink">
        <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-x-12 gap-y-4 px-5 py-16 sm:px-10 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="label">Client work</p>
            <h2 className="ui mt-2 text-[1.75rem] font-semibold text-ink">{client.title}</h2>
          </div>
          <div className="lg:col-span-8">
            <p className="measure text-[1.0625rem] leading-[1.55] text-text-secondary">{client.description}</p>
            <a href={client.demo} target="_blank" rel="noreferrer noopener" className="link mt-2">Visit the site</a>
          </div>
        </div>
      </section>
    </>
  );
}
