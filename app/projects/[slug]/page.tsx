/** One project. The page itself is written in components/studies. */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PROJECTS } from "@/lib/projects";
import { STUDIES } from "@/components/studies";

export function generateStaticParams() {
  return Object.keys(STUDIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Case study not found" };
  return {
    title: `${project.title}, case study, Abdoulie Balisa`,
    description: `How and why I built ${project.title}. ${project.tagline}.`,
  };
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const Study = STUDIES[slug];
  if (!Study) notFound();
  return <Study />;
}
