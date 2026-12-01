import { MarketingPage } from "@/components/site/marketing-page";
import { Faq } from "@/components/landing/faq";

export const metadata = {
  title: "FAQ",
  description:
    "Answers on eligibility, what the camping fee covers, deposits, payment and proof of payment, accommodation, and getting to Clevers Lakeside Resort.",
};

export default function FaqPage() {
  return (
    <MarketingPage>
      <Faq />
    </MarketingPage>
  );
}
