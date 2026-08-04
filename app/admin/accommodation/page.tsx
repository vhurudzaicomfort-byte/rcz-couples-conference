import { BedDouble } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Accommodation" };

export default function AdminAccommodationPage() {
  return (
    <ComingSoon
      title="Accommodation"
      description="Manage room inventory, allocations, and lodge partnerships."
      icon={BedDouble}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Live occupancy across all partner lodges",
        "Automated room allocation and rooming lists",
        "Upgrade requests and special arrangements",
        "Check-in and check-out coordination",
      ]}
    />
  );
}
