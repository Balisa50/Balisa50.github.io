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
  const title = `${project.title}: Case study`;
  const description = `${project.tagline}.`;
  return {
    title,
    description,
    alternates: { canonical: `/case-studies/${slug}/` },
    openGraph: {
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "Abdoulie Balisa" }],
      type: "article",
      url: `/case-studies/${slug}/`,
      title,
      description,
    },
    twitter: {
      card: "summary_large_image",
      images: ["/og.png"],
      title,
      description,
    },
  };
}

export default async function StandaloneCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const Study = STUDIES[slug];
  if (!Study) notFound();
  return <Study />;
}
