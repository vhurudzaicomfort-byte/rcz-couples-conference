import { MarketingPage } from "@/components/site/marketing-page";
import { Venue } from "@/components/landing/venue";

export const metadata = {
  title: "Venue",
  description:
    "Clevers Lakeside Resort on Lake Mutirikwi, Masvingo — host of the 2027 conference, with directions and travel options.",
};

export default function VenuePage() {
  return (
    <MarketingPage>
      <Venue />
    </MarketingPage>
  );
}
