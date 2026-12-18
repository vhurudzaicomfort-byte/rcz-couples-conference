"use client";

import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Schedule.
 *
 * The service provider module has no backend. Its screens were drawing
 * fixtures of invented suppliers, tasks and invoices, which on a live site
 * is a supplier reading work orders nobody issued.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Schedule" description="Your call times and delivery windows" />
      <NotYet
        icon={CalendarDays}
        title="The service provider portal is not open yet"
        body="Once suppliers are appointed and call times are agreed, your schedule will appear here."
        when="Opens when suppliers are appointed"
      />
    </div>
  );
}
