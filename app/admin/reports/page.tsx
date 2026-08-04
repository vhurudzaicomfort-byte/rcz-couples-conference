import { FileBarChart } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Reports" };

export default function AdminReportsPage() {
  return (
    <ComingSoon
      title="Reports"
      description="Generate and schedule operational and financial reports."
      icon={FileBarChart}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Registration, revenue, and attendance reports",
        "Scheduled email delivery to stakeholders",
        "Export to PDF, Excel, and CSV",
        "Custom report templates and filters",
      ]}
    />
  );
}
