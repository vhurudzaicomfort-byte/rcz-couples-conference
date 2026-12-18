"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, AlertCircle, Loader2, Check } from "lucide-react";

import { Seal } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONFERENCE } from "@/lib/conference";

type Invite = { name: string; email: string; role: string };

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  TREASURER: "Treasurer",
  SECRETARY: "Secretary",
  LOGISTICS: "Logistics",
  VIEWER: "Viewer",
};

/**
 * Where a new staff member sets their own password.
 *
 * The link is the credential, so the page says plainly who it is for before
 * anything is typed — someone who was sent the wrong link should be able to
 * tell at a glance rather than after setting a password on another
 * person's account.
 */
export default function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = use(params);

  const [invite, setInvite] = useState<Invite | null>(null);
  const [loading, setLoading] = useState(true);
  const [dead, setDead] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/invite?token=${encodeURIComponent(token)}`);
        const body = await res.json().catch(() => null);
        if (!res.ok) setDead(body?.error ?? "This link is not valid.");
        else setInvite(body.invite);
      } catch {
        setDead("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    if (password.length < 12) {
      setError("Use at least 12 characters.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) setError(body?.error ?? "Could not set that password.");
      else setDone(true);
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Seal className="size-14" />
        </div>

        <div className="rounded-3xl border border-navy-100 bg-white p-8 shadow-lift">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-navy-500">
              <Loader2 className="size-4 animate-spin" aria-hidden /> Checking your
              link…
            </div>
          ) : done ? (
            <div className="text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-green-50 text-green-600">
                <Check className="size-9" strokeWidth={2.4} aria-hidden />
              </div>
              <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-navy-900">
                Password set
              </h1>
              <p className="mt-2 text-navy-500">
                Sign in with your email and the password you just chose.
              </p>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "brand",
                  size: "lg",
                  className: "mt-6 w-full",
                })}
              >
                Go to sign in
              </Link>
            </div>
          ) : dead ? (
            <div className="text-center">
              <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                <AlertCircle className="size-9" aria-hidden />
              </div>
              <h1 className="mt-5 text-xl font-extrabold tracking-tight text-navy-900">
                This link cannot be used
              </h1>
              <p className="mt-2 text-navy-500">{dead}</p>
              <p className="mt-4 text-sm text-navy-500">
                Links work once and last 72 hours. Ask the conference office for a
                new one — an expired link cannot be recovered.
              </p>
            </div>
          ) : (
            <form onSubmit={submit}>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">
                Choose your password
              </h1>
              <p className="mt-2 text-sm text-navy-500">
                For the {CONFERENCE.shortName} Couples Conference{" "}
                {CONFERENCE.edition} console.
              </p>

              <div className="mt-5 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-sm">
                <div className="font-bold text-navy-900">{invite?.name}</div>
                <div className="text-navy-500">{invite?.email}</div>
                <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-500/15">
                  <ShieldCheck className="size-3.5" aria-hidden />
                  {ROLE_LABEL[invite?.role ?? ""] ?? invite?.role}
                </div>
              </div>

              <label className="mt-5 block text-sm font-medium text-navy-700">
                New password
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="mt-1.5"
                />
              </label>
              <p className="mt-1.5 text-xs text-navy-500">
                At least 12 characters. A phrase you will remember beats a short
                tangle of symbols you will write down.
              </p>

              <label className="mt-4 block text-sm font-medium text-navy-700">
                Confirm password
                <Input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  autoComplete="new-password"
                  required
                  className="mt-1.5"
                />
              </label>

              {error ? (
                <p className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/15 dark:text-red-300">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>{error}</span>
                </p>
              ) : null}

              <Button
                type="submit"
                variant="brand"
                size="lg"
                disabled={busy}
                className="mt-6 w-full"
              >
                {busy ? "Saving…" : "Set my password"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
