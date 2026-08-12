import { MarketingPage } from "@/components/site/marketing-page";
import { Highlights } from "@/components/landing/highlights";

export const metadata = {
  title: "Highlights",
  description:
    "Worship, marriage enrichment sessions, workshops, heritage walks, and prayer — what to expect across the six days.",
};

export default function HighlightsPage() {
  return (
    <MarketingPage>
      <Highlights />
    </MarketingPage>
  );
}
