import { UtensilsCrossed } from "lucide-react";
import { ComingSoon } from "@/components/app/coming-soon";

export const metadata = { title: "Meals & Catering" };

export default function AdminMealsPage() {
  return (
    <ComingSoon
      title="Meals & Catering"
      description="Plan menus, track dietary requirements, and coordinate catering."
      icon={UtensilsCrossed}
      backHref="/admin"
      backLabel="Back to admin"
      points={[
        "Daily headcounts by meal and dietary plan",
        "Menu planning and catering brief generation",
        "Allergen and special-diet tracking",
        "Catering partner coordination and reporting",
      ]}
    />
  );
}
