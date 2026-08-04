"use client";

import { QRCodeSVG } from "qrcode.react";
import { Download, Share2, CalendarDays, MapPin, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Seal } from "@/components/brand/logo";
import { DEMO_COUPLE } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";

const ticketPayload = JSON.stringify({
  id: DEMO_COUPLE.coupleId,
  couple: DEMO_COUPLE.displayName,
  event: "RCZ-CC-2027",
  status: DEMO_COUPLE.status,
});

export default function TicketPage() {
  return (
    <div>
      <PageHeader
        title="QR Entry Ticket"
        description="Present this at check-in for fast, contactless entry. Both spouses are covered by one ticket."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Download className="size-4" /> Download
            </Button>
            <Button variant="brand" size="sm">
              <Share2 className="size-4" /> Share
            </Button>
          </>
        }
      />

      <div className="mx-auto max-w-md">
        <Card className="overflow-hidden border-0 p-0 shadow-lift">
          {/* Ticket header */}
          <div className="relative bg-gradient-to-br from-navy-900 to-navy-800 px-6 py-6 text-white">
            <div className="flex items-center gap-3">
              <Seal size={40} />
              <div>
                <p className="text-sm font-extrabold">RCZ International</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-300">
                  Couples Conference {CONFERENCE.year}
                </p>
              </div>
            </div>
            <Badge tone="green" className="absolute right-5 top-6 bg-green-500/15 text-green-300 ring-green-400/20">
              <CheckCircle2 className="size-3" /> {DEMO_COUPLE.status}
            </Badge>
          </div>

          {/* Perforation */}
          <div className="relative flex items-center justify-between bg-navy-800 px-2">
            <span className="-ml-4 size-8 rounded-full bg-canvas" />
            <div className="flex-1 border-t-2 border-dashed border-white/20" />
            <span className="-mr-4 size-8 rounded-full bg-canvas" />
          </div>

          {/* QR body */}
          <div className="flex flex-col items-center bg-white px-6 py-8">
            <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-soft">
              <QRCodeSVG
                value={ticketPayload}
                size={196}
                fgColor="#1a3459"
                level="M"
                marginSize={0}
              />
            </div>
            <p className="mt-4 font-mono text-sm font-bold tracking-[0.2em] text-navy-700">
              {DEMO_COUPLE.coupleId}
            </p>

            <div className="mt-6 w-full space-y-3 border-t border-navy-100 pt-5">
              <Row label="Couple" value={DEMO_COUPLE.displayName} />
              <Row label="Church" value={DEMO_COUPLE.church} />
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 size-4 text-brand-600" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-navy-400">Dates</p>
                    <p className="text-sm font-bold text-navy-900">{CONFERENCE.dateLabel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 text-brand-600" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase text-navy-400">Venue</p>
                    <p className="text-sm font-bold text-navy-900">{CONFERENCE.venue}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <p className="mt-4 text-center text-xs text-navy-400">
          This ticket is unique to your couple registration. Do not share the QR code publicly.
        </p>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[11px] font-semibold uppercase text-navy-400">{label}</span>
      <span className="text-sm font-bold text-navy-900">{value}</span>
    </div>
  );
}
