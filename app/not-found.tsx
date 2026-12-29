import Link from "next/link";
import { Nav } from "@/components/Nav";

export default function NotFound() {
  return (
    <div data-room="ink" className="flex min-h-dvh flex-col">
      <Nav />
      <main id="main" className="mx-auto flex w-full max-w-shell flex-1 flex-col justify-center px-5 py-20 sm:px-10">
        <h1 className="display text-[clamp(3.905rem,11.928vw,11.36rem)]">This page is outside the interval.</h1>
        <p className="prose-body measure mt-6 text-text-secondary">The link may have moved, or it never led anywhere.</p>
        <div className="mt-6 flex flex-wrap gap-x-7">
          <Link href="/" className="link">Go to the start</Link>
          <Link href="/work" className="link">See the work</Link>
        </div>
      </main>
    </div>
  );
}
