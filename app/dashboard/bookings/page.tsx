"use client";

import { Bed, Loader2, AlertCircle, Bus, CheckCircle2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePortal } from "@/lib/use-portal";
import { CONFERENCE, ENQUIRY_EMAIL } from "@/lib/conference";

/**
 * Accommodation and transport, as recorded for this couple.
 *
 * A room is only shown once it has actually been allocated. The previous
 * fixture always showed a room number, which on a live site is a couple
 * arriving at a resort and asking for a room nobody assigned them.
 */
export default function BookingsPage() {
  const { data, loading, error } = usePortal();

  return (
    <div>
      <PageHeader
        title="Accommodation and travel"
        description={`What is arranged for you at ${CONFERENCE.venue}.`}
      />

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
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Bed className="size-5" />
              </span>
              <h2 className="font-bold text-navy-900">Accommodation</h2>
            </div>

            <p className="mt-4 text-sm text-navy-500">What you chose</p>
            <p className="font-semibold text-navy-900">
              {data.couple.accommodation || "Not stated"}
            </p>

            <div className="mt-6 border-t border-navy-100 pt-5">
              {data.room ? (
                <>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-green-600" />
                    <p className="text-sm font-semibold text-navy-800">
                      Your room is allocated
                    </p>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-navy-900">
                    {data.room.roomNumber}
                  </p>
                  <p className="mt-1 text-sm text-navy-500">
                    {data.room.venue}
                    {data.room.roomType ? ` · ${data.room.roomType}` : ""}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-navy-800">
                    No room allocated yet
                  </p>
                  <p className="mt-1.5 text-sm text-navy-500">
                    {data.money.fullySettled
                      ? "Your payment is settled, so a room will be allocated before the conference and will appear here."
                      : "Rooms are allocated once the conference fee is paid in full."}
                  </p>
                </>
              )}
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Bus className="size-5" />
              </span>
              <h2 className="font-bold text-navy-900">Travel</h2>
            </div>

            <p className="mt-4 text-sm text-navy-500">What you chose</p>
            <p className="font-semibold text-navy-900">
              {data.couple.transport || "Not stated"}
            </p>

            <div className="mt-6 border-t border-navy-100 pt-5">
              <Badge tone="navy">{CONFERENCE.dateLabel}</Badge>
              <p className="mt-3 text-sm text-navy-500">
                {CONFERENCE.venue}, {CONFERENCE.venueRegion}
              </p>
              <p className="mt-3 text-sm text-navy-500">
                Travel arrangements are confirmed nearer the time. Anything to
                change? Email{" "}
                <a
                  href={`mailto:${ENQUIRY_EMAIL}?subject=${encodeURIComponent(`Travel — ${data.ref}`)}`}
                  className="font-semibold text-brand-700 underline underline-offset-2"
                >
                  {ENQUIRY_EMAIL}
                </a>
                .
              </p>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
