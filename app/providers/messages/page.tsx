"use client";

import { MessageSquare } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Messages.
 *
 * The service provider module has no backend. Its screens were drawing
 * fixtures of invented suppliers, tasks and invoices, which on a live site
 * is a supplier reading work orders nobody issued.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Messages" description="Conversations with the conference team" />
      <NotYet
        icon={MessageSquare}
        title="The service provider portal is not open yet"
        body="Messages between suppliers and the organising committee will appear here once the portal opens."
        when="Opens when suppliers are appointed"
      />
    </div>
  );
}
