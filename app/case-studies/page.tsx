import { LegacyRouteRedirect } from "@/components/LegacyRouteRedirect";

/** This index listed the same projects as /work, so /work took its place. Old links still arrive. */
export const metadata = { robots: { index: false, follow: true } };

export default function CaseStudiesPage() {
  return <LegacyRouteRedirect to="/work" />;
}
