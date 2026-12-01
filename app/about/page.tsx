import { MarketingPage } from "@/components/site/marketing-page";
import { About } from "@/components/landing/about";
import { Testimonials } from "@/components/landing/testimonials";
import { Sponsors } from "@/components/landing/sponsors";

export const metadata = {
  title: "About",
  description:
    "Why the Reformed Church International Annual Couples Conference exists, what the 2027 gathering holds, and what couples say about it.",
};

export default function AboutPage() {
  return (
    <MarketingPage>
      <About />
      <Testimonials />
      <Sponsors />
    </MarketingPage>
  );
}
