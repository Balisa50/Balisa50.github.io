import { LegacyRouteRedirect } from "@/components/LegacyRouteRedirect";
import { STUDIES } from "@/components/studies";

/** The case studies used to live here. Old links are sent on. */
export const metadata = { robots: { index: false, follow: true } };

export function generateStaticParams() {
  return Object.keys(STUDIES).map((slug) => ({ slug }));
}

export default async function OldCaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <LegacyRouteRedirect to={`/case-studies/${slug}/`} />;
}
