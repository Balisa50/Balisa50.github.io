import type { Metadata } from "next";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { FinalYearProject } from "@/components/FinalYearProject";

export const metadata: Metadata = {
  title: "Work",
  description:
    "The final-year Model Validation Engine, then eleven projects across statistical modelling, AI systems and client work, and what each one was for."
};

export default function WorkPage() {
  return (
    <>
      <FinalYearProject />
      <ProjectsGrid />
    </>
  );
}
