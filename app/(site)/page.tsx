import type { Metadata } from "next";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";
import { Story } from "@/components/home/Story";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <LegacyHashRedirect />
      <Story />
    </>
  );
}
