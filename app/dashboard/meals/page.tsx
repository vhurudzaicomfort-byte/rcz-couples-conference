"use client";

import { Utensils } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Meals.
 *
 * This screen was built against a fixture before the machinery behind it
 * existed. On a live site that fixture read as a real record, so it is
 * replaced by a plain statement that the thing is not ready yet.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Meals" description="Your meals at the conference" />
      <NotYet
        icon={Utensils}
        title="Meal services"
        body="The catering plan for the three days is still being set with the venue. Once it is, your meals and any dietary needs you told us about will show here."
        when="Published before the conference"
      />
    </div>
  );
}
