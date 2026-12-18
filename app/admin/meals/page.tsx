"use client";

import { Utensils } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Meal services.
 *
 * There is no meal service table yet, so there is nothing real to show.
 * The fixture this replaces listed head counts per sitting, which a
 * caterer could have ordered food against.
 */
export default function MealsPage() {
  return (
    <div>
      <PageHeader
        title="Meals"
        description="Catering across the three days."
      />
      <NotYet
        icon={Utensils}
        title="Meal services are not set up yet"
        body="Once the catering plan is agreed with the venue and sittings are recorded, head counts and dietary requirements will be reported here — drawn from what couples actually told us at registration."
        when="Needed before the conference"
      />
    </div>
  );
}
