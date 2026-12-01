"use client";

import { Award, Download, Lock, Clock3 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { certificatesFor } from "@/lib/data/content";
import { DEMO_COUPLE } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

export default function CertificatesPage() {
  const certificates = certificatesFor(DEMO_COUPLE.spouses.map((s) => s.name));
  const available = certificates.filter((c) => c.status === "Available");

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="Certificates are issued per person, so each spouse receives their own."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Certificates</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{certificates.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Ready now</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{available.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Conference</p>
          <p className="mt-2 text-lg font-extrabold text-navy-900">{CONFERENCE.dateLabel}</p>
        </Card>
      </div>

      <div className="mt-6 space-y-3">
        {certificates.map((c) => {
          const ready = c.status === "Available";
          return (
            <Card key={c.id} className="flex flex-wrap items-center gap-4 p-5">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  ready ? "bg-green-50 text-green-600" : "bg-navy-100 text-navy-400",
                )}
              >
                {ready ? <Award className="size-5" /> : <Lock className="size-5" />}
              </span>

              <div className="min-w-48 flex-1">
                <p className="font-bold text-navy-900">{c.title}</p>
                <p className="text-sm text-navy-500">{c.issuedTo}</p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-navy-400">
                  <Clock3 className="size-3.5" />
                  {c.requirement}
                </p>
              </div>

              <Badge tone={ready ? "green" : "orange"}>{c.status}</Badge>

              <Button variant={ready ? "brand" : "outline"} size="sm" disabled={!ready}>
                <Download className="size-4" />
                {ready ? "Download PDF" : "Not yet"}
              </Button>
            </Card>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-navy-400">
        Participation certificates are issued after the conference, once
        attendance has been confirmed from the check-in scans.
      </p>
    </div>
  );
}
