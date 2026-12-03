import type { Metadata } from "next";
import { ResultsEntry } from "@/components/ResultsEntry";

export const metadata: Metadata = {
  title: "Results entry",
  robots: { index: false, follow: false }
};

export default function Page() {
  return <ResultsEntry />;
}
