"use client";

import { Receipt } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Invoices.
 *
 * The service provider module has no backend. Its screens were drawing
 * fixtures of invented suppliers, tasks and invoices, which on a live site
 * is a supplier reading work orders nobody issued.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Invoices" description="Your invoices and their status" />
      <NotYet
        icon={Receipt}
        title="The service provider portal is not open yet"
        body="Supplier invoices and payment status will appear here once suppliers are appointed."
        when="Opens when suppliers are appointed"
      />
    </div>
  );
}
