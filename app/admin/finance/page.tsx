"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Check,
  X,
  FileText,
  Download,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { usd, cn } from "@/lib/utils";

/**
 * The treasurer's console, driven by the live database.
 *
 * Every figure here comes from /api/admin/payments — this page holds no
 * sample data, so an empty queue means there is genuinely nothing waiting
 * rather than that a fixture is missing.
 */

type QueueItem = {
  paymentId: string;
  registrationId: string;
  ref: string;
  couple: string;
  congregation: string;
  email: string;
  phone: string;
  method: "BANK_TRANSFER" | "ECOCASH";
  amountUSD: number;
  reference: string | null;
  submittedAt: string;
  totalUSD: number;
  paidUSD: number;
  pop: { url: string; mimeType: string | null; filename: string | null } | null;
};

type Summary = {
  registrations: number;
  verified: number;
  pending: number;
  partPaid: number;
  collectedUSD: number;
  expectedUSD: number;
  outstandingUSD: number;
};

const METHOD_LABELS: Record<QueueItem["method"], string> = {
  BANK_TRANSFER: "Bank transfer",
  ECOCASH: "EcoCash",
};

export default function AdminFinancePage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [rejecting, setRejecting] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  /** Payment id currently being acted on, so buttons can't be double-fired. */
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  /**
   * `spinner` is false for the first load: `loading` already starts true, and
   * setting state synchronously inside an effect triggers a cascading render.
   */
  const load = useCallback(async (spinner = true) => {
    if (spinner) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch("/api/admin/payments", { cache: "no-store" });
      if (res.status === 401) {
        setError("Your session has expired. Sign in again to continue.");
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Could not load the payment queue.");
        return;
      }
      const data = await res.json();
      setSummary(data.summary);
      setQueue(data.queue ?? []);
    } catch {
      setError(
        "Could not reach the server. The conference database may still be connecting.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Fetching on mount necessarily writes state when the response lands.
    // `load(false)` touches no state before its first await, so this does not
    // cascade a render; the rule cannot see through the branch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(false);
  }, [load]);

  async function verify(item: QueueItem) {
    if (busy) return;
    setBusy(item.paymentId);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/payments/${item.paymentId}/verify`,
        { method: "POST", headers: { "content-type": "application/json" }, body: "{}" },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(body.error ?? "Could not verify that payment.");
        return;
      }
      setNotice(body.message ?? `${item.ref} verified.`);
      await load();
    } finally {
      setBusy(null);
    }
  }

  async function reject(item: QueueItem) {
    const why = reason.trim();
    if (!why || busy) return;
    setBusy(item.paymentId);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/payments/${item.paymentId}/reject`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ reason: why }),
        },
      );
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice(body.error ?? "Could not reject that payment.");
        return;
      }
      setNotice(body.message ?? `${item.ref} returned to the couple.`);
      setRejecting(null);
      setReason("");
      await load();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Finance"
        description="Verify proofs of payment, track collections against expected income, and reconcile every payment method."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => void load()}>
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
              Refresh
            </Button>
            <Link href="/admin/reports">
              <Button variant="outline" size="sm">
                <Download className="size-4" /> Reports
              </Button>
            </Link>
          </div>
        }
      />

      {error && (
        <Card className="mb-6 flex items-start gap-3 border-orange-200 bg-orange-50/70 p-5">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-semibold text-navy-900">{error}</p>
            <p className="mt-1 text-sm text-navy-600">
              No payment has been changed.
            </p>
          </div>
        </Card>
      )}

      {notice && (
        <Card className="mb-6 flex items-start gap-3 border-green-200 bg-green-50/70 p-5">
          <Check className="mt-0.5 size-5 shrink-0 text-green-600" />
          <p className="font-semibold text-navy-900">{notice}</p>
        </Card>
      )}

      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Money
          label="Expected"
          value={summary?.expectedUSD ?? 0}
          hint={`${summary?.registrations ?? 0} registration${
            summary?.registrations === 1 ? "" : "s"
          }`}
        />
        <Money
          label="Collected"
          value={summary?.collectedUSD ?? 0}
          hint={
            summary && summary.expectedUSD > 0
              ? `${Math.round(
                  (summary.collectedUSD / summary.expectedUSD) * 100,
                )}% of expected`
              : "—"
          }
          tone="green"
        />
        <Money
          label="Outstanding"
          value={summary?.outstandingUSD ?? 0}
          hint={`${summary?.partPaid ?? 0} part-paid`}
          tone="orange"
        />
        <Money
          label="Awaiting verification"
          value={queue.reduce((n, q) => n + q.amountUSD, 0)}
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
              Oldest first. A registration stays pending until a treasurer
              approves its proof.
            </p>
          </div>
          <Badge tone={queue.length ? "orange" : "green"}>
            {queue.length} pending
          </Badge>
        </div>

        {loading ? (
          <p className="p-8 text-center text-sm text-navy-500">Loading…</p>
        ) : queue.length === 0 ? (
          <p className="p-8 text-center text-sm text-navy-500">
            Nothing waiting — every submitted proof has been reviewed.
          </p>
        ) : (
          <ul className="divide-y divide-navy-50">
            {queue.map((p) => (
              <li key={p.paymentId} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-bold text-navy-900">{p.couple}</p>
                    <p className="font-mono text-xs text-navy-500">
                      {p.ref}
                      {p.reference ? ` · ${p.reference}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-navy-600">
                      {usd(p.amountUSD)} by {METHOD_LABELS[p.method]} ·{" "}
                      {p.congregation}
                    </p>
                    <p className="mt-0.5 text-xs text-navy-400">
                      Submitted{" "}
                      {new Date(p.submittedAt).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {p.paidUSD > 0 &&
                        ` · ${usd(p.paidUSD)} of ${usd(p.totalUSD)} already settled`}
                    </p>
                    {p.pop ? (
                      <a
                        href={p.pop.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
                      >
                        <FileText className="size-4" />
                        {p.pop.filename ?? "View proof of payment"}
                      </a>
                    ) : (
                      <p className="mt-2 text-sm font-semibold text-orange-600">
                        No proof attached
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy === p.paymentId}
                      onClick={() => {
                        setRejecting(p.paymentId);
                        setReason("");
                      }}
                    >
                      <X className="size-4" /> Reject
                    </Button>
                    <Button
                      variant="brand"
                      size="sm"
                      disabled={busy === p.paymentId}
                      onClick={() => void verify(p)}
                    >
                      <Check className="size-4" />
                      {busy === p.paymentId ? "Working…" : "Verify"}
                    </Button>
                  </div>
                </div>

                {rejecting === p.paymentId && (
                  <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-4">
                    <p className="text-sm font-semibold text-navy-800">
                      Why is this proof being rejected?
                    </p>
                    <p className="mt-0.5 text-xs text-navy-500">
                      The couple is emailed this reason and asked for a
                      replacement. Their registration is kept.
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
                        disabled={!reason.trim() || busy === p.paymentId}
                        onClick={() => void reject(p)}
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

      {/* Registration status */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Verified" value={summary?.verified ?? 0} tone="green" />
        <Stat label="Part-paid" value={summary?.partPaid ?? 0} tone="orange" />
        <Stat
          label="Awaiting verification"
          value={summary?.pending ?? 0}
          tone="brand"
        />
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "green" | "orange" | "brand";
}) {
  const toneMap = {
    green: "text-green-700",
    orange: "text-orange-600",
    brand: "text-brand-600",
  };
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-navy-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold", toneMap[tone])}>
        {value}
      </p>
      <p className="mt-0.5 text-sm text-navy-400">
        couple{value === 1 ? "" : "s"}
      </p>
    </Card>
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
