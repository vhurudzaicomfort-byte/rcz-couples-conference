"use client";

import { Loader2, AlertCircle, Mail, Phone, Church, MapPin, Utensils, Bus, Bed } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePortal } from "@/lib/use-portal";
import { ENQUIRY_EMAIL } from "@/lib/conference";
import { coupleInitials } from "@/lib/utils";

/**
 * The couple's own registration, as it was submitted.
 *
 * Read-only on purpose. These details drive room allocation, meals and the
 * printed credentials, so a change has to go through the office rather than
 * silently diverge from what the conference has already planned around.
 */
export default function ProfilePage() {
  const { data, loading, error } = usePortal();

  return (
    <div>
      <PageHeader
        title="Your details"
        description="What you gave us when you registered. To change anything, email the conference office."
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
          <Card className="flex flex-wrap items-center gap-5 p-6">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-xl font-extrabold text-brand-700">
              {coupleInitials(data.couple.displayName)}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-extrabold text-navy-900">
                {data.couple.displayName}
              </h2>
              <p className="mt-0.5 text-sm text-navy-500">
                Reference{" "}
                <span className="font-mono font-semibold text-navy-700">
                  {data.ref}
                </span>
              </p>
            </div>
            <Badge tone={data.money.fullySettled ? "green" : "orange"}>
              {data.money.fullySettled ? "Paid in full" : "Balance outstanding"}
            </Badge>
          </Card>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Card className="p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy-400">
                Contact
              </h3>
              <dl className="mt-4 space-y-3.5">
                <Row icon={Mail} label="Email" value={data.couple.email} />
                <Row icon={Phone} label="Phone" value={data.couple.phone} />
                <Row icon={Church} label="Congregation" value={data.couple.congregation} />
                <Row icon={MapPin} label="City" value={data.couple.city} />
              </dl>
            </Card>

            <Card className="p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy-400">
                At the conference
              </h3>
              <dl className="mt-4 space-y-3.5">
                <Row icon={Bed} label="Accommodation" value={data.couple.accommodation} />
                <Row icon={Bus} label="Transport" value={data.couple.transport} />
                <Row
                  icon={Utensils}
                  label="Dietary needs"
                  value={
                    data.couple.dietary.length
                      ? data.couple.dietary.join(" · ")
                      : "None recorded"
                  }
                />
              </dl>
            </Card>
          </div>

          <Card className="mt-4 p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-navy-400">
              Spouses
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[data.couple.s1Name, data.couple.s2Name].map((name, i) => (
                <div key={i} className="rounded-xl border border-navy-100 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
                    Spouse {i + 1}
                  </p>
                  <p className="mt-1 font-bold text-navy-900">{name}</p>
                </div>
              ))}
            </div>
          </Card>

          <p className="mt-5 text-sm text-navy-500">
            Something not right? Email{" "}
            <a
              href={`mailto:${ENQUIRY_EMAIL}?subject=${encodeURIComponent(`Change of details — ${data.ref}`)}`}
              className="font-semibold text-brand-700 underline underline-offset-2"
            >
              {ENQUIRY_EMAIL}
            </a>{" "}
            quoting your reference and we will correct it.
          </p>
        </>
      ) : null}
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Mail;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-navy-400" />
      <div className="min-w-0">
        <dt className="text-xs text-navy-400">{label}</dt>
        <dd className="truncate text-sm font-semibold text-navy-800">
          {value?.trim() ? value : "—"}
        </dd>
      </div>
    </div>
  );
}
