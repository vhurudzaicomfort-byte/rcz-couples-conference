import { Settings } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "System Settings" };

export default function AdminSettingsPage() {
  return (
    <ComingSoon
      title="System Settings"
      description="Configure conference details, pricing, and platform preferences."
      icon={Settings}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Conference dates, capacity, and pricing controls",
        "Registration windows and instalment rules",
        "Branding, email sender, and localisation",
        "Integrations and API access",
      ]}
    />
  );
}
