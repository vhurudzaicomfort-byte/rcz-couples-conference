"use client";

import { useCallback, useEffect, useState } from "react";
import {
  UserPlus, Loader2, AlertCircle, Copy, Check, MessageCircle,
  Mail, Clock, CheckCircle2, Eye,
} from "lucide-react";

import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONFERENCE } from "@/lib/conference";

/**
 * Inviting another couple.
 *
 * A church conference fills by word of mouth: someone who has registered
 * tells the next couple. This makes that a link they can paste into a
 * WhatsApp group, and lets them see whether anything came of it.
 *
 * It is not a gate. An invitation changes nothing about what the new
 * couple pays or may do — registration is open to anyone with the address.
 * It records a connection, which is why nothing here warns about expiry or
 * reserved places: there are none.
 */

type Invitation = {
  id: string;
  code: string;
  invitee_name: string | null;
  invitee_email: string | null;
  sent_at: string | null;
  opened_at: string | null;
  created_at: string;
  registered_ref: string | null;
  registered_couple: string | null;
};

export default function InvitePage() {
  const [rows, setRows] = useState<Invitation[]>([]);
  const [stats, setStats] = useState({ sent: 0, opened: 0, registered: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/portal/invitations");
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not load your invitations.");
      else {
        setRows(b.invitations ?? []);
        setStats(b.stats ?? { sent: 0, opened: 0, registered: 0 });
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const linkFor = (code: string) =>
    typeof window === "undefined" ? "" : `${window.location.origin}/register?invite=${code}`;

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/portal/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not create that invitation.");
      else {
        setFresh(b.code);
        setName("");
        setEmail("");
        await load();
      }
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(linkFor(code));
      setCopied(code);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* the link is on screen to select by hand */
    }
  }

  const whatsapp = (code: string) =>
    `https://wa.me/?text=${encodeURIComponent(
      `We are going to the ${CONFERENCE.shortName} Annual Couples Conference ${CONFERENCE.edition} — ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}. Come with us: ${linkFor(code)}`,
    )}`;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Invite another couple"
        description="Share the conference with couples you would like beside you in Masvingo."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </Card>
      ) : null}

      <Card className="p-5">
        <form onSubmit={create}>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 rounded-xl bg-brand-50 p-2.5 text-brand-600 dark:bg-brand-500/15">
              <UserPlus className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-bold text-navy-900">Create an invitation</h2>
              <p className="mt-1 text-sm text-navy-500">
                Add an email address and we will send it for you, or leave both
                blank and simply share the link yourself.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium text-navy-700">
              Their names <span className="font-normal text-navy-400">(optional)</span>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tendai & Rufaro"
                className="mt-1.5"
              />
            </label>
            <label className="text-sm font-medium text-navy-700">
              Their email <span className="font-normal text-navy-400">(optional)</span>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="mt-1.5"
              />
            </label>
          </div>

          <Button type="submit" variant="brand" disabled={busy} className="mt-4">
            {busy ? "Creating…" : "Create invitation"}
          </Button>
        </form>
      </Card>

      {stats.sent > 0 ? (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: "Created", value: stats.sent, icon: Mail },
            { label: "Opened", value: stats.opened, icon: Eye },
            { label: "Registered", value: stats.registered, icon: CheckCircle2 },
          ].map((s) => (
            <Card key={s.label} className="p-4">
              <s.icon className="size-4 text-navy-400" aria-hidden />
              <p className="mt-2 text-2xl font-extrabold text-navy-900">{s.value}</p>
              <p className="text-xs text-navy-500">{s.label}</p>
            </Card>
          ))}
        </div>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </div>
      ) : rows.length === 0 ? (
        <Card className="mt-4 px-6 py-12 text-center">
          <UserPlus className="mx-auto size-8 text-navy-300" aria-hidden />
          <p className="mt-3 font-semibold text-navy-800">No invitations yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-navy-500">
            Most couples come because another couple asked them. Create one
            above and share it however you normally talk to them.
          </p>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((r) => (
            <Card
              key={r.id}
              className={
                r.code === fresh
                  ? "border-brand-300 bg-brand-50/40 p-4 dark:border-brand-500/40 dark:bg-brand-500/10"
                  : "p-4"
              }
            >
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-navy-900">
                    {r.invitee_name || r.invitee_email || "Shareable invitation"}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-navy-500">{r.code}</p>
                </div>

                {r.registered_couple ? (
                  <Badge tone="green">
                    <CheckCircle2 className="size-3.5" aria-hidden /> Registered
                  </Badge>
                ) : r.opened_at ? (
                  <Badge tone="navy">
                    <Eye className="size-3.5" aria-hidden /> Opened
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    <Clock className="size-3.5" aria-hidden /> Not opened yet
                  </Badge>
                )}
              </div>

              {r.registered_couple ? (
                <p className="mt-2 text-sm text-navy-600">
                  <strong className="text-navy-800">{r.registered_couple}</strong>{" "}
                  registered — {r.registered_ref}
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => copy(r.code)}>
                    {copied === r.code ? (
                      <>
                        <Check className="size-4" aria-hidden /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-4" aria-hidden /> Copy link
                      </>
                    )}
                  </Button>
                  <a
                    href={whatsapp(r.code)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-green-300 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-100 dark:border-green-500/30 dark:bg-green-500/10 dark:text-green-300"
                  >
                    <MessageCircle className="size-4" aria-hidden /> WhatsApp
                  </a>
                  {r.sent_at ? (
                    <span className="text-xs text-navy-500">
                      Emailed {new Date(r.sent_at).toLocaleDateString("en-GB")}
                    </span>
                  ) : null}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
