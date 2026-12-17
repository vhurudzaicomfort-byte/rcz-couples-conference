"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Inbox,
  RefreshCw,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Mail,
  Phone,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ENQUIRY_TOPICS } from "@/lib/conference";

type Enquiry = {
  id: string;
  ref: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  source: string;
  status: "NEW" | "OPEN" | "ANSWERED" | "CLOSED";
  replyCount: number;
  registrationRef: string | null;
  createdAt: string;
};

type ThreadMessage = {
  id: string;
  author_kind: "VISITOR" | "STAFF";
  author_label: string;
  body: string;
  created_at: string;
};

const FILTERS = [
  { value: "ALL", label: "All" },
  { value: "NEW", label: "Waiting" },
  { value: "ANSWERED", label: "Answered" },
  { value: "CLOSED", label: "Closed" },
] as const;

function topicLabel(value: string) {
  return ENQUIRY_TOPICS.find((t) => t.value === value)?.label ?? value;
}

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminEnquiriesPage() {
  const [filter, setFilter] = useState<string>("ALL");
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [summary, setSummary] = useState<Record<string, string> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [openId, setOpenId] = useState<string | null>(null);
  const [thread, setThread] = useState<ThreadMessage[]>([]);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/enquiries?status=${filter}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "Could not load enquiries.");
        setLoading(false);
        return;
      }
      const body = await res.json();
      setRows(body.enquiries ?? []);
      setSummary(body.summary ?? null);
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function openThread(id: string) {
    setOpenId(id);
    setThread([]);
    setReply("");
    const res = await fetch(`/api/admin/enquiries/${id}`);
    if (res.ok) {
      const body = await res.json();
      setThread(body.messages ?? []);
    }
  }

  async function send(id: string) {
    if (!reply.trim() || sending) return;
    setSending(true);
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reply: reply.trim() }),
    });
    if (res.ok) {
      const body = await res.json();
      setThread(body.messages ?? []);
      setReply("");
      void load();
    }
    setSending(false);
  }

  async function mark(id: string, status: string) {
    await fetch(`/api/admin/enquiries/${id}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    void load();
  }

  return (
    <div>
      <PageHeader
        title="Enquiries"
        description="Every question from the website, with the reply sent by email from the conference address."
        actions={
          <Button variant="outline" size="sm" onClick={() => void load()}>
            <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            Refresh
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[
          { label: "Waiting", value: summary?.waiting ?? "—", tone: "text-orange-600" },
          { label: "Answered", value: summary?.answered ?? "—", tone: "text-emerald-600" },
          { label: "Closed", value: summary?.closed ?? "—", tone: "text-navy-500" },
          { label: "Total", value: summary?.total ?? "—", tone: "text-navy-900" },
        ].map((s) => (
          <Card key={s.label} className="p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-navy-400">
              {s.label}
            </p>
            <p className={cn("mt-1 text-3xl font-extrabold", s.tone)}>{s.value}</p>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-colors",
              filter === f.value
                ? "bg-navy-900 text-white"
                : "border border-navy-200 text-navy-600 hover:bg-navy-50",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error ? (
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      {!error && rows.length === 0 && !loading ? (
        <Card className="p-12 text-center">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
            <Inbox className="size-7" />
          </span>
          <p className="mt-4 font-bold text-navy-900">Nothing waiting</p>
          <p className="mt-1 text-sm text-navy-500">
            Questions sent from the website arrive here.
          </p>
        </Card>
      ) : null}

      <div className="space-y-3">
        {rows.map((e) => {
          const isOpen = openId === e.id;
          const waiting = e.status === "NEW" || e.status === "OPEN";
          return (
            <Card key={e.id} className="overflow-hidden p-0">
              <button
                type="button"
                onClick={() => (isOpen ? setOpenId(null) : void openThread(e.id))}
                className="flex w-full items-start gap-4 p-5 text-left hover:bg-navy-50/50"
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider",
                    waiting
                      ? "bg-orange-100 text-orange-700"
                      : e.status === "ANSWERED"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-navy-100 text-navy-600",
                  )}
                >
                  {waiting ? "Waiting" : e.status.toLowerCase()}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-bold text-navy-900">{e.name}</span>
                    <span className="text-xs font-semibold text-navy-400">
                      {e.ref} · {topicLabel(e.topic)}
                      {e.registrationRef ? ` · ${e.registrationRef}` : ""}
                    </span>
                  </span>
                  <span className="mt-1 line-clamp-2 block text-sm text-navy-600">
                    {e.message}
                  </span>
                </span>

                <span className="shrink-0 text-right text-xs text-navy-400">
                  {when(e.createdAt)}
                  {e.replyCount > 0 ? (
                    <span className="mt-1 block font-semibold text-emerald-600">
                      {e.replyCount} repl{e.replyCount === 1 ? "y" : "ies"}
                    </span>
                  ) : null}
                </span>
              </button>

              {isOpen ? (
                <div className="border-t border-navy-100 bg-navy-50/40 p-5">
                  <div className="mb-4 flex flex-wrap gap-4 text-sm">
                    <a
                      href={`mailto:${e.email}`}
                      className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
                    >
                      <Mail className="size-4" /> {e.email}
                    </a>
                    {e.phone ? (
                      <a
                        href={`tel:${e.phone}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"
                      >
                        <Phone className="size-4" /> {e.phone}
                      </a>
                    ) : null}
                  </div>

                  <div className="space-y-3">
                    {thread.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          "max-w-[85%] rounded-2xl px-4 py-3 text-sm",
                          m.author_kind === "STAFF"
                            ? "ml-auto bg-brand-600 text-white"
                            : "bg-white text-navy-800 shadow-soft",
                        )}
                      >
                        <p className="whitespace-pre-wrap">{m.body}</p>
                        <p
                          className={cn(
                            "mt-1.5 text-[11px]",
                            m.author_kind === "STAFF"
                              ? "text-white/70"
                              : "text-navy-400",
                          )}
                        >
                          {m.author_label} · {when(m.created_at)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4">
                    <textarea
                      rows={3}
                      value={reply}
                      onChange={(ev) => setReply(ev.target.value)}
                      placeholder="Write a reply — it is emailed to them from the conference address."
                      className="w-full resize-none rounded-xl border border-navy-200 bg-white px-3.5 py-2.5 text-sm focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-500/15"
                    />
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button
                        variant="brand"
                        size="sm"
                        onClick={() => void send(e.id)}
                        disabled={sending || reply.trim().length < 2}
                      >
                        {sending ? (
                          <>
                            Sending <Loader2 className="size-4 animate-spin" />
                          </>
                        ) : (
                          <>
                            Send reply <Send className="size-4" />
                          </>
                        )}
                      </Button>
                      {e.status !== "CLOSED" ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void mark(e.id, "CLOSED")}
                        >
                          <CheckCircle2 className="size-4" /> Close
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void mark(e.id, "OPEN")}
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
