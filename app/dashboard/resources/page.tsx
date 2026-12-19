"use client";

import { PageHeader } from "@/components/app/page-header";
import { GuideList } from "@/components/app/guide-player";
import { guidesFor } from "@/lib/guides";

export default function PortalResourcesPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Help & guides"
        description="Short videos showing how to use your account. Nothing here assumes you have used an online portal before."
      />
      <GuideList guides={guidesFor("attendee")} />
    </div>
  );
}
