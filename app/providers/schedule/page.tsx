import { CalendarDays } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Schedule" };

export default function ProviderSchedulePage() {
  return (
    <ComingSoon
      title="Schedule"
      description="View your service windows and coordination timeline."
      icon={CalendarDays}
      backHref="/providers"
      backLabel="Back to provider portal"
      points={[
        "Day-by-day service windows and call times",
        "Set-up, service, and tear-down slots",
        "Sync with your team calendar",
        "Live change notifications from operations",
      ]}
    />
  );
}
