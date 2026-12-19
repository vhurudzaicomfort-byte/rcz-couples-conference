"use client";

import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useState } from "react";
import { Ticket, Loader2, AlertCircle, Printer } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePortal } from "@/lib/use-portal";
import { CONFERENCE } from "@/lib/conference";
import {
  clearOfflineTicket,
  readOfflineTicket,
  saveOfflineTicket,
  type OfflineTicket,
} from "@/lib/offline-ticket";

/**
 * The couple's conference tickets.
 *
 * Issued one per spouse, and only once the treasurer has verified payment
 * in full — so an unpaid couple sees why there is nothing here rather than
 * a ticket that would be turned away at the gate.
 */
export default function TicketPage() {
  const { data, loading, error } = usePortal();

  /* The copy held on this device. Written whenever the real thing loads,
     read when the network is gone. Nothing but the ticket is kept — see
     lib/offline-ticket.ts for what is deliberately left out. */
  const [offline, setOffline] = useState<OfflineTicket | null>(null);

  useEffect(() => {
    setOffline(readOfflineTicket());
  }, []);

  useEffect(() => {
    if (data) {
      const saved = saveOfflineTicket(data);
      if (saved) setOffline(saved);
      // Tickets withdrawn or never issued: do not leave a stale copy that
      // would be turned away at the gate.
      else clearOfflineTicket();
    }
  }, [data]);

  // Only stand in when the server could not be reached AND a copy exists.
  // A real error from a reachable server still shows the error.
  const usingOffline = !data && !loading && Boolean(offline);

  return (
    <div>
      <PageHeader
        title="Your tickets"
        description="One per spouse. Show the code at registration — on your phone or printed."
        actions={
          data && data.tickets.length > 0 ? (
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" /> Print
            </Button>
          ) : null
        }
      />

      {usingOffline && offline ? (
        <OfflineTickets ticket={offline} />
      ) : error ? (
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : data && data.tickets.length === 0 ? (
        <Card className="px-6 py-14 text-center">
          <Ticket className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">
            Your tickets are not issued yet
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-navy-500">
            Tickets are issued once the treasurer has verified your payment in
            full. You have paid{" "}
            <strong className="text-navy-700">
              ${data.money.paidUSD.toFixed(2)}
            </strong>{" "}
            of ${data.money.totalUSD.toFixed(2)}
            {data.money.balanceUSD > 0 ? (
              <>
                {" "}
                — ${data.money.balanceUSD.toFixed(2)} outstanding.
              </>
            ) : (
              <> — your payment is with the treasurer now.</>
            )}
          </p>
        </Card>
      ) : data ? (
        <div className="grid gap-5 sm:grid-cols-2">
          {data.tickets.map((t, i) => {
            const name = t.personRef === "S1" ? data.couple.s1Name : data.couple.s2Name;
            return (
              <Card key={t.code} className="credential-item overflow-hidden p-0">
                <div className="theme-fixed bg-navy-900 px-6 py-4 text-white">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
                    {CONFERENCE.host}
                  </p>
                  <p className="mt-0.5 text-sm font-bold">
                    Annual Couples Conference {CONFERENCE.edition}
                  </p>
                </div>

                <div className="flex flex-col items-center px-6 py-7">
                  <div className="rounded-2xl bg-white p-3 ring-1 ring-navy-100">
                    <QRCodeCanvas value={t.code} size={148} level="M" includeMargin={false} />
                  </div>
                  <p className="mt-4 text-lg font-extrabold text-navy-900">
                    {name || `Spouse ${i + 1}`}
                  </p>
                  <p className="mt-0.5 text-sm text-navy-500">
                    {data.couple.congregation}
                  </p>
                  <p className="mt-4 font-mono text-sm font-semibold tracking-wider text-navy-700">
                    {t.code}
                  </p>
                  <p className="mt-3 text-center text-xs text-navy-400">
                    {CONFERENCE.dateLabel} · {CONFERENCE.venue}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

    </div>
  );
}

/**
 * The saved copy, rendered when the server cannot be reached.
 *
 * Shown without comment: the codes, names and dates do not change, so an
 * offline copy is identical to the live one and a notice explaining that
 * would be noise on the screen someone is holding up at the gate. The copy
 * is still wiped on sign-out.
 */
function OfflineTickets({ ticket }: { ticket: OfflineTicket }) {
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2">
        {ticket.tickets.map((t, i) => {
          const name = t.personRef === "S1" ? ticket.s1Name : ticket.s2Name;
          return (
            <Card key={t.code} className="credential-item overflow-hidden p-0">
              <div className="theme-fixed bg-navy-900 px-6 py-4 text-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-300">
                  {CONFERENCE.host}
                </p>
                <p className="mt-0.5 text-sm font-bold">
                  Annual Couples Conference {CONFERENCE.edition}
                </p>
              </div>
              <div className="flex flex-col items-center px-6 py-7">
                <div className="rounded-2xl bg-white p-3 ring-1 ring-navy-100">
                  <QRCodeCanvas value={t.code} size={148} level="M" includeMargin={false} />
                </div>
                <p className="mt-4 text-lg font-extrabold text-navy-900">
                  {name || `Spouse ${i + 1}`}
                </p>
                <p className="mt-4 font-mono text-sm font-semibold tracking-wider text-navy-700">
                  {t.code}
                </p>
                <p className="mt-3 text-center text-xs text-navy-400">
                  {CONFERENCE.dateLabel} · {CONFERENCE.venue}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

    </div>
  );
}
