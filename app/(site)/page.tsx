import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";
import { Story } from "@/components/home/Story";

export default function HomePage() {
  return (
    <>
      <LegacyHashRedirect />
      <Story />
    </>
  );
}
