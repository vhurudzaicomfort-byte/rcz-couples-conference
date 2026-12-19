"use client";

import { Wallet, Loader2, AlertCircle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { usePortal } from "@/lib/use-portal";
import { usd } from "@/lib/utils";
import { PAYMENT_NOTE } from "@/lib/conference";
import { UploadPop } from "@/components/portal/upload-pop";

/**
 * A couple's own payment history.
 *
 * Previously a fixture: it showed invented payments against an invented
 * balance, which on a live site is a couple being told they owe something
 * they do not, or nothing when they do. Every figure now comes from the
 * payment table, scoped to their own registration.
 */

const STATUS = {
  VERIFIED: { tone: "green" as const, icon: CheckCircle2, label: "Verified" },
  PENDING: { tone: "orange" as const, icon: Clock, label: "Awaiting verification" },
  REJECTED: { tone: "red" as const, icon: XCircle, label: "Not accepted" },
};

export default function PaymentsPage() {
  const { data, loading, error } = usePortal();

  return (
    <div>
      <PageHeader
        title="Payments"
        description="What you have paid towards the conference, and what the treasurer has verified."
      />

      {error ? (
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : data ? (
        <>
          <Card className="p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                  Paid so far
                </p>
                <p className="mt-1 text-4xl font-extrabold text-navy-900">
                  {usd(data.money.paidUSD)}
                  <span className="text-lg font-semibold text-navy-400">
                    {" "}
                    of {usd(data.money.totalUSD)}
                  </span>
                </p>
              </div>
              {data.money.fullySettled ? (
                <Badge tone="green">Paid in full</Badge>
              ) : (
                <div className="text-right">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                    Balance
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-navy-900">
                    {usd(data.money.balanceUSD)}
                  </p>
                </div>
              )}
            </div>
            <Progress
              value={
                data.money.totalUSD > 0
                  ? (data.money.paidUSD / data.money.totalUSD) * 100
                  : 0
              }
              tone={data.money.fullySettled ? "green" : "orange"}
              className="mt-5 h-2"
            />
            <p className="mt-4 text-xs text-navy-500">
              Reference{" "}
              <span className="font-mono font-semibold text-navy-700">{data.ref}</span>
              {" · "}
              {PAYMENT_NOTE}
            </p>
          </Card>

          <h2 className="mt-8 text-sm font-bold uppercase tracking-wider text-navy-400">
            Your payments
          </h2>

          {data.payments.length === 0 ? (
            <Card className="mt-3 px-6 py-12 text-center">
              <Wallet className="mx-auto size-8 text-navy-300" />
              <p className="mt-3 font-semibold text-navy-800">
                No payments recorded yet
              </p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-navy-500">
                Once you have paid, upload your proof of payment and the
                treasurer will verify it here.
              </p>
              {/* Was a link to the dashboard, which could not take an
                  upload either. The form below is the actual route. */}
              <p className="mt-2 text-sm font-semibold text-navy-700">
                Use the form below to send it.
              </p>
            </Card>
          ) : (
            <div className="mt-3 space-y-3">
              {data.payments.map((p) => {
                const s = STATUS[p.status] ?? STATUS.PENDING;
                const Icon = s.icon;
                return (
                  <Card key={p.id} className="flex items-center gap-4 p-5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-500">
                      <Icon className="size-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-navy-900">
                        {usd(p.confirmedUSD ?? p.amountUSD)}
                      </p>
                      <p className="text-sm text-navy-500">
                        {p.method === "BANK_TRANSFER" ? "Bank transfer" : "EcoCash"}
                        {p.confirmedUSD !== null && p.confirmedUSD !== p.amountUSD ? (
                          <>
                            {" "}
                            · you submitted {usd(p.amountUSD)}, the treasurer
                            confirmed {usd(p.confirmedUSD)}
                          </>
                        ) : null}
                      </p>
                    </div>
                    <Badge tone={s.tone}>{s.label}</Badge>
                  </Card>
                );
              })}
            </div>
          )}

          {/* The page has always told couples to upload proof here. Until
              now there was nowhere to do it — proof could only be attached
              while registering, which stranded anyone paying the balance
              later or replacing a rejected slip. */}
          {data.money.balanceUSD > 0 ? (
            <UploadPop
              outstandingUSD={data.money.balanceUSD}
              onUploaded={() => window.location.reload()}
            />
          ) : null}
        </>
      ) : null}
    </div>
  );
}
