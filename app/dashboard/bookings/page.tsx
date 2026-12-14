"use client";

import { BedDouble, MapPin, Users, Info, Wallet } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  allocationState,
  ALLOCATION_COPY,
  roomFor,
  registrationById,
} from "@/lib/data/operations";
import { DEMO_COUPLE, DEMO_PAYMENTS } from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";
import { usd } from "@/lib/utils";

export default function BookingsPage() {
  // The signed-in couple, as the operations layer sees them.
  const reg =
    registrationById(DEMO_COUPLE.coupleId) ??
    registrationById("RCI-2027-0432")!;

  const state = allocationState(reg);
  const copy = ALLOCATION_COPY[state];
  const room = roomFor(reg.coupleId);
  const balance = reg.total - reg.paid;
  const paidPct = Math.round((reg.paid / reg.total) * 100);

  return (
    <div>
      <PageHeader
        title="Your booking"
        description={`${CONFERENCE.dateLabel} · ${CONFERENCE.venue}`}
      />

      {/* Accommodation */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <BedDouble className="size-5" />
            </span>
            <div>
              <h2 className="font-bold text-navy-900">Accommodation</h2>
              <p className="text-sm text-navy-500">{reg.accommodation}</p>
            </div>
          </div>
          <Badge tone={copy.tone}>{copy.label}</Badge>
        </div>

        <p className="mt-4 text-sm text-navy-600">{copy.detail}</p>

        {/* Room details, once allocated */}
        {state === "allocated" && room && (
          <div className="mt-5 grid gap-4 rounded-2xl border border-green-200 bg-green-50/50 p-5 sm:grid-cols-3">
            <Detail icon={MapPin} label="Venue" value={room.venue} />
            <Detail icon={BedDouble} label="Room" value={room.number} />
            <Detail icon={Users} label="Type" value={room.type} />
          </div>
        )}

        {/* The balance is what stands between them and a room */}
        {state === "awaiting_balance" && (
          <div className="mt-5 rounded-2xl border border-orange-200 bg-orange-50/60 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-navy-900">
                  {usd(balance)} outstanding
                </p>
                <p className="text-sm text-navy-600">
                  {usd(reg.paid)} of {usd(reg.total)} received
                </p>
              </div>
              <Link
                href="/dashboard/payments"
                className={buttonVariants({ variant: "brand", size: "sm" })}
              >
                <Wallet className="size-4" /> Settle balance
              </Link>
            </div>
            <Progress value={paidPct} tone="orange" className="mt-4" />
          </div>
        )}

        <p className="mt-5 flex items-start gap-2 text-xs text-navy-500">
          <Info className="mt-0.5 size-3.5 shrink-0 text-brand-600" />
          Rooms are allocated only once the registration fee is paid in full.
          A deposit secures your place at the conference, not a room.
        </p>
      </Card>

      {/* Payment summary */}
      <Card className="mt-5 p-6">
        <h2 className="font-bold text-navy-900">Payments</h2>
        <div className="mt-4 space-y-3">
          {DEMO_PAYMENTS.schedule.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between border-b border-navy-50 pb-3 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-semibold text-navy-800">{s.label}</p>
                <p className="text-xs text-navy-500">{s.date}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-navy-900">{usd(s.amount)}</p>
                <Badge tone={s.status === "Paid" ? "green" : "orange"}>
                  {s.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof BedDouble;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-green-600" />
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wider text-navy-400">
          {label}
        </p>
        <p className="text-sm font-bold text-navy-900">{value}</p>
      </div>
    </div>
  );
}
