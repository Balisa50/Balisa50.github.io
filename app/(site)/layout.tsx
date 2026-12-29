import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * Chrome for the main pages. A route group, so it adds nothing to the URL.
 * Case studies under /case-studies/<slug> stay outside it on purpose: they are
 * meant to be shared on their own.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Nav />
      <main id="main" className="relative flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}
