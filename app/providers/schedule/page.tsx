"use client";

import { useState } from "react";
import { CalendarDays, Users, BedDouble, UtensilsCrossed, Mic, LogOut } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PROVIDER_SCHEDULE, providerSummary } from "@/lib/data/providers";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

const KIND_STYLE = {
  Arrival: { icon: Users, tone: "bg-brand-50 text-brand-600" },
  Service: { icon: UtensilsCrossed, tone: "bg-green-50 text-green-600" },
  Session: { icon: Mic, tone: "bg-navy-100 text-navy-700" },
  Departure: { icon: LogOut, tone: "bg-orange-50 text-orange-600" },
} as const;

export default function ProviderSchedulePage() {
  const days = [...new Set(PROVIDER_SCHEDULE.map((s) => s.day))];
  const [day, setDay] = useState(days[0]);
  const summary = providerSummary();

  const entries = PROVIDER_SCHEDULE.filter((s) => s.day === day);

  return (
    <div>
      <PageHeader
        title="Conference schedule"
        description={`Your service windows across ${CONFERENCE.dateLabel}. Session times are when guests are in the hall — plan servicing around them.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <BedDouble className="size-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-navy-900">
            {summary.roomsAllocated}
            <span className="text-base font-semibold text-navy-400"> / {summary.roomsTotal}</span>
          </p>
          <p className="text-sm text-navy-500">Rooms allocated to the conference</p>
        </Card>
        <Card className="p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <CalendarDays className="size-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-navy-900">{days.length}</p>
          <p className="text-sm text-navy-500">Conference days</p>
        </Card>
        <Card className="p-5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
            <UtensilsCrossed className="size-5" />
          </span>
          <p className="mt-3 text-2xl font-extrabold text-navy-900">
            {PROVIDER_SCHEDULE.filter((s) => s.kind === "Service").length}
          </p>
          <p className="text-sm text-navy-500">Service windows</p>
        </Card>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {days.map((d) => (
          <button
            key={d}
            onClick={() => setDay(d)}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors",
              day === d ? "bg-brand-500 text-white" : "bg-navy-50 text-navy-600 hover:bg-navy-100",
            )}
          >
            {d}
          </button>
        ))}
      </div>

      <Card className="mt-4 p-0">
        <ul className="divide-y divide-navy-50">
          {entries.map((e) => {
            const style = KIND_STYLE[e.kind];
            const Icon = style.icon;
            return (
              <li key={e.id} className="flex flex-wrap items-start gap-4 p-5">
                <span className="w-14 shrink-0 font-mono text-sm font-bold text-navy-900">
                  {e.time}
                </span>
                <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", style.tone)}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-48 flex-1">
                  <p className="font-bold text-navy-900">{e.title}</p>
                  <p className="text-sm text-navy-500">{e.detail}</p>
                </div>
                <Badge tone={e.kind === "Session" ? "navy" : e.kind === "Service" ? "green" : "brand"}>
                  {e.kind}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>

      <p className="mt-6 text-xs text-navy-400">
        Times are provisional until the final head counts are issued two days
        before the conference.
      </p>
    </div>
  );
}
