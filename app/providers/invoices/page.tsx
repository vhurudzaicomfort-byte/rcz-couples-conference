"use client";

import { useState } from "react";
import { Wallet, Plus, AlertTriangle, Send, FileText } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { INVOICES, providerSummary, type Invoice } from "@/lib/data/providers";
import { usd, cn } from "@/lib/utils";

const TONE = {
  Draft: "neutral",
  Submitted: "brand",
  Approved: "green",
  Paid: "green",
  Query: "orange",
} as const;

export default function ProviderInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>(INVOICES);
  const summary = providerSummary();

  const paid = invoices.filter((i) => i.status === "Paid").reduce((s, i) => s + i.amountUSD, 0);
  const outstanding = invoices
    .filter((i) => i.status === "Approved" || i.status === "Submitted")
    .reduce((s, i) => s + i.amountUSD, 0);

  function submit(id: string) {
    setInvoices((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "Submitted" as const } : i)),
    );
  }

  function withdraw(id: string) {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div>
      <PageHeader
        title="Invoices"
        description="Invoices you have raised against the conference, and where each one sits in the approval process."
        actions={
          <Button variant="brand" size="sm">
            <Plus className="size-4" /> New invoice
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Paid to date</p>
          <p className="mt-2 text-2xl font-extrabold text-green-700">{usd(paid)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Outstanding</p>
          <p className="mt-2 text-2xl font-extrabold text-navy-900">{usd(outstanding)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm font-semibold text-navy-500">Queries</p>
          <p className="mt-2 text-2xl font-extrabold text-orange-600">{summary.queries}</p>
        </Card>
      </div>

      <div className="mt-6 space-y-3">
        {invoices.map((i) => (
          <Card key={i.id} className="p-5">
            <div className="flex flex-wrap items-start gap-4">
              <span
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  i.status === "Query" ? "bg-orange-50 text-orange-600" : "bg-brand-50 text-brand-600",
                )}
              >
                {i.status === "Query" ? <AlertTriangle className="size-5" /> : <FileText className="size-5" />}
              </span>

              <div className="min-w-56 flex-1">
                <p className="font-bold text-navy-900">{i.description}</p>
                <p className="font-mono text-xs text-navy-500">
                  {i.reference}
                  {i.purchaseOrder && ` · ${i.purchaseOrder}`}
                </p>
                <p className="mt-1 text-xs text-navy-500">
                  Issued {i.issued} · due {i.due}
                </p>
              </div>

              <div className="text-right">
                <p className="text-lg font-extrabold text-navy-900">{usd(i.amountUSD)}</p>
                <Badge tone={TONE[i.status]}>{i.status}</Badge>
              </div>
            </div>

            {i.queryNote && (
              <p className="mt-3 rounded-2xl border border-orange-200 bg-orange-50/60 p-3 text-sm text-navy-700">
                <strong>Query from the conference office:</strong> {i.queryNote}
              </p>
            )}

            {(i.status === "Draft" || i.status === "Query") && (
              <div className="mt-4 flex justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => withdraw(i.id)}>
                  Withdraw
                </Button>
                <Button variant="brand" size="sm" onClick={() => submit(i.id)}>
                  <Send className="size-4" /> Submit
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      <p className="mt-6 flex items-start gap-1.5 text-xs text-navy-400">
        <Wallet className="mt-0.5 size-3.5 shrink-0" />
        Invoices are matched against the purchase order and the delivery
        evidence on the related work order before payment is released.
      </p>
    </div>
  );
}
