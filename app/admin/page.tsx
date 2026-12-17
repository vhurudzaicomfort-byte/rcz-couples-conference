"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Wallet,
  CircleDollarSign,
  UserCheck,
  RefreshCw,
  Plus,
  Inbox,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, usd } from "@/lib/utils";

/**
 * The conference, in real numbers.
 *
 * This page previously rendered a fixture: 386 registrations, $210,420 of
 * revenue, a rising chart and a feed of invented activity, against a
 * database holding one booking. It read as authoritative, which is exactly
 * what made it dangerous — a treasurer could have quoted it to a board in
 * good faith.
 *
 * Everything below now comes from /api/admin/overview, which reads the same
 * tables as the finance queue, so the two screens cannot disagree. Where
 * there is no data yet, the page says so.
 */

type Overview = {
  kpis: {
    registrations: number;
    collectedUSD: number;
    outstandingUSD: number;
    checkedIn: number;
  };
  capacity: { registered: number; capacity: number };
  status: { verified: number; pending: number; partPaid: number };
  registrationsByDay: { day: string; count: number }[];
  occupancy: { label: string; value: number }[];
  activity: { kind: string; label: string; detail: string; at: string }[];
};

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminOverview() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview");
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Could not load the overview.");
      } else {
        setData(await res.json());
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const cap = data?.capacity;
  const capacityPct =
    cap && cap.capacity > 0 ? (cap.registered / cap.capacity) * 100 : 0;
  const empty = !loading && !error && data?.kpis.registrations === 0;

  return (
    <div>
      <PageHeader
        title="Conference overview"
        description="Registrations, money collected and activity — read live from the conference database."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void load()}>
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              Refresh
            </Button>
            <Link
              href="/register"
              className={buttonVariants({ variant: "brand", size: "sm" })}
            >
              <Plus className="size-4" /> Add registration
            </Link>
          </>
        }
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Registrations"
          value={data?.kpis.registrations ?? 0}
          unit="couples"
          icon={Users}
          tone="brand"
        />
        <StatCard
          label="Collected"
          value={data?.kpis.collectedUSD ?? 0}
          currency
          icon={Wallet}
          tone="green"
        />
        <StatCard
          label="Outstanding"
          value={data?.kpis.outstandingUSD ?? 0}
          currency
          icon={CircleDollarSign}
          tone="orange"
        />
        <StatCard
          label="Checked in"
          value={data?.kpis.checkedIn ?? 0}
          unit="couples"
          icon={UserCheck}
          tone="navy"
        />
      </div>

      {empty ? (
        <Card className="mt-4 p-12 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
            <Inbox className="size-7" />
          </span>
          <p className="mt-4 font-bold text-navy-900">No registrations yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-navy-500">
            Charts and activity appear here as couples register. Nothing on
            this page is sample data — an empty conference reads as empty.
          </p>
        </Card>
      ) : (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <Card className="p-5">
              <h3 className="font-bold text-navy-900">Registrations over time</h3>
              <p className="text-sm text-navy-500">Couples registered per day</p>
              <ul className="mt-4 space-y-2">
                {data?.registrationsByDay.map((d) => (
                  <li key={d.day} className="flex items-center gap-3 text-sm">
                    <span className="w-24 shrink-0 text-navy-500">{d.day}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-navy-100">
                      <span
                        className="block h-full rounded-full bg-brand-500"
                        style={{
                          width: `${Math.min(100, (d.count / Math.max(1, data.kpis.registrations)) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="w-8 text-right font-bold text-navy-900">
                      {d.count}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-navy-900">Capacity</h3>
                <Badge tone={capacityPct > 90 ? "orange" : "green"}>
                  {Math.round(capacityPct)}% full
                </Badge>
              </div>
              <p className="mt-4 text-4xl font-extrabold text-navy-900">
                {cap?.registered ?? 0}
                <span className="text-lg font-semibold text-navy-400">
                  {" "}
                  / {cap?.capacity ?? 0}
                </span>
              </p>
              <p className="text-sm text-navy-500">couples registered</p>
              <Progress value={capacityPct} className="mt-4" tone="brand" />
              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-navy-100 pt-4">
                <div>
                  <p className="text-xs font-semibold text-navy-400">Confirmed</p>
                  <p className="text-lg font-extrabold text-green-600">
                    {data?.status.verified ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-navy-400">Part-paid</p>
                  <p className="text-lg font-extrabold text-orange-600">
                    {data?.status.partPaid ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-navy-400">Awaiting</p>
                  <p className="text-lg font-extrabold text-navy-700">
                    {data?.status.pending ?? 0}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h3 className="font-bold text-navy-900">Accommodation chosen</h3>
              <p className="text-sm text-navy-500">
                What couples selected when registering
              </p>
              <ul className="mt-4 space-y-2.5">
                {data?.occupancy.map((o) => (
                  <li
                    key={o.label}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-navy-600">{o.label}</span>
                    <span className="font-bold text-navy-900">{o.value}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-5">
              <h3 className="font-bold text-navy-900">Recent activity</h3>
              <p className="text-sm text-navy-500">Registrations and enquiries</p>
              <ul className="mt-4 space-y-3">
                {data?.activity.map((a, i) => (
                  <li key={`${a.detail}-${i}`} className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        a.kind === "registration"
                          ? "bg-green-500"
                          : "bg-brand-500",
                      )}
                    />
                    <span className="min-w-0 flex-1 text-sm">
                      <span className="font-semibold text-navy-900">
                        {a.label}
                      </span>{" "}
                      <span className="text-navy-500">{a.detail}</span>
                    </span>
                    <span className="shrink-0 text-xs text-navy-400">
                      {when(a.at)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <p className="mt-4 text-center text-xs text-navy-400">
            Expected income is {usd(data ? data.kpis.collectedUSD + data.kpis.outstandingUSD : 0)} across{" "}
            {data?.kpis.registrations ?? 0} registrations.
          </p>
        </>
      )}
    </div>
  );
}
