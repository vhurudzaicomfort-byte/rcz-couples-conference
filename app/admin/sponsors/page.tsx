"use client";

import { useEffect, useState } from "react";
import {
  Handshake,
  Loader2,
  Upload,
  FileText,
  ImageIcon,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { SPONSOR_TIERS } from "@/lib/conference";
import { cn } from "@/lib/utils";

/**
 * The sponsor register.
 *
 * Shows the whole pipeline, not just confirmed backers: an enquiry nobody
 * has answered is the most useful row on this page, which is why the list
 * sorts unanswered first.
 */

type Asset = {
  id: string;
  kind: "LOGO" | "POP";
  filename: string;
  mime_type: string;
  byte_size: number;
  uploaded_at: string;
};

type Sponsor = {
  id: string;
  ref: string;
  organisation: string;
  contact_name: string;
  email: string;
  phone: string | null;
  website: string | null;
  tier: string;
  status: "ENQUIRY" | "CONTACTED" | "CONFIRMED" | "DECLINED";
  intent: string | null;
  blurb: string | null;
  amount_cents: number | null;
  notes: string | null;
  created_at: string;
  assets: Asset[];
};

type Summary = {
  tier: string;
  enquiries: number;
  confirmed: number;
  confirmedCents: number | null;
};

const STATUS_TONE: Record<Sponsor["status"], "orange" | "brand" | "green" | "neutral"> = {
  ENQUIRY: "orange",
  CONTACTED: "brand",
  CONFIRMED: "green",
  DECLINED: "neutral",
};

const money = (cents: number | null) =>
  cents === null
    ? "—"
    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
        cents / 100,
      );

export default function AdminSponsorsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [summary, setSummary] = useState<Summary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/sponsors");
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        setError(b?.error ?? "Could not load the sponsor register.");
      } else {
        const data = await res.json();
        setSponsors(data.sponsors ?? []);
        setSummary(data.summary ?? []);
        setError(null);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  const totalConfirmed = summary.reduce((n, s) => n + s.confirmed, 0);
  const totalOpen = summary.reduce((n, s) => n + s.enquiries, 0);
  const raisedCents = summary.reduce((n, s) => n + (s.confirmedCents ?? 0), 0);
  const anyAmount = summary.some((s) => s.confirmedCents !== null);

  return (
    <div>
      <PageHeader
        title="Sponsors"
        description="Every enquiry and confirmed partnership, with logos and proof of payment on file."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      {/* ---- Summary ---- */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Open enquiries
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{totalOpen}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Confirmed sponsors
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{totalConfirmed}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Confirmed value
          </p>
          {/* An unpriced sponsorship contributes nothing rather than a zero:
              "$0.00" would read as failure instead of as work in progress. */}
          <p className="mt-2 text-3xl font-extrabold text-navy-900">
            {anyAmount ? money(raisedCents) : "TBA"}
          </p>
        </Card>
      </div>

      {/* ---- By tier ---- */}
      <Card className="mt-4 p-5">
        <h2 className="text-sm font-bold text-navy-900">By tier</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SPONSOR_TIERS.map((t) => {
            const row = summary.find((s) => s.tier === t.id);
            return (
              <div key={t.id} className="rounded-xl border border-navy-100 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-navy-500">
                  {t.name}
                </p>
                <p className="mt-2 text-sm text-navy-700">
                  <span className="font-bold text-navy-900">{row?.confirmed ?? 0}</span>{" "}
                  confirmed
                  {row?.enquiries ? (
                    <> · {row.enquiries} open</>
                  ) : null}
                </p>
                <p className="mt-1 text-xs text-navy-500">
                  {row?.confirmedCents != null ? money(row.confirmedCents) : "Amount TBA"}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      {/* ---- Register ---- */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
          <span className="ml-2 text-sm">Loading…</span>
        </div>
      ) : sponsors.length === 0 ? (
        <Card className="mt-4 p-10 text-center">
          <Handshake className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">No sponsors yet</p>
          <p className="mt-1 text-sm text-navy-500">
            Enquiries from the public sponsorship page land here.
          </p>
        </Card>
      ) : (
        <div className="mt-4 space-y-3">
          {sponsors.map((s) => (
            <SponsorCard
              key={s.id}
              sponsor={s}
              expanded={open === s.id}
              onToggle={() => setOpen(open === s.id ? null : s.id)}
              onSaved={load}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SponsorCard({
  sponsor,
  expanded,
  onToggle,
  onSaved,
}: {
  sponsor: Sponsor;
  expanded: boolean;
  onToggle: () => void;
  onSaved: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<"LOGO" | "POP" | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const logo = sponsor.assets.find((a) => a.kind === "LOGO");
  const pops = sponsor.assets.filter((a) => a.kind === "POP");

  async function save(form: HTMLFormElement) {
    setSaving(true);
    setMsg(null);
    const fd = new FormData(form);
    const raw = String(fd.get("amount") ?? "").trim();

    const res = await fetch(`/api/admin/sponsors/${sponsor.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tier: fd.get("tier"),
        status: fd.get("status"),
        blurb: String(fd.get("blurb") ?? ""),
        notes: String(fd.get("notes") ?? ""),
        // Empty clears the figure back to "not agreed yet" rather than zero.
        amount: raw === "" ? null : Number(raw),
      }),
    });
    setSaving(false);
    setMsg(res.ok ? "Saved." : "Could not save that.");
    if (res.ok) onSaved();
  }

  async function upload(kind: "LOGO" | "POP", file: File) {
    setUploading(kind);
    setMsg(null);
    const fd = new FormData();
    fd.set("kind", kind);
    fd.set("file", file);
    const res = await fetch(`/api/admin/sponsors/${sponsor.id}`, {
      method: "POST",
      body: fd,
    });
    const body = await res.json().catch(() => null);
    setUploading(null);
    setMsg(res.ok ? "Uploaded." : (body?.error ?? "Upload failed."));
    if (res.ok) onSaved();
  }

  return (
    <Card className="overflow-hidden p-0">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-navy-50/50"
      >
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy-50">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/admin/sponsors/assets/${logo.id}`}
              alt=""
              className="size-full object-contain p-1"
            />
          ) : (
            <Handshake className="size-5 text-navy-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-navy-900">{sponsor.organisation}</p>
          <p className="truncate text-sm text-navy-500">
            {sponsor.contact_name} · {sponsor.email}
          </p>
        </div>

        <div className="hidden shrink-0 text-right sm:block">
          <p className="font-mono text-xs text-navy-400">{sponsor.ref}</p>
          <p className="text-sm font-semibold text-navy-700">
            {money(sponsor.amount_cents)}
          </p>
        </div>

        <Badge tone="navy" className="shrink-0 capitalize">{sponsor.tier}</Badge>
        <Badge tone={STATUS_TONE[sponsor.status]} className="shrink-0">
          {sponsor.status.toLowerCase()}
        </Badge>
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-navy-400 transition-transform",
            expanded && "rotate-180",
          )}
        />
      </button>

      {expanded ? (
        <div className="border-t border-navy-100 bg-navy-50/30 p-5">
          {sponsor.intent ? (
            <div className="mb-5 rounded-xl border-l-2 border-brand-400 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                What they told us
              </p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm text-navy-700">
                {sponsor.intent}
              </p>
            </div>
          ) : null}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save(e.currentTarget);
            }}
            className="grid gap-4 sm:grid-cols-2"
          >
            <div>
              <Label htmlFor={`tier-${sponsor.id}`}>Tier</Label>
              <Select id={`tier-${sponsor.id}`} name="tier" defaultValue={sponsor.tier}>
                {SPONSOR_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
                <option value="partner">Partner (in kind)</option>
              </Select>
            </div>

            <div>
              <Label htmlFor={`status-${sponsor.id}`}>Status</Label>
              <Select id={`status-${sponsor.id}`} name="status" defaultValue={sponsor.status}>
                <option value="ENQUIRY">Enquiry</option>
                <option value="CONTACTED">Contacted</option>
                <option value="CONFIRMED">Confirmed — shows publicly</option>
                <option value="DECLINED">Declined</option>
              </Select>
            </div>

            <div>
              <Label htmlFor={`amount-${sponsor.id}`}>Agreed amount (USD)</Label>
              <Input
                id={`amount-${sponsor.id}`}
                name="amount"
                type="number"
                min={0}
                step="0.01"
                defaultValue={
                  sponsor.amount_cents === null ? "" : sponsor.amount_cents / 100
                }
                placeholder="Leave blank if not agreed"
              />
            </div>

            <div>
              <Label htmlFor={`notes-${sponsor.id}`}>Internal notes</Label>
              <Input
                id={`notes-${sponsor.id}`}
                name="notes"
                defaultValue={sponsor.notes ?? ""}
                placeholder="Not shown publicly"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor={`blurb-${sponsor.id}`}>
                Public summary — shown on the website once confirmed
              </Label>
              <Textarea
                id={`blurb-${sponsor.id}`}
                name="blurb"
                maxLength={600}
                defaultValue={sponsor.blurb ?? ""}
                placeholder="One or two sentences about this partner."
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <Button type="submit" variant="brand" size="sm" disabled={saving}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                Save
              </Button>

              <UploadButton
                label={logo ? "Replace logo" : "Upload logo"}
                icon={<ImageIcon className="size-4" />}
                busy={uploading === "LOGO"}
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onPick={(f) => void upload("LOGO", f)}
              />
              <UploadButton
                label="Upload proof of payment"
                icon={<FileText className="size-4" />}
                busy={uploading === "POP"}
                accept="image/png,image/jpeg,image/webp,application/pdf"
                onPick={(f) => void upload("POP", f)}
              />

              {msg ? <span className="text-sm text-navy-600">{msg}</span> : null}
            </div>
          </form>

          {pops.length > 0 ? (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                Proof of payment on file
              </p>
              <ul className="mt-2 space-y-1.5">
                {pops.map((a) => (
                  <li key={a.id}>
                    <a
                      href={`/api/admin/sponsors/assets/${a.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 underline underline-offset-2 hover:text-brand-800"
                    >
                      <FileText className="size-3.5" />
                      {a.filename}
                      <span className="text-navy-400">
                        ({Math.round(a.byte_size / 1024)} KB)
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}

function UploadButton({
  label,
  icon,
  busy,
  accept,
  onPick,
}: {
  label: string;
  icon: React.ReactNode;
  busy: boolean;
  accept: string;
  onPick: (file: File) => void;
}) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 py-2 text-sm font-semibold text-navy-700 transition-colors hover:border-brand-400 hover:text-brand-700",
        busy && "pointer-events-none opacity-60",
      )}
    >
      {busy ? <Loader2 className="size-4 animate-spin" /> : icon}
      {busy ? "Uploading…" : label}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}
