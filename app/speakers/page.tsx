import { MarketingPage } from "@/components/site/marketing-page";
import { Speakers } from "@/components/landing/speakers";

export const metadata = {
  title: "Speakers",
  description:
    "Pastors, counsellors, and mentors leading the 2027 Reformed Church International Annual Couples Conference.",
};

export default function SpeakersPage() {
  return (
    <MarketingPage>
      <Speakers />
    </MarketingPage>
  );
}
