import type { Metadata } from "next";
import { Contact } from "@/components/Contact";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to reach Abdoulie Balisa: email, CV, GitHub and LinkedIn."
};

export default function ContactPage() {
  return <Contact />;
}
