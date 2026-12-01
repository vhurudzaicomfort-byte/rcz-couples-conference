"use client";

import { UtensilsCrossed, Download, ShieldAlert, Users } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  MEAL_PERIODS,
  DIETARY_TALLY,
  ATTENDING_HEADS,
} from "@/lib/data/operations";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

export default function AdminMealsPage() {
  const served = MEAL_PERIODS.filter((m) => m.redeemed > 0);
  const totalEntitled = MEAL_PERIODS.reduce((s, m) => s + m.entitled, 0);
  const totalRedeemed = MEAL_PERIODS.reduce((s, m) => s + m.redeemed, 0);
  const specialDiets = DIETARY_TALLY.filter(
    (d) => d.requirement !== "No restrictions",
  );
  const specialHeads = specialDiets.reduce((s, d) => s + d.heads, 0);

  return (
    <div>
      <PageHeader
        title="Meals & catering"
        description="Head counts per service, live redemption against entitlement, and the dietary requirements the kitchen needs."
        actions={
          <Button variant="outline" size="sm">
            <Download className="size-4" /> Export kitchen sheet
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Heads attending" value={ATTENDING_HEADS} hint="Two per couple" />
        <Stat label="Services" value={MEAL_PERIODS.length} hint={`Across ${CONFERENCE.dayCount} days`} />
        <Stat
          label="Meals served"
          value={totalRedeemed}
          hint={`of ${totalEntitled} entitlements`}
          tone="green"
        />
        <Stat
          label="Special diets"
          value={specialHeads}
          hint="Require a tailored plate"
          tone="orange"
        />
      </div>

      {/* Service board */}
      <Card className="mt-6 p-0">
        <div className="border-b border-navy-100 p-5">
          <h2 className="text-lg font-bold text-navy-900">Service board</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Each entitlement may be redeemed once per person per service.
          </p>
        </div>
        <ul className="divide-y divide-navy-50">
          {MEAL_PERIODS.map((m) => {
            const pct = m.entitled
              ? Math.round((m.redeemed / m.entitled) * 100)
              : 0;
            const upcoming = m.redeemed === 0;
            return (
              <li key={m.id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <UtensilsCrossed className="size-5" />
                </div>
                <div className="min-w-44 flex-1">
                  <p className="font-bold text-navy-900">
                    {m.service}
                    <span className="ml-2 text-sm font-semibold text-navy-400">
                      {m.servesAt}
                    </span>
                  </p>
                  <p className="text-sm text-navy-500">
                    {m.day} · {m.date}
                  </p>
                </div>
                <div className="w-full sm:w-56">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-navy-800">
                      {m.redeemed} / {m.entitled}
                    </span>
                    <span className="text-navy-400">{pct}%</span>
                  </div>
                  <Progress
                    value={pct}
                    tone={upcoming ? "navy" : "green"}
                    className="mt-1.5"
                  />
                </div>
                <Badge tone={upcoming ? "neutral" : "green"}>
                  {upcoming ? "Upcoming" : "Served"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Dietary */}
        <Card className="p-0">
          <div className="border-b border-navy-100 p-5">
            <h2 className="text-lg font-bold text-navy-900">
              Dietary requirements
            </h2>
            <p className="mt-0.5 text-sm text-navy-500">
              Requirements only — the kitchen never receives the underlying
              medical reason.
            </p>
          </div>
          <ul className="divide-y divide-navy-50">
            {DIETARY_TALLY.map((d) => (
              <li
                key={d.requirement}
                className="flex items-center justify-between p-4"
              >
                <div className="flex items-center gap-2.5">
                  {d.severity === "Allergy" && (
                    <ShieldAlert className="size-4 text-orange-600" />
                  )}
                  <span className="font-semibold text-navy-800">
                    {d.requirement}
                  </span>
                  {d.severity === "Allergy" && (
                    <Badge tone="orange">Allergy</Badge>
                  )}
                </div>
                <span className="flex items-center gap-1.5 text-sm font-bold text-navy-900">
                  <Users className="size-3.5 text-navy-400" />
                  {d.heads}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Forecast */}
        <Card className="p-5">
          <h2 className="text-lg font-bold text-navy-900">Kitchen forecast</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Counts issued to the caterer ahead of each service.
          </p>
          <div className="mt-5 space-y-4">
            {[
              { when: "T-14 days", note: "Provisional count issued", count: ATTENDING_HEADS },
              { when: "T-7 days", note: "Confirmed count issued", count: ATTENDING_HEADS },
              { when: "T-2 days", note: "Final count with dietary split", count: ATTENDING_HEADS },
              { when: "On the day", note: "Live count from check-in scans", count: served.length ? served[0].redeemed : 0 },
            ].map((f) => (
              <div
                key={f.when}
                className="flex items-center justify-between border-b border-navy-50 pb-3 last:border-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-bold text-navy-800">{f.when}</p>
                  <p className="text-xs text-navy-500">{f.note}</p>
                </div>
                <span className="text-lg font-extrabold text-navy-900">
                  {f.count}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: number;
  hint: string;
  tone?: "navy" | "green" | "orange";
}) {
  const toneMap = {
    navy: "text-navy-900",
    green: "text-green-700",
    orange: "text-orange-600",
  };
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-navy-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold", toneMap[tone])}>
        {value}
      </p>
      <p className="mt-0.5 text-sm text-navy-400">{hint}</p>
    </Card>
  );
}
