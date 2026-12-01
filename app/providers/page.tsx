import {
  BedDouble,
  Percent,
  ListChecks,
  Wallet,
  Clock,
  Download,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { StatCard } from "@/components/app/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { usd } from "@/lib/utils";

export const metadata = { title: "Provider Portal" };

const CATEGORIES = [
  "Hotels",
  "Catering",
  "Transport",
  "Media",
  "Audio Visual",
  "Security",
  "Medical",
] as const;

const CURRENT_CATEGORY = "Hotels";

type TaskStatus = "In progress" | "Pending" | "Done";

const TASKS: { title: string; time: string; status: TaskStatus }[] = [
  { title: "Confirm room allocations for 1 July arrivals", time: "09:00", status: "In progress" },
  { title: "Submit housekeeping roster for conference week", time: "11:30", status: "Pending" },
  { title: "Prepare welcome amenities for VIP couples", time: "14:00", status: "Pending" },
  { title: "Upload updated room-rate sheet", time: "16:00", status: "Done" },
  { title: "Coordinate late check-out requests", time: "17:30", status: "Pending" },
];

const STATUS_TONE: Record<TaskStatus, "brand" | "orange" | "green"> = {
  "In progress": "brand",
  Pending: "orange",
  Done: "green",
};

const ROOMS: { type: string; allocated: number; occupied: number }[] = [
  { type: "Twin Suite", allocated: 180, occupied: 168 },
  { type: "Double", allocated: 96, occupied: 88 },
  { type: "Family", allocated: 36, occupied: 30 },
];

const INVOICES: {
  no: string;
  period: string;
  amount: number;
  status: "Paid" | "Due";
}[] = [
  { no: "INV-2027-014", period: "June instalment", amount: 12600, status: "Paid" },
  { no: "INV-2027-021", period: "July arrivals", amount: 8400, status: "Due" },
  { no: "INV-2027-026", period: "Catering add-on", amount: 3200, status: "Due" },
];

const MESSAGES: { from: string; time: string; body: string }[] = [
  {
    from: "Conference Secretariat",
    time: "2h ago",
    body: "Please confirm your final room count by 25 June so we can close arrivals planning.",
  },
  {
    from: "Logistics Team",
    time: "1d ago",
    body: "Coach transfers will begin arriving from 13:30 on 1 July. Kindly have reception staffed.",
  },
];

export default function ProvidersPage() {
  return (
    <div>
      <PageHeader
        title="Great Zimbabwe Lodges"
        description="Accommodation partner portal · Reformed Church International Couples Conference 2027"
        actions={
          <button className={buttonVariants({ variant: "brand", size: "sm" })}>
            <ListChecks className="size-4" /> Submit daily report
          </button>
        }
      />

      {/* Provider categories */}
      <div className="mb-5 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <Badge key={c} tone={c === CURRENT_CATEGORY ? "brand" : "neutral"}>
            {c}
          </Badge>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Rooms allocated" value={312} icon={BedDouble} tone="brand" />
        <StatCard label="Occupancy" value={84} unit="%" icon={Percent} tone="green" />
        <StatCard label="Pending tasks" value={5} icon={ListChecks} tone="orange" />
        <StatCard label="Invoices due" value={18400} currency icon={Wallet} tone="navy" />
      </div>

      {/* Tasks + room allocation */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-navy-900">Today&apos;s tasks</h3>
            <Badge tone="orange">
              {TASKS.filter((t) => t.status !== "Done").length} open
            </Badge>
          </div>
          <ul className="mt-4 space-y-2.5">
            {TASKS.map((t) => (
              <li
                key={t.title}
                className="flex items-center gap-3 rounded-xl border border-navy-100 bg-navy-50/40 p-3"
              >
                <span
                  className={`inline-flex size-5 shrink-0 items-center justify-center rounded-md border ${
                    t.status === "Done"
                      ? "border-green-600 bg-green-600"
                      : "border-navy-300 bg-white"
                  }`}
                >
                  {t.status === "Done" && (
                    <svg viewBox="0 0 24 24" className="size-3.5 text-white" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <p
                  className={`min-w-0 flex-1 truncate text-sm font-semibold ${
                    t.status === "Done" ? "text-navy-400 line-through" : "text-navy-900"
                  }`}
                >
                  {t.title}
                </p>
                <Badge tone="navy" className="hidden sm:inline-flex">
                  <Clock className="size-3" /> {t.time}
                </Badge>
                <Badge tone={STATUS_TONE[t.status]}>{t.status}</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Room allocation</h3>
          <p className="text-sm text-navy-500">Allocated vs occupied by room type</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  <th className="pb-2">Room type</th>
                  <th className="pb-2 text-right">Allocated</th>
                  <th className="pb-2 text-right">Occupied</th>
                  <th className="pb-2 text-right">Free</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {ROOMS.map((r) => (
                  <tr key={r.type}>
                    <td className="py-3 font-semibold text-navy-900">{r.type}</td>
                    <td className="py-3 text-right text-navy-700">{r.allocated}</td>
                    <td className="py-3 text-right text-navy-700">{r.occupied}</td>
                    <td className="py-3 text-right font-semibold text-green-600">
                      {r.allocated - r.occupied}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-navy-100">
                  <td className="pt-3 font-bold text-navy-900">Total</td>
                  <td className="pt-3 text-right font-bold text-navy-900">
                    {ROOMS.reduce((a, r) => a + r.allocated, 0)}
                  </td>
                  <td className="pt-3 text-right font-bold text-navy-900">
                    {ROOMS.reduce((a, r) => a + r.occupied, 0)}
                  </td>
                  <td className="pt-3 text-right font-bold text-green-600">
                    {ROOMS.reduce((a, r) => a + (r.allocated - r.occupied), 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      </div>

      {/* Invoices + messages */}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Invoices</h3>
          <ul className="mt-4 divide-y divide-navy-100">
            {INVOICES.map((inv) => (
              <li key={inv.no} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                  <Wallet className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-navy-900">{inv.no}</p>
                  <p className="truncate text-xs text-navy-500">
                    {inv.period} · {usd(inv.amount)}
                  </p>
                </div>
                <Badge tone={inv.status === "Paid" ? "green" : "orange"}>{inv.status}</Badge>
                <button className={buttonVariants({ variant: "outline", size: "sm" })}>
                  <Download className="size-4" /> PDF
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <h3 className="font-bold text-navy-900">Messages from secretariat</h3>
          <ul className="mt-4 space-y-3">
            {MESSAGES.map((m) => (
              <li key={m.from} className="rounded-xl border border-navy-100 bg-navy-50/40 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold text-navy-900">{m.from}</p>
                  <span className="text-xs text-navy-400">{m.time}</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-600">{m.body}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
