"use client";

import { useState } from "react";
import { Award, Printer, Lock, Clock3 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Certificate } from "@/components/credentials/certificate";
import { certificatesFor } from "@/lib/data/content";
import { DEMO_COUPLE } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";
import { deriveCredentialCode } from "@/lib/credentials";
import { cn } from "@/lib/utils";

export default function CertificatesPage() {
  const names = DEMO_COUPLE.spouses.map((s) => s.name);
  const certificates = certificatesFor(names);
  const available = certificates.filter((c) => c.status === "Available");
  const [preview, setPreview] = useState(true);

  return (
    <div>
      <div className="print-hide">
        <PageHeader
          title="Certificates"
          description="Issued per person, so each spouse receives their own. Print at home on A4, landscape."
          actions={
            <Button
              variant="brand"
              size="sm"
              onClick={() => window.print()}
              disabled={!preview}
            >
              <Printer className="size-4" /> Print certificates
            </Button>
          }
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
              </Card>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-900">Preview</h2>
          <Button variant="outline" size="sm" onClick={() => setPreview((v) => !v)}>
            {preview ? "Hide" : "Show"} preview
          </Button>
        </div>
        <p className="mt-1 text-sm text-navy-500">
          A4 landscape, at true print scale. Certificates of attendance are
          issued after the conference once attendance is confirmed. Print them
          and have the chair and secretary couples sign above their names.
        </p>
      </div>

      <style>{`@page { size: A4 landscape; margin: 0; }`}</style>

      {preview && (
        <div className="credential-sheet mt-4 overflow-x-auto">
          {names.map((n, i) => (
            <Certificate
              key={n}
              recipient={n}
              partner={names[(i + 1) % names.length]}
              congregation={DEMO_COUPLE.church}
              reference={deriveCredentialCode(
                DEMO_COUPLE.coupleId,
                i === 0 ? "s1" : "s2",
              )}
              issuedOn={CONFERENCE.dateLabel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
