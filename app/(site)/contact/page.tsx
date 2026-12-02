import type { Metadata } from "next";
import { Contact } from "@/components/Contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Open to internships, research assistantships and funded graduate study in statistics and data science. Email, CV download, GitHub and LinkedIn."
};

export default function ContactPage() {
  return <Contact />;
}
