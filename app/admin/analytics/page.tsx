"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp, Users, Wallet, BedDouble } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { RegistrationChart, RevenueChart } from "@/components/app/charts";
import {
  financeTotals,
  occupancyByVenue,
  paymentsByMethod,
  METHOD_LABELS,
  ATTENDING_HEADS,
} from "@/lib/data/operations";
import { DEMO_REGISTRATIONS } from "@/lib/demo";
import { usd, cn } from "@/lib/utils";

const NAVY = "#1a3459";
const BRAND = "#25baec";
const GREEN = "#118641";
const ORANGE = "#f48526";
const PIE = [BRAND, GREEN, ORANGE, NAVY];

const axis = {
  tick: { fill: "#6683ac", fontSize: 12, fontWeight: 600 },
  axisLine: false as const,
  tickLine: false as const,
};

export default function AdminAnalyticsPage() {
  const totals = financeTotals();

  const byCongregation = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of DEMO_REGISTRATIONS) {
      map.set(r.congregation, (map.get(r.congregation) ?? 0) + 1);
    }
    return [...map.entries()]
      .map(([name, couples]) => ({ name: name.replace("RCZ ", ""), couples }))
      .sort((a, b) => b.couples - a.couples);
  }, []);

  const byCity = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of DEMO_REGISTRATIONS) {
      map.set(r.city, (map.get(r.city) ?? 0) + 1);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, []);

  const methods = paymentsByMethod();
  const methodData = (Object.keys(methods) as (keyof typeof methods)[])
    .map((k) => ({ name: METHOD_LABELS[k], value: methods[k].amount }))
    .filter((d) => d.value > 0);

  const statusMix = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of DEMO_REGISTRATIONS) {
      map.set(r.status, (map.get(r.status) ?? 0) + 1);
    }
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, []);

  const venues = occupancyByVenue();

  return (
    <div>
      <PageHeader
        title="Analytics"
        description="How registration, collections, geography and occupancy are tracking for the 2027 conference."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          icon={Users}
          label="Couples registered"
          value={String(DEMO_REGISTRATIONS.length)}
          hint={`${ATTENDING_HEADS} people`}
          tone="brand"
        />
        <Kpi
          icon={Wallet}
          label="Collected"
          value={usd(totals.collected)}
          hint={`${totals.collectionRate}% of expected`}
          tone="green"
        />
        <Kpi
          icon={TrendingUp}
          label="Outstanding"
          value={usd(totals.outstanding)}
          hint="Still to collect"
          tone="orange"
        />
        <Kpi
          icon={BedDouble}
          label="Rooms occupied"
          value={String(venues.reduce((s, v) => s + v.occupied, 0))}
          hint={`of ${venues.reduce((s, v) => s + v.total, 0)}`}
          tone="navy"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Registrations over time" description="Cumulative couples registered by month.">
          <RegistrationChart />
        </Panel>
        <Panel title="Revenue collected" description="Verified payments received by month.">
          <RevenueChart />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel
          title="Couples by congregation"
          description="Where the conference is drawing from."
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byCongregation} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid horizontal={false} stroke="#e6edf5" />
              <XAxis type="number" {...axis} allowDecimals={false} />
              <YAxis type="category" dataKey="name" width={90} {...axis} />
              <Tooltip
                cursor={{ fill: "#f3f7fb" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e6edf5",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="couples" fill={BRAND} radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel
          title="Verification status"
          description="How registrations are split across the verification workflow."
        >
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={statusMix}
                dataKey="value"
                nameKey="name"
                innerRadius={64}
                outerRadius={104}
                paddingAngle={3}
              >
                {statusMix.map((_, i) => (
                  <Cell key={i} fill={PIE[i % PIE.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e6edf5",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <Legend items={statusMix} />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Collections by method" description="Where the money is actually arriving.">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={methodData}
                dataKey="value"
                nameKey="name"
                innerRadius={58}
                outerRadius={98}
                paddingAngle={3}
              >
                {methodData.map((_, i) => (
                  <Cell key={i} fill={PIE[i % PIE.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => usd(Number(v))}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e6edf5",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <Legend items={methodData} currency />
        </Panel>

        <Panel title="Couples by city" description="Travel planning and transport demand.">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byCity}>
              <CartesianGrid vertical={false} stroke="#e6edf5" />
              <XAxis dataKey="name" {...axis} />
              <YAxis {...axis} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: "#f3f7fb" }}
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid #e6edf5",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              />
              <Bar dataKey="value" fill={GREEN} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="p-5">
      <h2 className="text-lg font-bold text-navy-900">{title}</h2>
      <p className="mt-0.5 text-sm text-navy-500">{description}</p>
      <div className="mt-4">{children}</div>
    </Card>
  );
}

function Legend({
  items,
  currency,
}: {
  items: { name: string; value: number }[];
  currency?: boolean;
}) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
      {items.map((d, i) => (
        <li key={d.name} className="flex items-center gap-2 text-sm">
          <span
            className="size-2.5 rounded-sm"
            style={{ background: PIE[i % PIE.length] }}
          />
          <span className="text-navy-600">{d.name}</span>
          <span className="font-bold text-navy-900">
            {currency ? usd(d.value) : d.value}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
  tone: "brand" | "green" | "orange" | "navy";
}) {
  const toneMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    navy: "bg-navy-100 text-navy-700",
  };
  return (
    <Card className="p-5">
      <span
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-xl",
          toneMap[tone],
        )}
      >
        <Icon className="size-5" />
      </span>
      <p className="mt-4 text-2xl font-extrabold text-navy-900">{value}</p>
      <p className="text-sm font-semibold text-navy-600">{label}</p>
      <p className="mt-0.5 text-sm text-navy-400">{hint}</p>
    </Card>
  );
}
