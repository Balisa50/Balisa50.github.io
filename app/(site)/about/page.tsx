import type { Metadata } from "next";
import { About } from "@/components/About";
import { Record } from "@/components/Record";
import { Skills } from "@/components/Skills";

export const metadata: Metadata = {
  alternates: { canonical: "/about/" },
  title: "About",
  description:
    "Abdoulie Balisa: a Gambian statistics student at KNUST and Mastercard Foundation Scholar. How I work, what I have built with, and my record."
};

export default function AboutPage() {
  return (
    <>
      <About />
      <Skills />
      <Record />
    </>
  );
}
