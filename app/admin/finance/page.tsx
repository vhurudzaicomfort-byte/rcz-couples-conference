"use client";

import { useMemo, useState } from "react";
import {
  Wallet,
  Check,
  X,
  FileText,
  Download,
  AlertCircle,
  Search,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import {
  PAYMENTS,
  AWAITING_PAYMENT,
  financeTotals,
  paymentsByMethod,
  METHOD_LABELS,
  type PaymentRecord,
} from "@/lib/data/operations";
import { DEMO_REGISTRATIONS } from "@/lib/demo";
import { usd, cn } from "@/lib/utils";

type Decision = "Verified" | "Rejected";

export default function AdminFinancePage() {
  /** Treasurer decisions taken in this session, keyed by payment id. */
  const [decisions, setDecisions] = useState<
    Record<string, { status: Decision; reason?: string }>
  >({});
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [query, setQuery] = useState("");
  const [method, setMethod] = useState("all");

  const payments = useMemo(
    () =>
      PAYMENTS.map((p) => {
        const d = decisions[p.id];
        return d ? { ...p, status: d.status, rejectionReason: d.reason } : p;
      }),
    [decisions],
  );

  const queue = payments.filter((p) => p.status === "Pending verification");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return payments.filter((p) => {
      const matchesQ =
        !q ||
        [p.coupleName, p.coupleId, p.reference].join(" ").toLowerCase().includes(q);
      const matchesM = method === "all" || p.method === method;
      return matchesQ && matchesM;
    });
  }, [payments, query, method]);

  const totals = financeTotals();
  const byMethod = paymentsByMethod();

  function decide(id: string, status: Decision, why?: string) {
    setDecisions((prev) => ({ ...prev, [id]: { status, reason: why } }));
    setRejecting(null);
    setReason("");
  }

  return (
    <div>
      <PageHeader
        title="Finance"
        description="Verify proofs of payment, track collections against expected income, and reconcile every payment method."
        actions={
          <Button variant="outline" size="sm">
            <Download className="size-4" /> Export ledger
          </Button>
        }
      />

      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Money label="Expected" value={totals.expected} hint="All registrations" />
        <Money
          label="Collected"
          value={totals.collected}
          hint={`${totals.collectionRate}% of expected`}
          tone="green"
        />
        <Money
          label="Outstanding"
          value={totals.outstanding}
          hint={`${DEMO_REGISTRATIONS.filter((r) => r.paid < r.total).length} couples`}
          tone="orange"
        />
        <Money
          label="Awaiting verification"
          value={totals.pending}
          hint={`${queue.length} proof${queue.length === 1 ? "" : "s"} to check`}
          tone="brand"
        />
      </div>

      {/* Verification queue */}
      <Card className="mt-6 p-0">
        <div className="flex items-center justify-between border-b border-navy-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-navy-900">
              Proof of payment queue
            </h2>
            <p className="mt-0.5 text-sm text-navy-500">
              A registration stays pending until a treasurer approves its proof.
            </p>
          </div>
          <Badge tone={queue.length ? "orange" : "green"}>
            {queue.length} pending
          </Badge>
        </div>

        {queue.length === 0 ? (
          <p className="p-8 text-center text-sm text-navy-500">
            Nothing waiting — every submitted proof has been reviewed.
          </p>
        ) : (
          <ul className="divide-y divide-navy-50">
            {queue.map((p) => (
              <li key={p.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-bold text-navy-900">{p.coupleName}</p>
                    <p className="font-mono text-xs text-navy-500">
                      {p.coupleId} · {p.reference}
                    </p>
                    <p className="mt-1 text-sm text-navy-600">
                      {usd(p.amount)} by {METHOD_LABELS[p.method]} on {p.paidOn}
                    </p>
                    <button className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
                      <FileText className="size-4" />
                      {p.popFileName}
                    </button>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRejecting(p.id)}
                    >
                      <X className="size-4" /> Reject
                    </Button>
                    <Button
                      variant="brand"
                      size="sm"
                      onClick={() => decide(p.id, "Verified")}
                    >
                      <Check className="size-4" /> Verify
                    </Button>
                  </div>
                </div>

                {rejecting === p.id && (
                  <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
                    <p className="text-sm font-semibold text-navy-800">
                      Why is this proof being rejected?
                    </p>
                    <p className="mt-0.5 text-xs text-navy-500">
                      The couple is told this reason and asked for a replacement.
                    </p>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={2}
                      className="mt-3"
                      placeholder="e.g. The reference does not match any received payment"
                    />
                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setRejecting(null);
                          setReason("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={!reason.trim()}
                        onClick={() => decide(p.id, "Rejected", reason.trim())}
                      >
                        Reject &amp; request replacement
                      </Button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Method breakdown */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {(Object.keys(byMethod) as (keyof typeof byMethod)[]).map((m) => (
          <Card key={m} className="p-5">
            <p className="text-sm font-semibold text-navy-500">
              {METHOD_LABELS[m]}
            </p>
            <p className="mt-2 text-2xl font-extrabold text-navy-900">
              {usd(byMethod[m].amount)}
            </p>
            <p className="mt-0.5 text-sm text-navy-500">
              {byMethod[m].count} payment{byMethod[m].count === 1 ? "" : "s"}
            </p>
          </Card>
        ))}
      </div>

      {/* All payments */}
      <Card className="mt-6 p-0">
        <div className="flex flex-col gap-3 border-b border-navy-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search couple, ID or payment reference"
              className="pl-10"
              aria-label="Search payments"
            />
          </div>
          <Select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            aria-label="Filter by method"
            className="sm:w-52"
          >
            <option value="all">All methods</option>
            <option value="bank-transfer">Bank transfer</option>
            <option value="ecocash">EcoCash</option>
            <option value="cash">Cash</option>
          </Select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-left text-xs font-semibold uppercase tracking-wider text-navy-400">
                <th className="px-5 py-3">Couple</th>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <PaymentRow key={p.id} payment={p} />
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-navy-500">
                    No payments match that search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Chase list */}
      {AWAITING_PAYMENT.length > 0 && (
        <Card className="mt-6 p-5">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 text-orange-600" />
            <h2 className="font-bold text-navy-900">No payment submitted</h2>
          </div>
          <p className="mt-1 text-sm text-navy-500">
            These couples have registered but have not submitted a proof of
            payment.
          </p>
          <ul className="mt-4 divide-y divide-navy-50">
            {AWAITING_PAYMENT.map((r) => (
              <li
                key={r.coupleId}
                className="flex items-center justify-between py-2.5"
              >
                <div>
                  <p className="font-semibold text-navy-800">{r.name}</p>
                  <p className="font-mono text-xs text-navy-500">{r.coupleId}</p>
                </div>
                <span className="text-sm font-semibold text-navy-600">
                  {usd(r.total)} due
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

function PaymentRow({ payment: p }: { payment: PaymentRecord }) {
  const tone =
    p.status === "Verified"
      ? "green"
      : p.status === "Rejected"
        ? "red"
        : "orange";
  return (
    <tr className="border-b border-navy-50 last:border-0">
      <td className="px-5 py-3">
        <p className="font-semibold text-navy-900">{p.coupleName}</p>
        <p className="font-mono text-xs text-navy-500">{p.coupleId}</p>
      </td>
      <td className="px-5 py-3 font-mono text-xs text-navy-600">
        {p.reference}
      </td>
      <td className="px-5 py-3 text-navy-600">{METHOD_LABELS[p.method]}</td>
      <td className="px-5 py-3 text-right font-semibold text-navy-900">
        {usd(p.amount)}
      </td>
      <td className="px-5 py-3">
        <Badge tone={tone}>{p.status}</Badge>
        {p.rejectionReason && (
          <p className="mt-1 max-w-xs text-xs text-navy-500">
            {p.rejectionReason}
          </p>
        )}
        {p.verifiedBy && p.status === "Verified" && (
          <p className="mt-1 text-xs text-navy-400">by {p.verifiedBy}</p>
        )}
      </td>
    </tr>
  );
}

function Money({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: number;
  hint: string;
  tone?: "navy" | "green" | "orange" | "brand";
}) {
  const toneMap = {
    navy: "text-navy-900",
    green: "text-green-700",
    orange: "text-orange-600",
    brand: "text-brand-600",
  };
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-navy-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold", toneMap[tone])}>
        {usd(value)}
      </p>
      <p className="mt-0.5 text-sm text-navy-400">{hint}</p>
    </Card>
  );
}
