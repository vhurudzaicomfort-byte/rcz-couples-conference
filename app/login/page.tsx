"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { BrandPanel, GoogleButton } from "@/components/auth/brand-panel";
import { Seal } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";

/**
 * One page serves both audiences. `proxy.ts` sends an unauthenticated visitor
 * here with `?next=<path>&as=staff` when they reach for the admin console, and
 * couples arrive with no parameters at all.
 *
 * The audience decides which endpoint receives the credentials: staff to
 * /api/admin/login, couples to /api/portal/login. Both set an httpOnly cookie
 * server-side, so there is nothing to store here — on success we simply
 * navigate, and the proxy sees the new session.
 */
const GOOGLE_ERRORS: Record<string, string> = {
  "google-unavailable": "Google sign-in is not available yet. Please use your email and password.",
  "google-cancelled": "Google sign-in was cancelled.",
  "google-failed": "We could not complete Google sign-in. Please try again.",
  "google-unverified":
    "That Google account's email address is not verified, so we cannot use it to sign you in.",
  "google-no-staff-account":
    "That Google account is not on the conference team. Ask an administrator to add it.",
  "google-no-registration":
    "We have no registration under that Google address. Register your couple first, or sign in with the email you registered with.",
  "google-cancelled-registration":
    "That registration has been cancelled. Please get in touch with us.",
};

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const staff = params.get("as") === "staff";
  const next = params.get("next");

  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The Google callback cannot render a message itself — it can only redirect
  // — so it reports failures as a code in the URL, translated here.
  const googleError = GOOGLE_ERRORS[params.get("error") ?? ""] ?? null;
  const shownError = error ?? googleError;

  const googleHref = (() => {
    const q = new URLSearchParams();
    if (staff) q.set("as", "staff");
    if (next) q.set("next", next);
    const s = q.toString();
    return s ? `/api/auth/google/start?${s}` : "/api/auth/google/start";
  })();

  const endpoint = staff ? "/api/admin/login" : "/api/portal/login";
  const fallback = staff ? "/admin" : "/dashboard";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    setBusy(true);
    setError(null);

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(
          body?.error ??
            "We could not sign you in. Please check your details and try again.",
        );
        setBusy(false);
        return;
      }

      // Only follow `next` when it is a path on this site. An absolute URL
      // here would let a crafted link bounce someone straight off the site
      // immediately after they have signed in.
      const target = next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
      router.replace(target);
      router.refresh();
    } catch {
      setError("We could not reach the server. Please check your connection.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <BrandPanel />

      <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* mobile brand */}
          <Link href="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <Seal size={38} />
            <span className="text-sm font-extrabold text-navy-900">RCI Couples Conference</span>
          </Link>

          <h1 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {staff ? "Conference team sign-in" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-navy-500">
            {staff
              ? "Sign in with your conference team account."
              : "Sign in to manage your conference registration."}
          </p>

          <div className="mt-8">
            <GoogleButton href={googleHref} />
          </div>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-navy-100" />
            <span className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              or continue with email
            </span>
            <div className="h-px flex-1 bg-navy-100" />
          </div>

          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            {shownError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{shownError}</span>
              </div>
            ) : null}

            <Field label="Email address" htmlFor="email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@email.com"
                  className="pl-10"
                />
              </div>
            </Field>

            <Field label="Password" htmlFor="password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
                <Input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="px-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-700"
                >
                  {show ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
                </button>
              </div>
            </Field>

            <div className="flex items-center justify-end">
              <Link
                href="/help"
                className="text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Forgotten your password?
              </Link>
            </div>

            <Button type="submit" variant="brand" className="w-full" size="lg" disabled={busy}>
              {busy ? (
                <>
                  Signing you in
                  <Loader2 className="size-4.5 animate-spin" />
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="size-4.5" />
                </>
              )}
            </Button>
          </form>

          {staff ? null : (
            <p className="mt-8 text-center text-sm text-navy-500">
              New to the conference?{" "}
              <Link href="/register" className="font-bold text-brand-600 hover:text-brand-700">
                Register your couple
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginForm />
    </Suspense>
  );
}
