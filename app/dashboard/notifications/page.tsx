"use client";

import { Bell } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";

/**
 * Notifications.
 *
 * This screen was built against a fixture before the machinery behind it
 * existed. On a live site that fixture read as a real record, so it is
 * replaced by a plain statement that the thing is not ready yet.
 */
export default function Page() {
  return (
    <div>
      <PageHeader title="Notifications" description="Messages the conference has sent you" />
      <NotYet
        icon={Bell}
        title="No notifications yet"
        body="Confirmations, payment updates and reminders the conference sends you will be listed here."
      />
    </div>
  );
}
