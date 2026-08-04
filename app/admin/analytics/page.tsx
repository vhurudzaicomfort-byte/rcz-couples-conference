import { BarChart3 } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Analytics" };

export default function AdminAnalyticsPage() {
  return (
    <ComingSoon
      title="Analytics"
      description="Deep-dive dashboards across registrations, revenue, and engagement."
      icon={BarChart3}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Cohort and funnel analysis for registrations",
        "Revenue forecasting and payment velocity",
        "Regional and church-level breakdowns",
        "Exportable custom report builder",
      ]}
    />
  );
}
