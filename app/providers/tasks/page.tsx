import { ClipboardList } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Tasks" };

export default function ProviderTasksPage() {
  return (
    <ComingSoon
      title="Tasks"
      description="Track your deliverables and deadlines for the conference."
      icon={ClipboardList}
      backHref="/providers"
      backLabel="Back to provider portal"
      points={[
        "Assigned tasks with due dates and priorities",
        "Status updates and completion tracking",
        "Attach documents and photos as proof of delivery",
        "Automated reminders from the secretariat",
      ]}
    />
  );
}
