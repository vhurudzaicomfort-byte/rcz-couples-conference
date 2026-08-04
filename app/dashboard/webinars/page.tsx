import { Video } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Webinar Portal" };

export default function WebinarsPage() {
  return (
    <ComingSoon
      title="Paid Webinar Portal"
      description="Join live pre-conference webinars and premium marriage masterclasses."
      icon={Video}
      backHref="/dashboard"
      backLabel="Back to dashboard"
      points={[
        "Secure ticketed access to live webinars",
        "Interactive Q&A with speakers and mentors",
        "Calendar reminders and one-click join links",
        "Replay access included with your ticket",
      ]}
    />
  );
}
