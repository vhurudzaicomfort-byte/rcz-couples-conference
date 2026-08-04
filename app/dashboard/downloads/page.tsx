import { Download } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Downloads" };

export default function DownloadsPage() {
  return (
    <ComingSoon
      title="Downloads"
      description="Access your conference kit, workbooks, and digital resources."
      icon={Download}
      backHref="/dashboard"
      backLabel="Back to dashboard"
      points={[
        "Printable workbooks for every session track",
        "Devotional guides and reflection journals",
        "Conference programme and venue maps",
        "Bonus resources from featured speakers",
      ]}
    />
  );
}
