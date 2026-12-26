import type { Metadata } from "next";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { FinalYearProject } from "@/components/FinalYearProject";

export const metadata: Metadata = {
  title: "Work",
  description:
    "The final-year Model Validation Engine, then six projects across statistical modelling and AI systems, and what each one was for."
};

export default function WorkPage() {
  return (
    <>
      <FinalYearProject />
      <ProjectsGrid />
    </>
  );
}
