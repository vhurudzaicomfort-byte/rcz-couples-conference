"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, AlertCircle, Mail, CheckCircle2, XCircle, Clock, MinusCircle } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Select } from "@/components/ui/input";

/**
 * The email log.
 *
 * What the conference has actually sent — not a composer for messages
 * nobody can send. Every send is written here before it is attempted, so a
 * SKIPPED row means SMTP was not configured at the time and that couple
 * never received anything. That is the single most useful fact on this
 * screen, so it is not hidden behind a filter.
 */
type Row = {
  id: string;
  to: string;
  subject: string;
  template: string;
  status: string;
  error: string | null;
  created_at: string;
  sent_at: string | null;
};

const LOOK: Record<string, { tone: "green" | "red" | "orange" | "neutral"; icon: typeof Mail }> = {
  SENT: { tone: "green", icon: CheckCircle2 },
  FAILED: { tone: "red", icon: XCircle },
  PENDING: { tone: "orange", icon: Clock },
  SKIPPED: { tone: "neutral", icon: MinusCircle },
};

export default function CommunicationsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [summary, setSummary] = useState<{ status: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/communications");
        const b = await res.json().catch(() => null);
        if (!res.ok) setError(b?.error ?? "Could not load the email log.");
        else {
          setRows(b.emails ?? []);
          setSummary(b.summary ?? []);
        }
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (!s ||
          r.to.toLowerCase().includes(s) ||
          r.subject.toLowerCase().includes(s) ||
          r.template.toLowerCase().includes(s)),
    );
  }, [rows, q, status]);

  const notDelivered = rows.filter(
    (r) => r.status === "SKIPPED" || r.status === "FAILED",
  ).length;

  return (
    <div>
      <PageHeader
        title="Communications"
        description="Every email the conference has sent, and every one it could not."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      {notDelivered > 0 ? (
        <Card className="mb-4 flex items-start gap-3 border-orange-200 bg-orange-50 p-5 text-sm text-orange-900">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>
            <strong>
              {notDelivered} message{notDelivered === 1 ? "" : "s"} never reached
              anyone.
            </strong>{" "}
            Skipped means email was not configured when it was queued; failed
            means the server refused it. The couples concerned heard nothing.
          </span>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-4">
        {["SENT", "SKIPPED", "FAILED", "PENDING"].map((s) => (
          <Card key={s} className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              {s.toLowerCase()}
            </p>
            <p className="mt-2 text-3xl font-extrabold text-navy-900">
              {summary.find((x) => x.status === s)?.count ?? 0}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by recipient, subject or template…"
            className="flex-1"
            aria-label="Search emails"
          />
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="sm:w-48"
            aria-label="Filter by status"
          >
            <option value="all">All statuses</option>
            <option value="SENT">Sent</option>
            <option value="SKIPPED">Skipped</option>
            <option value="FAILED">Failed</option>
            <option value="PENDING">Pending</option>
          </Select>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="mt-4 px-6 py-14 text-center">
          <Mail className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">
            {rows.length === 0 ? "No emails sent yet" : "Nothing matches"}
          </p>
        </Card>
      ) : (
        <Card className="mt-4 overflow-hidden">
          <ul className="divide-y divide-navy-100">
            {filtered.map((r) => {
              const look = LOOK[r.status] ?? LOOK.PENDING;
              const Icon = look.icon;
              return (
                <li key={r.id} className="flex items-start gap-4 px-5 py-4">
                  <Icon className="mt-0.5 size-4 shrink-0 text-navy-400" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-navy-900">
                      {r.subject}
                    </p>
                    <p className="truncate text-sm text-navy-500">{r.to}</p>
                    <p className="mt-1 text-xs text-navy-400">
                      {r.template} ·{" "}
                      {new Date(r.created_at).toLocaleString("en-GB")}
                    </p>
                    {r.error ? (
                      <p className="mt-1.5 text-xs text-red-700">{r.error}</p>
                    ) : null}
                  </div>
                  <Badge tone={look.tone}>{r.status.toLowerCase()}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
