"use client";

import { useState } from "react";
import { KeyRound, Check, AlertCircle, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";

/**
 * Self-service password change for the signed-in staff member.
 *
 * On success the server clears the session deliberately, so this component
 * sends the person to the sign-in page rather than pretending they are still
 * logged in with a password that no longer exists.
 */
export function ChangePassword() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const form = new FormData(event.currentTarget);
    const currentPassword = String(form.get("currentPassword") ?? "");
    const newPassword = String(form.get("newPassword") ?? "");
    const confirmPassword = String(form.get("confirmPassword") ?? "");

    if (newPassword !== confirmPassword) {
      setError("The two new passwords do not match.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? "We could not change your password.");
        setBusy(false);
        return;
      }

      setDone(true);
      // The session is gone server-side; a full navigation avoids leaving a
      // console on screen that can no longer talk to the server.
      setTimeout(() => {
        window.location.href = "/login?as=staff";
      }, 2200);
    } catch {
      setError("We could not reach the server. Please try again.");
      setBusy(false);
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <KeyRound className="size-4.5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-navy-900">Your password</h2>
          <p className="mt-1 text-sm text-navy-500">
            Changing it signs you out everywhere, so anyone holding an old session
            loses it too.
          </p>
        </div>
      </div>

      {done ? (
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
          <Check className="mt-0.5 size-4 shrink-0" />
          <span>
            Password changed. Taking you to sign in with your new one…
          </span>
        </div>
      ) : (
        <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <Field label="Current password" htmlFor="currentPassword">
            <Input
              id="currentPassword"
              name="currentPassword"
              type="password"
              required
              autoComplete="current-password"
            />
          </Field>

          <Field label="New password" htmlFor="newPassword">
            <Input
              id="newPassword"
              name="newPassword"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
              placeholder="At least 12 characters"
            />
          </Field>

          <Field label="Confirm new password" htmlFor="confirmPassword">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={12}
              autoComplete="new-password"
            />
          </Field>

          <Button type="submit" variant="brand" disabled={busy}>
            {busy ? (
              <>
                Changing
                <Loader2 className="size-4.5 animate-spin" />
              </>
            ) : (
              "Change password"
            )}
          </Button>
        </form>
      )}
    </Card>
  );
}
