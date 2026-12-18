"use client";

import { Download } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Downloads.
 *
 * This screen was built against a fixture before the machinery behind it
 * existed. On a live site that fixture read as a real record, so it is
 * replaced by a plain statement that the thing is not ready yet.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Downloads" description="Documents and resources for your conference" />
      <NotYet
        icon={Download}
        title="No downloads yet"
        body="Joining instructions, the programme and the delegate pack are published here closer to the conference."
        when="Published before the conference"
      />
    </div>
  );
}
