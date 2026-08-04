import Link from "next/link";
import {
  CalendarClock,
  CreditCard,
  BedDouble,
  Presentation,
  ArrowRight,
  QrCode,
  Bell,
  MapPin,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress, ProgressRing } from "@/components/ui/progress";
import { Countdown } from "@/components/site/countdown";
import { buttonVariants } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import {
  DEMO_COUPLE,
  DEMO_PAYMENTS,
  DEMO_BOOKINGS,
  DEMO_NOTIFICATIONS,
} from "@/lib/demo";
import { CONFERENCE } from "@/lib/conference";
import { SCHEDULE } from "@/lib/conference";
import { usd } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

const paidPct = (DEMO_PAYMENTS.paid / DEMO_PAYMENTS.total) * 100;
const firstName = DEMO_COUPLE.displayName.split(" ")[0];

export default function DashboardHome() {
  const nextSessions = SCHEDULE[1].sessions.slice(0, 3);

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName} & Nyasha`}
        description={`Registration ${DEMO_COUPLE.status.toLowerCase()} · Couple ID ${DEMO_COUPLE.coupleId}`}
        actions={
          <>
            <Link href="/dashboard/ticket" className={buttonVariants({ variant: "outline", size: "sm" })}>
              <QrCode className="size-4" /> My Ticket
            </Link>
            <Link href="/dashboard/payments" className={buttonVariants({ variant: "brand", size: "sm" })}>
              Pay balance
            </Link>
          </>
        }
      />

      {/* Hero strip: countdown + payment ring */}
      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-navy-900 to-navy-800 p-6 text-white">
          <div aria-hidden className="absolute -right-16 -top-16 size-52 rounded-full bg-brand-500/20 blur-3xl" />
          <div className="relative">
            <Badge tone="brand" className="bg-white/10 text-brand-200 ring-white/15">
              <MapPin className="size-3.5" /> {CONFERENCE.venue}
            </Badge>
            <h2 className="mt-3 text-xl font-bold">{CONFERENCE.dateLabel}</h2>
            <p className="mt-1 text-sm text-navy-300">
              Your five-day conference experience begins in
            </p>
            <Countdown target={CONFERENCE.startDate} tone="dark" className="mt-4 max-w-md" />
          </div>
        </Card>

        <Card className="flex items-center gap-5 p-6">
          <ProgressRing value={paidPct} tone="green">
            <span className="text-2xl font-extrabold text-navy-900">{Math.round(paidPct)}%</span>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">Paid</span>
          </ProgressRing>
          <div>
            <p className="text-sm font-semibold text-navy-500">Payment progress</p>
            <p className="mt-1 text-2xl font-extrabold text-navy-900">
              {usd(DEMO_PAYMENTS.paid)}
              <span className="text-base font-semibold text-navy-400"> / {usd(DEMO_PAYMENTS.total)}</span>
            </p>
            <p className="mt-1 text-sm text-orange-600">
              {usd(DEMO_PAYMENTS.total - DEMO_PAYMENTS.paid)} balance due
            </p>
            <Link
              href="/dashboard/payments"
              className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-700"
            >
              Complete payment <ArrowRight className="size-4" />
            </Link>
          </div>
        </Card>
      </div>

      {/* Quick stats */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickStat icon={CalendarClock} tone="brand" label="Days to go" value="—" sub="Live countdown above" />
        <QuickStat icon={BedDouble} tone="green" label="Accommodation" value="Confirmed" sub="Twin Suite · 5 nights" />
        <QuickStat icon={Presentation} tone="orange" label="Workshop track" value="Ministry Couples" sub="Fri & Mon · Room B" />
        <QuickStat icon={CreditCard} tone="navy" label="Next payment" value={usd(210)} sub="Due 1 Apr 2027" />
      </div>

      {/* Bookings + schedule + notifications */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between p-5 pb-2">
            <h3 className="font-bold text-navy-900">Your bookings</h3>
            <Link href="/dashboard/bookings" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>
          <div className="divide-y divide-navy-100">
            {DEMO_BOOKINGS.map((b) => (
              <div key={b.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                  <Icon name={b.icon} size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-navy-900">{b.title}</p>
                  <p className="truncate text-xs text-navy-500">{b.type} · {b.detail}</p>
                </div>
                <Badge tone={b.status === "Confirmed" ? "green" : "orange"}>
                  {b.status === "Confirmed" ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}
                  {b.status}
                </Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900">Notifications</h3>
            <Link href="/dashboard/notifications" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              All
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {DEMO_NOTIFICATIONS.slice(0, 3).map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Bell className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                  <p className="text-xs text-navy-500">{n.body}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-navy-400">{n.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Upcoming schedule */}
      <Card className="mt-4">
        <div className="flex items-center justify-between p-5 pb-2">
          <h3 className="font-bold text-navy-900">Up next · {SCHEDULE[1].date}</h3>
          <Link href="/dashboard/schedule" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Full schedule
          </Link>
        </div>
        <div className="grid gap-3 p-5 pt-2 sm:grid-cols-3">
          {nextSessions.map((s) => (
            <div key={s.title} className="rounded-xl border border-navy-100 bg-navy-50/40 p-4">
              <p className="text-xs font-bold text-brand-600">{s.time}</p>
              <p className="mt-1 text-sm font-bold text-navy-900">{s.title}</p>
              {s.speaker && <p className="mt-1 text-xs text-navy-500">{s.speaker}</p>}
              <Badge tone="navy" className="mt-2">{s.track}</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function QuickStat({
  icon: IconCmp,
  tone,
  label,
  value,
  sub,
}: {
  icon: typeof CalendarClock;
  tone: "brand" | "green" | "orange" | "navy";
  label: string;
  value: string;
  sub: string;
}) {
  const toneMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    navy: "bg-navy-50 text-navy-700",
  } as const;
  return (
    <Card className="p-5">
      <span className={`inline-flex size-10 items-center justify-center rounded-xl ${toneMap[tone]}`}>
        <IconCmp className="size-5" />
      </span>
      <p className="mt-3 text-lg font-extrabold text-navy-900">{value}</p>
      <p className="text-sm font-semibold text-navy-600">{label}</p>
      <p className="text-xs text-navy-400">{sub}</p>
    </Card>
  );
}
