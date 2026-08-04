import Link from "next/link";
import { Users, Wallet, CircleDollarSign, UserCheck, Download, Plus } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button";
import {
  RegistrationChart,
  RevenueChart,
  OccupancyChart,
  MealChart,
} from "@/components/app/charts";
import {
  ADMIN_KPIS,
  ADMIN_ACTIVITY,
  ACCOMMODATION_OCCUPANCY,
  CAPACITY,
} from "@/lib/demo";
import { usd } from "@/lib/utils";

export const metadata = { title: "Admin Overview" };

const iconMap = { Users, Wallet, CircleDollarSign, UserCheck } as const;
const toneMap = { registrations: "brand", revenue: "green", outstanding: "orange", checkins: "navy" } as const;

const capacityPct = (CAPACITY.registered / CAPACITY.capacity) * 100;
const occTotal = ACCOMMODATION_OCCUPANCY.reduce((a, b) => a + b.value, 0);

const activityTone = {
  green: "bg-green-500",
  brand: "bg-brand-500",
  navy: "bg-navy-700",
  orange: "bg-orange-500",
} as const;

export default function AdminOverview() {
  return (
    <div>
      <PageHeader
        title="Conference overview"
        description="Live snapshot of registrations, revenue, and operations for RCZ 2027."
        actions={
          <>
            <button className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Download className="size-4" /> Export
            </button>
            <Link href="/admin/attendees" className={buttonVariants({ variant: "brand", size: "sm" })}>
              <Plus className="size-4" /> Add registration
            </Link>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ADMIN_KPIS.map((k) => (
          <StatCard
            key={k.key}
            label={k.label}
            value={k.value}
            delta={k.delta}
            unit={k.unit}
            currency={k.currency}
            icon={iconMap[k.icon as keyof typeof iconMap]}
            tone={toneMap[k.key as keyof typeof toneMap]}
          />
        ))}
      </div>

      {/* Charts row */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-navy-900">Registrations over time</h3>
              <p className="text-sm text-navy-500">Cumulative couples registered</p>
            </div>
            <Badge tone="brand">+12.4% MoM</Badge>
          </div>
          <div className="mt-4">
            <RegistrationChart />
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900">Capacity</h3>
            <Badge tone={capacityPct > 90 ? "orange" : "green"}>{Math.round(capacityPct)}% full</Badge>
          </div>
          <p className="mt-4 text-4xl font-extrabold text-navy-900">
            {CAPACITY.registered}
            <span className="text-lg font-semibold text-navy-400"> / {CAPACITY.capacity}</span>
          </p>
          <p className="text-sm text-navy-500">couples registered</p>
          <Progress value={capacityPct} className="mt-4" tone="brand" />
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-navy-100 pt-4">
            <div>
              <p className="text-xs font-semibold text-navy-400">Confirmed</p>
              <p className="text-lg font-extrabold text-green-600">312</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-navy-400">Pending payment</p>
              <p className="text-lg font-extrabold text-orange-600">74</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Revenue + occupancy + meals */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <h3 className="font-bold text-navy-900">Revenue vs target</h3>
          <p className="text-sm text-navy-500">Monthly collection</p>
          <div className="mt-3">
            <RevenueChart />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Accommodation occupancy</h3>
          <p className="text-sm text-navy-500">{occTotal} rooms allocated</p>
          <div className="relative mt-2">
            <OccupancyChart />
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-medium text-navy-600">
            {ACCOMMODATION_OCCUPANCY.map((o, i) => (
              <span key={o.name} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: ["#118641", "#f48526", "#dbe4f0"][i] }} />
                {o.name} ({o.value})
              </span>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Meal preferences</h3>
          <p className="text-sm text-navy-500">Dietary breakdown</p>
          <div className="mt-3">
            <MealChart />
          </div>
        </Card>
      </div>

      {/* Activity + quick finance */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900">Recent activity</h3>
            <span className="text-sm font-semibold text-navy-400">Live</span>
          </div>
          <ul className="mt-4 space-y-1">
            {ADMIN_ACTIVITY.map((a, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-navy-50/60">
                <span className={`mt-0.5 size-2.5 shrink-0 rounded-full ${activityTone[a.tone as keyof typeof activityTone]}`} />
                <p className="flex-1 text-sm text-navy-700">
                  <span className="font-bold text-navy-900">{a.who}</span> {a.action}
                </p>
                <Badge tone="neutral">{a.amount}</Badge>
                <span className="hidden w-20 shrink-0 text-right text-xs text-navy-400 sm:block">{a.time}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Finance snapshot</h3>
          <div className="mt-4 space-y-3">
            <FinanceRow label="Collected" value={usd(210420)} tone="green" />
            <FinanceRow label="Outstanding" value={usd(59780)} tone="orange" />
            <FinanceRow label="Refunds" value={usd(1400)} tone="navy" />
            <div className="flex items-center justify-between border-t border-navy-100 pt-3">
              <span className="text-sm font-bold text-navy-900">Expected total</span>
              <span className="text-lg font-extrabold text-navy-900">{usd(270200)}</span>
            </div>
          </div>
          <Link href="/admin/finance" className={buttonVariants({ variant: "outline", className: "mt-5 w-full" })}>
            Open finance dashboard
          </Link>
        </Card>
      </div>
    </div>
  );
}

function FinanceRow({ label, value, tone }: { label: string; value: string; tone: "green" | "orange" | "navy" }) {
  const dot = { green: "bg-green-500", orange: "bg-orange-500", navy: "bg-navy-700" } as const;
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-sm text-navy-600">
        <span className={`size-2.5 rounded-full ${dot[tone]}`} /> {label}
      </span>
      <span className="font-bold text-navy-900">{value}</span>
    </div>
  );
}
