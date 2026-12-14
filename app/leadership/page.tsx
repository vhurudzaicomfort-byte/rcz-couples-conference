import { MarketingPage } from "@/components/site/marketing-page";
import { Leadership } from "@/components/landing/leadership";

export const metadata = {
  title: "Leadership",
  description:
    "The committee serving the Reformed Church International Annual Couples Conference 2027 — who they are and what each carries.",
};

export default function LeadershipPage() {
  return (
    <MarketingPage>
      <Leadership />
    </MarketingPage>
  );
}
