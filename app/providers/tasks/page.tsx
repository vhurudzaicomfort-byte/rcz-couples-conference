"use client";

import { ListChecks } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Tasks.
 *
 * The service provider module has no backend. Its screens were drawing
 * fixtures of invented suppliers, tasks and invoices, which on a live site
 * is a supplier reading work orders nobody issued.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Tasks" description="Work assigned to your team" />
      <NotYet
        icon={ListChecks}
        title="The service provider portal is not open yet"
        body="Tasks, schedules, messages and invoices for suppliers will live here. Nothing is assigned yet, so there is nothing to show."
        when="Opens when suppliers are appointed"
      />
    </div>
  );
}
