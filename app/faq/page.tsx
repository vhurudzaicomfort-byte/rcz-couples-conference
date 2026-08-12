import { MarketingPage } from "@/components/site/marketing-page";
import { Faq } from "@/components/landing/faq";

export const metadata = {
  title: "FAQ",
  description:
    "Answers on eligibility, what the fee covers, instalments, childcare, accommodation, and getting to Great Zimbabwe.",
};

export default function FaqPage() {
  return (
    <MarketingPage>
      <Faq />
    </MarketingPage>
  );
}
