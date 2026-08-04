import { MessageSquare } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Communication Centre" };

export default function AdminCommunicationsPage() {
  return (
    <ComingSoon
      title="Communication Centre"
      description="Broadcast announcements across email, SMS, and in-app channels."
      icon={MessageSquare}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Segmented broadcasts by status, church, or region",
        "Email, SMS, and push notification templates",
        "Scheduled campaigns and delivery analytics",
        "Two-way messaging with attendees",
      ]}
    />
  );
}
