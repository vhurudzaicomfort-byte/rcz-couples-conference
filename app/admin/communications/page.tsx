"use client";

import { useMemo, useState } from "react";
import {
  MessageSquare,
  Send,
  Plus,
  Check,
  Clock3,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea, Field, Label } from "@/components/ui/input";
import {
  CAMPAIGNS,
  TEMPLATES,
  type Campaign,
  type Channel,
} from "@/lib/data/operations";
import { DEMO_REGISTRATIONS } from "@/lib/demo";
import { cn } from "@/lib/utils";

/** Audience segments, with live counts from the registration records. */
function segments() {
  const all = DEMO_REGISTRATIONS;
  return [
    { id: "all", label: "All couples", count: all.length },
    { id: "verified", label: "Verified", count: all.filter((r) => r.status === "Verified").length },
    { id: "deposit", label: "Deposit verified (balance due)", count: all.filter((r) => r.status === "Deposit verified").length },
    { id: "pending", label: "Pending verification", count: all.filter((r) => r.status === "Pending verification").length },
    { id: "unpaid", label: "No payment submitted", count: all.filter((r) => r.paid === 0).length },
    { id: "self-accom", label: "Self-arranged accommodation", count: all.filter((r) => r.accommodation === "Own arrangement").length },
  ];
}

const CHANNELS: Channel[] = ["WhatsApp", "SMS", "Email"];

export default function AdminCommunicationsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(CAMPAIGNS);
  const [composing, setComposing] = useState(false);
  const [channel, setChannel] = useState<Channel>("WhatsApp");
  const [segment, setSegment] = useState("all");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [emergency, setEmergency] = useState(false);

  const segs = useMemo(() => segments(), []);
  const activeSeg = segs.find((s) => s.id === segment);

  const sent = campaigns.filter((c) => c.status === "Sent");
  const totalDelivered = sent.reduce((s, c) => s + c.delivered, 0);
  const totalRecipients = sent.reduce((s, c) => s + c.recipients, 0);
  const deliveryRate = totalRecipients
    ? Math.round((totalDelivered / totalRecipients) * 100)
    : 0;

  function queue() {
    const c: Campaign = {
      id: `CMP-${String(campaigns.length + 1).padStart(3, "0")}`,
      name: name.trim() || "Untitled message",
      channel,
      segment: activeSeg?.label ?? "All couples",
      status: "Scheduled",
      scheduledFor: "Queued just now",
      recipients: activeSeg?.count ?? 0,
      delivered: 0,
      read: 0,
    };
    setCampaigns((prev) => [c, ...prev]);
    setComposing(false);
    setName("");
    setBody("");
    setEmergency(false);
  }

  return (
    <div>
      <PageHeader
        title="Communications"
        description="Reach couples on the channel they actually read. Every message targets a live segment drawn from registration records."
        actions={
          <Button
            variant="brand"
            size="sm"
            onClick={() => setComposing((v) => !v)}
          >
            <Plus className="size-4" /> New message
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Campaigns sent" value={String(sent.length)} hint="This cycle" />
        <Stat label="Messages delivered" value={String(totalDelivered)} hint={`${deliveryRate}% delivery rate`} tone="green" />
        <Stat label="Scheduled" value={String(campaigns.filter((c) => c.status === "Scheduled").length)} hint="Waiting to send" tone="brand" />
        <Stat label="Templates" value={String(TEMPLATES.length)} hint="Reusable messages" />
      </div>

      {composing && (
        <Card className="mt-6 p-5">
          <h2 className="text-lg font-bold text-navy-900">Compose</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Message name" htmlFor="cmp-name">
              <Input
                id="cmp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Final balance reminder"
              />
            </Field>
            <Field label="Channel" htmlFor="cmp-channel">
              <Select
                id="cmp-channel"
                value={channel}
                onChange={(e) => setChannel(e.target.value as Channel)}
              >
                {CHANNELS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field
            label="Audience"
            htmlFor="cmp-segment"
            hint={`${activeSeg?.count ?? 0} couples will receive this.`}
            className="mt-4"
          >
            <Select
              id="cmp-segment"
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
            >
              {segs.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.count})
                </option>
              ))}
            </Select>
          </Field>

          <div className="mt-4">
            <Label>Start from a template</Label>
            <div className="flex flex-wrap gap-2">
              {TEMPLATES.filter((t) => t.channel === channel).map((t) => (
                <button
                  key={t.id}
                  onClick={() => setBody(t.body)}
                  className="rounded-lg bg-navy-50 px-3 py-1.5 text-sm font-semibold text-navy-600 transition-colors hover:bg-navy-100"
                >
                  {t.name}
                </button>
              ))}
              {TEMPLATES.filter((t) => t.channel === channel).length === 0 && (
                <p className="text-sm text-navy-400">
                  No templates for {channel} yet.
                </p>
              )}
            </div>
          </div>

          <Field
            label="Message"
            htmlFor="cmp-body"
            hint="Placeholders: {{first_name}}, {{couple_id}}, {{balance}}"
            className="mt-4"
          >
            <Textarea
              id="cmp-body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message…"
            />
          </Field>

          <label className="mt-4 flex items-start gap-2.5 rounded-2xl border border-orange-200 bg-orange-50/60 p-3 text-sm text-navy-700">
            <input
              type="checkbox"
              checked={emergency}
              onChange={(e) => setEmergency(e.target.checked)}
              className="mt-0.5 size-4 rounded border-navy-300 text-orange-600 focus:ring-orange-500"
            />
            <span>
              <strong>Send as an emergency alert.</strong> Bypasses channel
              preferences, quiet hours and marketing opt-outs. Reserve this for
              genuine safety messages.
            </span>
          </label>

          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setComposing(false)}>
              Cancel
            </Button>
            <Button
              variant={emergency ? "destructive" : "brand"}
              onClick={queue}
              disabled={!body.trim()}
            >
              <Send className="size-4" />
              {emergency ? "Send emergency alert" : "Queue message"}
            </Button>
          </div>
        </Card>
      )}

      {/* Segments */}
      <Card className="mt-6 p-5">
        <h2 className="text-lg font-bold text-navy-900">Audience segments</h2>
        <p className="mt-0.5 text-sm text-navy-500">
          Counts update automatically as registrations change.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {segs.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between rounded-2xl border border-navy-100 px-4 py-3"
            >
              <span className="text-sm font-semibold text-navy-700">
                {s.label}
              </span>
              <span className="text-lg font-extrabold text-navy-900">
                {s.count}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Campaigns */}
      <Card className="mt-6 p-0">
        <div className="border-b border-navy-100 p-5">
          <h2 className="text-lg font-bold text-navy-900">Message history</h2>
        </div>
        <ul className="divide-y divide-navy-50">
          {campaigns.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-4 p-5">
              <div
                className={cn(
                  "flex size-11 shrink-0 items-center justify-center rounded-xl",
                  c.channel === "WhatsApp"
                    ? "bg-green-50 text-green-600"
                    : c.channel === "SMS"
                      ? "bg-brand-50 text-brand-600"
                      : "bg-navy-100 text-navy-700",
                )}
              >
                <MessageSquare className="size-5" />
              </div>
              <div className="min-w-48 flex-1">
                <p className="font-bold text-navy-900">{c.name}</p>
                <p className="text-sm text-navy-500">
                  {c.channel} · {c.segment}
                </p>
              </div>
              <div className="text-sm text-navy-500">
                {c.status === "Sent" ? (
                  <>
                    <span className="font-semibold text-navy-800">
                      {c.delivered}/{c.recipients}
                    </span>{" "}
                    delivered · {c.read} read
                  </>
                ) : (
                  `${c.recipients} recipients`
                )}
              </div>
              <StatusBadge campaign={c} />
            </li>
          ))}
        </ul>
      </Card>

      {/* Templates */}
      <Card className="mt-6 p-0">
        <div className="border-b border-navy-100 p-5">
          <h2 className="text-lg font-bold text-navy-900">Templates</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            Reusable messages for the recurring moments in the registration
            journey.
          </p>
        </div>
        <ul className="divide-y divide-navy-50">
          {TEMPLATES.map((t) => (
            <li key={t.id} className="flex items-start gap-3 p-5">
              <FileText className="mt-0.5 size-4 shrink-0 text-navy-400" />
              <div>
                <p className="font-semibold text-navy-900">
                  {t.name}
                  <span className="ml-2 text-xs font-semibold text-navy-400">
                    {t.channel}
                  </span>
                </p>
                <p className="mt-1 text-sm text-navy-600">{t.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function StatusBadge({ campaign }: { campaign: Campaign }) {
  if (campaign.status === "Sent")
    return (
      <Badge tone="green">
        <Check className="size-3" /> Sent {campaign.sentOn}
      </Badge>
    );
  if (campaign.status === "Scheduled")
    return (
      <Badge tone="brand">
        <Clock3 className="size-3" /> {campaign.scheduledFor}
      </Badge>
    );
  return (
    <Badge tone="neutral">
      <AlertTriangle className="size-3" /> Draft
    </Badge>
  );
}

function Stat({
  label,
  value,
  hint,
  tone = "navy",
}: {
  label: string;
  value: string;
  hint: string;
  tone?: "navy" | "green" | "brand";
}) {
  const toneMap = {
    navy: "text-navy-900",
    green: "text-green-700",
    brand: "text-brand-600",
  };
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-navy-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-extrabold", toneMap[tone])}>
        {value}
      </p>
      <p className="mt-0.5 text-sm text-navy-400">{hint}</p>
    </Card>
  );
}
