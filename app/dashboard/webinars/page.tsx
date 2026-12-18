"use client";

import { Video } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Webinars.
 *
 * This screen was built against a fixture before the machinery behind it
 * existed. On a live site that fixture read as a real record, so it is
 * replaced by a plain statement that the thing is not ready yet.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Webinars" description="Online sessions for couples" />
      <NotYet
        icon={Video}
        title="No webinars scheduled"
        body="Paid online sessions are not open yet. When they are, you will be able to book and join them here."
        when="Coming soon"
      />
    </div>
  );
}
