"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Download, Plus, Loader2, AlertCircle, Users, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { cn, usd, coupleInitials } from "@/lib/utils";

/**
 * Registrations.
 *
 * This screen listed ten invented couples with plausible references and
 * payment states, on a live console, after the conference had opened for
 * real bookings. Staff had no way to tell the fiction from the two real
 * registrations behind it.
 *
 * Every row now comes from the database. Where there are none, it says so.
 */

type DbStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "PART_PAID"
  | "REJECTED"
  | "CANCELLED";

type Registration = {
  id: string;
  ref: string;
  name: string;
  congregation: string;
  city: string | null;
  email: string;
  paidCents: number;
  totalCents: number;
  status: DbStatus;
};

// The database speaks in enum values; staff speak in English.
const LABEL: Record<DbStatus, string> = {
  VERIFIED: "Verified",
  PART_PAID: "Deposit verified",
  PENDING_VERIFICATION: "Pending verification",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

const TONE: Record<DbStatus, "green" | "navy" | "orange" | "red" | "neutral"> = {
  VERIFIED: "green",
  PART_PAID: "navy",
  PENDING_VERIFICATION: "orange",
  REJECTED: "red",
  CANCELLED: "neutral",
};

export default function AdminAttendeesPage() {
  const [rows, setRows] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | DbStatus>("all");

  /* Removal. `target` doubles as the open/closed state of the panel. */
  const [target, setTarget] = useState<Registration | null>(null);
  const [confirmRef, setConfirmRef] = useState("");
  const [reason, setReason] = useState("");
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  function openRemove(r: Registration) {
    setTarget(r);
    setConfirmRef("");
    setReason("");
    setRemoveError(null);
  }

  async function confirmRemove() {
    if (!target) return;
    setRemoving(true);
    setRemoveError(null);
    try {
      const res = await fetch(`/api/admin/registrations/${target.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmRef, reason }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setRemoveError(body?.error ?? "Could not remove that registration.");
      } else {
        setRows((prev) => prev.filter((r) => r.id !== target.id));
        setTarget(null);
      }
    } catch {
      setRemoveError("Could not reach the server.");
    }
    setRemoving(false);
  }

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/registrations");
        const body = await res.json().catch(() => null);
        if (!res.ok) setError(body?.error ?? "Could not load registrations.");
        else setRows(body.registrations ?? []);
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.ref.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q);
      return matchesQuery && (status === "all" || r.status === status);
    });
  }, [rows, query, status]);

  function exportCsv() {
    const head = "Reference,Couple,Congregation,City,Email,Paid,Fee,Status";
    const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const body = filtered
      .map((r) =>
        [
          r.ref,
          r.name,
          r.congregation,
          r.city ?? "",
          r.email,
          (r.paidCents / 100).toFixed(2),
          (r.totalCents / 100).toFixed(2),
          LABEL[r.status],
        ]
          .map((v) => esc(String(v)))
          .join(","),
      )
      .join("\n");
    const blob = new Blob([`${head}\n${body}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Registrations"
        description="Every couple registered for the conference, live from the database."
        actions={
          <>
            <button
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Download className="size-4" /> Export
            </button>
            <Link
              href="/register"
              className={buttonVariants({ variant: "brand", size: "sm" })}
            >
              <Plus className="size-4" /> Add registration
            </Link>
          </>
        }
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by couple, reference or email…"
              className="pl-10"
              aria-label="Search registrations"
            />
          </div>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value as "all" | DbStatus)}
            aria-label="Filter by status"
            className="sm:w-52"
          >
            <option value="all">All statuses</option>
            <option value="VERIFIED">Verified</option>
            <option value="PART_PAID">Deposit verified</option>
            <option value="PENDING_VERIFICATION">Pending verification</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>
      </Card>

      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <h3 className="font-bold text-navy-900">
            {loading
              ? "Loading…"
              : `${filtered.length} registration${filtered.length === 1 ? "" : "s"}`}
          </h3>
          <span className="text-sm text-navy-400">
            {status === "all" ? "All statuses" : LABEL[status]}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center border-t border-navy-100 py-16 text-navy-500">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-t border-navy-100 text-left">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  <th className="px-5 py-3">Couple</th>
                  <th className="px-5 py-3">Congregation</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-16 text-center">
                      <Users className="mx-auto size-8 text-navy-300" />
                      <p className="mt-3 text-sm font-semibold text-navy-900">
                        {rows.length === 0
                          ? "No registrations yet"
                          : "No registrations found"}
                      </p>
                      <p className="mt-1 text-sm text-navy-500">
                        {rows.length === 0
                          ? "Couples who register will appear here."
                          : "Try a different search term or clear the status filter."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((r) => {
                    const pct =
                      r.totalCents > 0 ? (r.paidCents / r.totalCents) * 100 : 0;
                    return (
                      <tr key={r.id} className="transition-colors hover:bg-navy-50/60">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                              {coupleInitials(r.name)}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-navy-900">
                                {r.name}
                              </p>
                              <p className="text-xs text-navy-400">{r.ref}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-semibold text-navy-700">
                            {r.congregation}
                          </p>
                          {r.city ? (
                            <p className="text-xs text-navy-400">{r.city}</p>
                          ) : null}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-semibold text-navy-900">
                            {usd(r.paidCents / 100)}
                            <span className="font-medium text-navy-400">
                              {" "}
                              / {usd(r.totalCents / 100)}
                            </span>
                          </p>
                          <Progress
                            value={pct}
                            tone={pct >= 100 ? "green" : pct > 0 ? "orange" : "navy"}
                            className={cn("mt-1.5 h-1.5 w-32")}
                          />
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge tone={TONE[r.status]}>{LABEL[r.status]}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/admin/finance?ref=${encodeURIComponent(r.ref)}`}
                              className={buttonVariants({ variant: "ghost", size: "sm" })}
                            >
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => openRemove(r)}
                              aria-label={`Remove ${r.name} (${r.ref})`}
                              title="Remove this registration"
                              className="rounded-lg p-2 text-navy-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:hover:bg-red-500/15"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* The old pager offered pages 2 and 3 of a ten-row fixture. Every
            registration is loaded, so a count is the honest thing to show. */}
        {!loading && rows.length > 0 ? (
          <div className="border-t border-navy-100 px-5 py-4">
            <p className="text-sm text-navy-400">
              Showing {filtered.length} of {rows.length}
            </p>
          </div>
        ) : null}
      </Card>

      {/* Removal confirmation.
          Typing the reference is deliberate friction: a yes/no dialog is
          dismissed by reflex, and this table will eventually hold hundreds
          of real couples a row apart from each other. */}
      {target ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && !removing) setTarget(null);
          }}
        >
          <Card className="w-full max-w-md p-6">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 rounded-full bg-red-50 p-2 text-red-600 dark:bg-red-500/15">
                <Trash2 className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h2 id="remove-title" className="text-lg font-semibold text-navy-900">
                  Remove this registration?
                </h2>
                <p className="mt-1 text-sm text-navy-500">
                  <span className="font-medium text-navy-700">{target.name}</span>{" "}
                  — {target.ref}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm text-navy-500">
              This deletes the couple, their payment records, credential and any
              room allocation. It cannot be undone. Correspondence and award
              nominations are kept, and the removal is written to the audit log.
            </p>

            <label className="mt-5 block text-sm font-medium text-navy-700">
              Type <span className="font-mono text-navy-900">{target.ref}</span> to
              confirm
              <Input
                value={confirmRef}
                onChange={(e) => setConfirmRef(e.target.value)}
                placeholder={target.ref}
                autoFocus
                className="mt-1.5"
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-navy-700">
              Reason
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. test record, or duplicate of RCI-2027-0004"
                className="mt-1.5"
              />
            </label>

            {removeError ? (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/15 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{removeError}</span>
              </p>
            ) : null}

            <div className="mt-6 flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setTarget(null)}
                disabled={removing}
              >
                Keep it
              </Button>
              <Button
                onClick={confirmRemove}
                disabled={
                  removing ||
                  reason.trim().length < 3 ||
                  confirmRef.trim().toUpperCase() !== target.ref.toUpperCase()
                }
                className="bg-red-600 text-white hover:bg-red-700"
              >
                {removing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Removing…
                  </>
                ) : (
                  "Remove permanently"
                )}
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
