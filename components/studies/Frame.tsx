import Link from "next/link";
import { ViewTransition } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { PROJECTS } from "@/lib/projects";

/**
 * Only the furniture of the site: menu, title, the way out. What a project
 * page says, and in what order, is written in that project's own file.
 */
export function Frame({ slug, name, children, onward }: { slug: string; name: string; children: React.ReactNode; onward: React.ReactNode }) {
  return (
    <div className="ui">
      <Nav />
      <main id="main" className={`cs cs-${name}`}>
        <ViewTransition name={`title-${slug}`} share="morph" default="none"><h1 className="display">{PROJECTS.find((p) => p.slug === slug)!.title}</h1></ViewTransition>
        {children}
        <p className="cs-onward">{onward} <Link href="/work/">All the work</Link></p>
      </main>
      <Footer />
    </div>
  );
}

export const site = (slug: string) => PROJECTS.find((p) => p.slug === slug)!.demo!;
export const code = (slug: string) => PROJECTS.find((p) => p.slug === slug)!.github!;

export function Out({ href, solid, children }: { href: string; solid?: boolean; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer noopener" className={`pill ${solid ? "solid" : ""}`}>{children}</a>;
}
