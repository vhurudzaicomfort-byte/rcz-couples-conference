"use client";

import { PageHeader } from "@/components/app/page-header";
import { GuideList } from "@/components/app/guide-player";
import { guidesFor } from "@/lib/guides";

export default function AdminResourcesPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Resources"
        description="Training for the committee. Watch here, or download the slides to take into a meeting."
      />
      <GuideList guides={guidesFor("admin")} />
    </div>
  );
}
