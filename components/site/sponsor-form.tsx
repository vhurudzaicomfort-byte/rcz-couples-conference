"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Upload, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Select, Label } from "@/components/ui/input";
import { ENQUIRY_EMAIL } from "@/lib/conference";
import { SPONSOR_PACKAGES, ITEMISED } from "@/lib/sponsorship";

/**
 * Sponsorship enquiry form.
 *
 * Short on purpose: an organisation deciding whether to partner should not
 * have to fill in a page of fields to start the conversation. Everything
 * beyond the five required answers is optional, and the logo can come later.
 *
 * It promises exactly one thing — that someone will be in touch — because
 * that is the only thing the church can guarantee at this stage.
 */

const MAX_LOGO_MB = 3;

export function SponsorForm() {
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const body = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/sponsors", { method: "POST", body });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "We could not send that. Please try again.");
      } else {
        setRef(data.ref);
      }
    } catch {
      setError(
        `We could not reach the server. Please email ${ENQUIRY_EMAIL} instead.`,
      );
    }
    setBusy(false);
  }

  if (ref) {
    return (
      <div className="rounded-3xl border border-green-200 bg-green-50 p-8 text-center">
        <CheckCircle2 className="mx-auto size-10 text-green-600" />
        <h3 className="mt-4 text-xl font-bold text-navy-900">Thank you</h3>
        <p className="mx-auto mt-2 max-w-md text-navy-700">
          We have your enquiry. <strong>A member of the executive will
          contact you</strong> to talk through what a partnership would look
          like.
        </p>
        <p className="mt-4 text-sm text-navy-500">
          Your reference is{" "}
          <span className="font-mono font-semibold text-navy-800">{ref}</span>
          {" "}— quote it if you need to follow up.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft sm:p-8">
      <h3 className="text-lg font-bold text-navy-900">Tell us about your organisation</h3>
      <p className="mt-1 text-sm text-navy-500">
        Five short answers. Someone from the executive will take it from there.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="organisation">Organisation *</Label>
          <Input id="organisation" name="organisation" required maxLength={160}
                 placeholder="Your company, ministry or business" />
        </div>

        <div>
          <Label htmlFor="contactName">Contact name *</Label>
          <Input id="contactName" name="contactName" required maxLength={120}
                 placeholder="Who we should speak to" />
        </div>

        <div>
          <Label htmlFor="email">Email *</Label>
          <Input id="email" name="email" type="email" required maxLength={200}
                 placeholder="name@organisation.com" />
        </div>

        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" maxLength={40} placeholder="Optional" />
        </div>

        <div>
          <Label htmlFor="website">Website</Label>
          <Input id="website" name="website" maxLength={200} placeholder="Optional" />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="tier">Tier you are interested in *</Label>
          <Select id="tier" name="tier" required defaultValue="">
            <option value="" disabled>Choose a tier</option>
            {SPONSOR_PACKAGES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name} — {t.summary}
              </option>
            ))}
            <option value="itemised">
              Itemised — I would rather sponsor one part of the conference
            </option>
          </Select>
          <p className="mt-1.5 text-xs text-navy-500">
            Amounts are still being set. Choosing a tier tells us the scale you
            have in mind — nothing is committed.
          </p>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="interests">
            Where would you like your name? Choose any that fit
          </Label>
          <p className="mb-2.5 text-xs text-navy-500">
            Sponsors usually want their name on the part of the conference
            closest to what they do. Tick as many as you like, or none.
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {ITEMISED.map((g) => (
              <label
                key={g.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-navy-100 bg-navy-50/40 p-3 text-sm transition-colors hover:border-brand-300 hover:bg-brand-50/40"
              >
                <input
                  type="checkbox"
                  name="interests"
                  value={g.id}
                  className="mt-0.5 size-4 shrink-0 rounded border-navy-300 text-brand-600 focus:ring-brand-500/30"
                />
                <span>
                  <span className="font-semibold text-navy-800">{g.name}</span>
                  <span className="mt-0.5 block text-xs text-navy-500">
                    {g.blurb}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="intent">Anything you would like us to know</Label>
          <Textarea id="intent" name="intent" maxLength={2000}
                    placeholder="What you have in mind, or questions you would like answered." />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="logo">Your logo</Label>
          <input
            ref={fileRef}
            id="logo"
            name="logo"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && f.size > MAX_LOGO_MB * 1024 * 1024) {
                setError(`That logo is larger than ${MAX_LOGO_MB} MB. Please choose a smaller file.`);
                e.target.value = "";
                setLogoName(null);
                return;
              }
              setError(null);
              setLogoName(f?.name ?? null);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center gap-3 rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-4 py-3 text-left text-sm text-navy-600 transition-colors hover:border-brand-400 hover:bg-brand-50/50"
          >
            <Upload className="size-4 shrink-0 text-brand-600" />
            {logoName ? (
              <span className="truncate font-medium text-navy-800">{logoName}</span>
            ) : (
              <span>Upload a PNG, JPG, WEBP or SVG — up to {MAX_LOGO_MB} MB</span>
            )}
          </button>
          <p className="mt-1.5 text-xs text-navy-500">
            Optional. You can send it later if you would rather.
          </p>
        </div>
      </div>

      {error ? (
        <p className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}

      <Button type="submit" variant="brand" size="lg" className="mt-6 w-full" disabled={busy}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        {busy ? "Sending…" : "Send enquiry"}
      </Button>

      <p className="mt-3 text-center text-xs text-navy-500">
        We will only use these details to talk to you about sponsoring the
        conference.
      </p>
    </form>
  );
}
