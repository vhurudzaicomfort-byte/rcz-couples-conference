"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  QrCode,
  MapPin,
  ArrowRight,
  CalendarClock,
  BedDouble,
  CreditCard,
  Ticket,
  AlertCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgressRing } from "@/components/ui/progress";
import { Countdown } from "@/components/site/countdown";
import { buttonVariants } from "@/components/ui/button";
import { CONFERENCE } from "@/lib/conference";
import { cn, usd } from "@/lib/utils";

/**
 * The couple's own dashboard.
 *
 * This rendered a fixture until now, so every couple who signed in saw the
 * same invented booking — a stranger's name, an accommodation they had not
 * chosen and a payment they had never made. For someone who had just
 * transferred $200 that reads as the conference having lost their money.
 *
 * Everything is now their own record, scoped server-side to the session.
 */

type Me = {
  ref: string;
  status: string;
  couple: {
    displayName: string;
    s1Name: string;
    s2Name: string;
    email: string;
    congregation: string | null;
    accommodation: string | null;
  };
  money: {
    totalUSD: number;
    paidUSD: number;
    balanceUSD: number;
    fullySettled: boolean;
  };
  payments: {
    id: string;
    method: string;
    amountUSD: number;
    confirmedUSD: number | null;
    status: string;
    reference: string | null;
    submittedAt: string;
    rejectionReason: string | null;
  }[];
  tickets: { code: string; person: string }[];
  room: { venue: string; roomNumber: string; roomType: string | null } | null;
};

const STATUS_COPY: Record<string, string> = {
  PENDING: "Awaiting verification",
  PART_PAID: "Deposit received",
  VERIFIED: "Confirmed",
  CANCELLED: "Cancelled",
};

export default function DashboardHome() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/portal/me");
        if (!res.ok) {
          const body = await res.json().catch(() => null);
          setError(body?.error ?? "We could not load your registration.");
        } else {
          setMe(await res.json());
        }
      } catch {
        setError("We could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-navy-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="ml-2 text-sm">Loading your registration…</span>
      </div>
    );
  }

  if (error || !me) {
    return (
      <div>
        <PageHeader title="Your conference" description="" />
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-6 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            {error}{" "}
            <Link href="/help" className="font-bold underline">
              Contact the conference team
            </Link>{" "}
            and quote your name — your registration is safe, this is only the
            page failing to load it.
          </span>
        </Card>
      </div>
    );
  }

  const paidPct =
    me.money.totalUSD > 0
      ? Math.min(100, (me.money.paidUSD / me.money.totalUSD) * 100)
      : 0;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${me.couple.s1Name}`}
        description={`${STATUS_COPY[me.status] ?? me.status} · ${me.ref}`}
        actions={
          <>
            {me.tickets.length > 0 ? (
              <Link
                href="/dashboard/ticket"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <QrCode className="size-4" /> My tickets
              </Link>
            ) : null}
            {me.money.balanceUSD > 0 ? (
              <Link
                href="/dashboard/payments"
                className={buttonVariants({ variant: "brand", size: "sm" })}
              >
                Pay balance
              </Link>
            ) : null}
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="theme-fixed relative overflow-hidden border-0 bg-gradient-to-br from-navy-900 to-navy-800 p-6 text-white">
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-52 rounded-full bg-brand-500/20 blur-3xl"
          />
          <div className="relative">
            <Badge tone="brand" className="bg-white/10 text-brand-200 ring-white/15">
              <MapPin className="size-3.5" /> {CONFERENCE.venue}
            </Badge>
            <h2 className="mt-3 text-xl font-bold">{CONFERENCE.dateLabel}</h2>
            <p className="mt-1 text-sm text-navy-300">
              Your conference begins in
            </p>
            <Countdown
              target={CONFERENCE.startDate}
              tone="dark"
              className="mt-4 max-w-md"
            />
          </div>
        </Card>

        <Card className="flex items-center gap-5 p-6">
          <ProgressRing value={paidPct} tone={me.money.fullySettled ? "green" : "brand"}>
            <span className="text-2xl font-extrabold text-navy-900">
              {Math.round(paidPct)}%
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">
              Paid
            </span>
          </ProgressRing>
          <div>
            <p className="text-sm font-semibold text-navy-500">Payment progress</p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {usd(me.money.paidUSD)}
              <span className="text-base font-semibold text-navy-400">
                {" "}
                / {usd(me.money.totalUSD)}
              </span>
            </p>
            {me.money.balanceUSD > 0 ? (
              <>
                <p className="mt-1 text-sm text-orange-600">
                  {usd(me.money.balanceUSD)} balance due
                </p>
                <Link
                  href="/dashboard/payments"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Complete payment <ArrowRight className="size-4" />
                </Link>
              </>
            ) : (
              <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-green-600">
                <CheckCircle2 className="size-4" /> Paid in full
              </p>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickStat
          icon={CalendarClock}
          tone="brand"
          label="Reference"
          value={me.ref}
          sub={STATUS_COPY[me.status] ?? me.status}
        />
        <QuickStat
          icon={BedDouble}
          tone="green"
          label="Accommodation"
          value={me.room ? me.room.roomNumber : me.couple.accommodation || "Not chosen"}
          sub={me.room ? me.room.venue : "Allocated once fully paid"}
        />
        <QuickStat
          icon={Ticket}
          tone="orange"
          label="Tickets"
          value={me.tickets.length ? String(me.tickets.length) : "—"}
          sub={
            me.tickets.length
              ? "Issued — view them any time"
              : "Issued when the fee is settled"
          }
        />
        <QuickStat
          icon={CreditCard}
          tone="navy"
          label={me.money.balanceUSD > 0 ? "Balance due" : "Balance"}
          value={usd(me.money.balanceUSD)}
          sub={me.money.balanceUSD > 0 ? "Pay by bank or EcoCash" : "Nothing outstanding"}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between p-5 pb-2">
            <h3 className="font-bold text-navy-900">Your payments</h3>
            <Link
              href="/dashboard/payments"
              className="text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all
            </Link>
          </div>
          {me.payments.length === 0 ? (
            <p className="px-5 pb-5 text-sm text-navy-500">
              No payments recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-navy-100">
              {me.payments.map((p) => (
                <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span
                    className={cn(
                      "inline-flex size-10 items-center justify-center rounded-xl",
                      p.status === "VERIFIED"
                        ? "bg-green-50 text-green-600"
                        : p.status === "REJECTED"
                          ? "bg-red-50 text-red-600"
                          : "bg-navy-50 text-navy-700",
                    )}
                  >
                    <CreditCard className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-navy-900">
                      {usd(p.confirmedUSD ?? p.amountUSD)}{" "}
                      <span className="font-semibold text-navy-400">
                        · {p.method.toLowerCase().replace(/_/g, " ")}
                      </span>
                    </p>
                    <p className="truncate text-xs text-navy-500">
                      {p.reference ? `Ref ${p.reference} · ` : ""}
                      {new Date(p.submittedAt).toLocaleDateString()}
                      {p.rejectionReason ? ` · ${p.rejectionReason}` : ""}
                    </p>
                  </div>
                  <Badge
                    tone={
                      p.status === "VERIFIED"
                        ? "green"
                        : p.status === "REJECTED"
                          ? "orange"
                          : "navy"
                    }
                  >
                    {p.status.toLowerCase()}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Your details</h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            <Detail label="Couple" value={me.couple.displayName} />
            <Detail label="Email" value={me.couple.email} />
            <Detail label="Congregation" value={me.couple.congregation ?? "—"} />
          </dl>
          <Link
            href="/dashboard/profile"
            className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            Update details <ArrowRight className="size-4" />
          </Link>
        </Card>
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="shrink-0 text-navy-400">{label}</dt>
      <dd className="truncate text-right font-semibold text-navy-900">{value}</dd>
    </div>
  );
}

function QuickStat({
  icon: Icon,
  tone,
  label,
  value,
  sub,
}: {
  icon: React.ElementType;
  tone: "brand" | "green" | "orange" | "navy";
  label: string;
  value: string;
  sub: string;
}) {
  const tones = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    navy: "bg-navy-50 text-navy-700",
  } as const;
  return (
    <Card className="p-5">
      <span
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-xl",
          tones[tone],
        )}
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-navy-400">
        {label}
      </p>
      <p className="mt-0.5 truncate text-lg font-extrabold text-navy-900">
        {value}
      </p>
      <p className="truncate text-xs text-navy-500">{sub}</p>
    </Card>
  );
}
