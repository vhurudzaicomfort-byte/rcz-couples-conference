import { LifeBuoy } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Help Centre" };

export default function DashboardHelpPage() {
  return (
    <ComingSoon
      title="Help Centre"
      description="Find answers, guides, and a direct line to the conference team."
      icon={LifeBuoy}
      backHref="/dashboard"
      backLabel="Back to dashboard"
      points={[
        "Searchable knowledge base and step-by-step guides",
        "Live chat with the conference secretariat",
        "Raise and track support tickets",
        "Quick links to payments, bookings, and travel",
      ]}
    />
  );
}
