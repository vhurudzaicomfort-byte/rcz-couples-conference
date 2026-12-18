"use client";

import { Award, Loader2, AlertCircle, Printer } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { NotYet } from "@/components/app/not-yet";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Certificate } from "@/components/credentials/certificate";
import { usePortal } from "@/lib/use-portal";
import { CONFERENCE } from "@/lib/conference";

/**
 * Certificates of attendance.
 *
 * Only available once the conference has actually taken place — a
 * certificate issued beforehand would certify attendance at something
 * nobody has attended. Before then the page says so, rather than showing a
 * sample that looks issued.
 */
export default function CertificatesPage() {
  const { data, loading, error } = usePortal();
  const over = new Date() > new Date(CONFERENCE.endDate);

  if (!over) {
    return (
      <div>
        <PageHeader
          title="Certificates"
          description="Your certificate of attendance."
        />
        <NotYet
          icon={Award}
          title="Issued after the conference"
          body="Certificates of attendance are issued once the conference has taken place and attendance is confirmed. Yours will appear here, ready to print."
          when={`Available after ${CONFERENCE.dateLabel}`}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Certificates"
        description="A4 landscape, at true print scale. Print and have the chair and secretary couples sign above their names."
        actions={
          data ? (
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" /> Print
            </Button>
          ) : null
        }
      />

      <style>{`@page { size: A4 landscape; margin: 0; }`}</style>

      {error ? (
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : data ? (
        <div className="credential-sheet space-y-6 overflow-x-auto">
          {[data.couple.s1Name, data.couple.s2Name].map((name, i) => (
            <Certificate
              key={i}
              recipient={name}
              partner={i === 0 ? data.couple.s2Name : data.couple.s1Name}
              congregation={data.couple.congregation}
              reference={`${data.ref}-S${i + 1}`}
              issuedOn={new Date().toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
