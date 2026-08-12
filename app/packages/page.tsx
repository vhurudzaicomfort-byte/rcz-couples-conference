import { MarketingPage } from "@/components/site/marketing-page";
import { Packages } from "@/components/landing/packages";

export const metadata = {
  title: "Packages",
  description:
    "One all-inclusive price of USD $700 per couple — accommodation, all meals, every session, conference kit, and certificate.",
};

export default function PackagesPage() {
  return (
    <MarketingPage>
      <Packages />
    </MarketingPage>
  );
}
