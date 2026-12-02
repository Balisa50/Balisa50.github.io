import { Hero } from "@/components/Hero";
import { Metrics } from "@/components/Metrics";
import { SelectedWork } from "@/components/SelectedWork";
import { Approach } from "@/components/Approach";
import { TransferExperiment } from "@/components/TransferExperiment";
import { ResearchPreview } from "@/components/ResearchPreview";
import { LegacyHashRedirect } from "@/components/LegacyHashRedirect";

// The intro, the interactive experiment, the approach, three projects, then the research. The full index lives at /work
// and the papers at /papers.
export default function HomePage() {
  return (
    <>
      <LegacyHashRedirect />
      <Hero />
      <Metrics />
      <TransferExperiment />
      <Approach />
      <SelectedWork />
      <ResearchPreview />
    </>
  );
}
