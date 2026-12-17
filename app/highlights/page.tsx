import { MarketingPage } from "@/components/site/marketing-page";
import { Highlights } from "@/components/landing/highlights";
import { Highlights2026 } from "@/components/landing/highlights-2026";

export const metadata = {
  title: "Highlights",
  description:
    "Worship, marriage enrichment sessions, workshops, heritage walks, and prayer — what to expect across the six days.",
};

export default function HighlightsPage() {
  return (
    <MarketingPage>
      <Highlights />
      <Highlights2026 />
    </MarketingPage>
  );
}
