import { MarketingPage } from "@/components/site/marketing-page";
import { Tutorial } from "@/components/landing/tutorial";

export const metadata = {
  title: "How it works",
  description:
    "A step-by-step walkthrough of registering for the Reformed Church International Annual Couples Conference 2027 — from creating your account to showing your ticket at the gate.",
};

export default function TutorialPage() {
  return (
    <MarketingPage>
      <Tutorial />
    </MarketingPage>
  );
}
