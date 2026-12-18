"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertCircle, TrendingUp, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { usd } from "@/lib/utils";
import { CONFERENCE } from "@/lib/conference";

/**
 * Analytics, from the conference database.
 *
 * This replaced a fixture reporting hundreds of registrations and six
 * figures of revenue against a database holding a handful. Charts are drawn
 * from the rows that exist; where there are none, the chart says so rather
 * than drawing a line through invented points.
 */
type Overview = {
  kpis: { registrations: number; collectedUSD: number; outstandingUSD: number; checkedIn: number };
  capacity: { registered: number; capacity: number };
  status: { verified: number; pending: number; partPaid: number };
  registrationsByDay: { day: string; count: number }[];
  occupancy: { label: string; value: number }[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/overview");
        const b = await res.json().catch(() => null);
        if (!res.ok) setError(b?.error ?? "Could not load analytics.");
        else setData(b);
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const maxDay = Math.max(1, ...(data?.registrationsByDay.map((d) => d.count) ?? [1]));
  const totalOcc = (data?.occupancy ?? []).reduce((n, o) => n + o.value, 0);

  return (
    <div>
      <PageHeader
        title="Analytics"
        description={`Live figures for ${CONFERENCE.name} ${CONFERENCE.edition}.`}
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Registrations", value: String(data.kpis.registrations) },
              { label: "Collected", value: usd(data.kpis.collectedUSD) },
              { label: "Outstanding", value: usd(data.kpis.outstandingUSD) },
              { label: "Checked in", value: String(data.kpis.checkedIn) },
            ].map((k) => (
              <Card key={k.label} className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                  {k.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold text-navy-900">{k.value}</p>
              </Card>
            ))}
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="p-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="size-4 text-navy-400" />
                <h2 className="font-bold text-navy-900">Registrations by day</h2>
              </div>
              {data.registrationsByDay.length === 0 ? (
                <p className="py-10 text-center text-sm text-navy-500">
                  No registrations recorded yet.
                </p>
              ) : (
                <ul className="mt-5 space-y-3">
                  {data.registrationsByDay.map((d) => (
                    <li key={d.day} className="flex items-center gap-3">
                      <span className="w-24 shrink-0 text-xs text-navy-400">
                        {new Date(d.day).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                      <span className="h-5 flex-1 overflow-hidden rounded bg-navy-50">
                        <span
                          className="block h-full rounded bg-brand-500"
                          style={{ width: `${(d.count / maxDay) * 100}%` }}
                        />
                      </span>
                      <span className="w-8 shrink-0 text-right text-sm font-bold text-navy-900">
                        {d.count}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2">
                <BarChart3 className="size-4 text-navy-400" />
                <h2 className="font-bold text-navy-900">Accommodation chosen</h2>
              </div>
              {data.occupancy.length === 0 ? (
                <p className="py-10 text-center text-sm text-navy-500">
                  No registrations recorded yet.
                </p>
              ) : (
                <ul className="mt-5 space-y-4">
                  {data.occupancy.map((o) => (
                    <li key={o.label}>
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-sm font-semibold text-navy-800">
                          {o.label}
                        </span>
                        <span className="text-sm text-navy-500">
                          {o.value} ({Math.round((o.value / Math.max(1, totalOcc)) * 100)}%)
                        </span>
                      </div>
                      <Progress
                        value={(o.value / Math.max(1, totalOcc)) * 100}
                        tone="brand"
                        className="mt-1.5 h-1.5"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card className="mt-4 p-6">
            <h2 className="font-bold text-navy-900">Payment status</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {[
                { label: "Paid in full", value: data.status.verified, tone: "green" },
                { label: "Deposit paid", value: data.status.partPaid, tone: "orange" },
                { label: "Awaiting verification", value: data.status.pending, tone: "navy" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-navy-100 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                    {s.label}
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-navy-900">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </>
      ) : null}
    </div>
  );
}
