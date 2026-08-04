import { CheckCircle2, Clock, Download, CreditCard, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { buttonVariants } from "@/components/ui/button";
import { DEMO_PAYMENTS } from "@/lib/demo";
import { usd } from "@/lib/utils";

export const metadata = { title: "Payments" };

const paidPct = (DEMO_PAYMENTS.paid / DEMO_PAYMENTS.total) * 100;
const balance = DEMO_PAYMENTS.total - DEMO_PAYMENTS.paid;

export default function PaymentsPage() {
  return (
    <div>
      <PageHeader
        title="Payments"
        description="Track your instalments and settle your balance securely."
        actions={
          <button className={buttonVariants({ variant: "brand", size: "sm" })}>
            <CreditCard className="size-4" /> Pay {usd(balance)}
          </button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <SummaryCard label="Total package" value={usd(DEMO_PAYMENTS.total)} tone="navy" />
        <SummaryCard label="Paid to date" value={usd(DEMO_PAYMENTS.paid)} tone="green" />
        <SummaryCard label="Balance due" value={usd(balance)} tone="orange" />
      </div>

      <Card className="mt-4 p-6">
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-navy-900">Payment progress</p>
          <p className="text-sm font-bold text-navy-900">{Math.round(paidPct)}%</p>
        </div>
        <Progress value={paidPct} tone="green" className="mt-3" />
        <p className="mt-2 text-xs text-navy-500">
          {usd(DEMO_PAYMENTS.paid)} of {usd(DEMO_PAYMENTS.total)} · final instalment due 1 April 2027
        </p>
      </Card>

      {/* Schedule table */}
      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between p-5 pb-3">
          <h3 className="font-bold text-navy-900">Instalment schedule</h3>
          <ShieldCheck className="size-5 text-green-600" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-y border-navy-100 bg-navy-50/50 text-left text-xs font-bold uppercase tracking-wide text-navy-400">
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Status</th>
                <th className="px-5 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {DEMO_PAYMENTS.schedule.map((p) => (
                <tr key={p.id} className="hover:bg-navy-50/40">
                  <td className="px-5 py-4 font-mono text-xs font-semibold text-navy-500">{p.id}</td>
                  <td className="px-5 py-4 font-semibold text-navy-900">{p.label}</td>
                  <td className="px-5 py-4 text-navy-500">{fmt(p.date)}</td>
                  <td className="px-5 py-4 text-right font-bold text-navy-900">{usd(p.amount)}</td>
                  <td className="px-5 py-4 text-right">
                    <Badge tone={p.status === "Paid" ? "green" : "orange"}>
                      {p.status === "Paid" ? <CheckCircle2 className="size-3" /> : <Clock className="size-3" />}
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {p.status === "Paid" ? (
                      <button className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700">
                        <Download className="size-3.5" /> Receipt
                      </button>
                    ) : (
                      <button className={buttonVariants({ variant: "brand", size: "sm" })}>Pay now</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-navy-400">
        <ShieldCheck className="size-4 text-green-600" />
        Payments are processed securely. Card details are never stored on our servers.
      </p>
    </div>
  );
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function SummaryCard({ label, value, tone }: { label: string; value: string; tone: "navy" | "green" | "orange" }) {
  const map = {
    navy: "from-navy-800 to-navy-900 text-white",
    green: "from-green-600 to-green-700 text-white",
    orange: "from-orange-500 to-orange-600 text-white",
  } as const;
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${map[tone]} p-5 shadow-soft`}>
      <p className="text-xs font-semibold uppercase tracking-wide opacity-80">{label}</p>
      <p className="mt-2 text-3xl font-extrabold">{value}</p>
    </div>
  );
}
