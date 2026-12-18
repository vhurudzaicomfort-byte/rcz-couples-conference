"use client";

import { Loader2, AlertCircle, Moon, Mail } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { usePortal } from "@/lib/use-portal";
import { ENQUIRY_EMAIL } from "@/lib/conference";

/**
 * Account settings.
 *
 * Deliberately small. The previous version offered toggles for
 * notification channels that nothing was wired to, so switching them
 * changed nothing while appearing to. Only what actually works is here.
 */
export default function SettingsPage() {
  const { data, loading, error } = usePortal();

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description="Your account and how this site looks." />

      {error ? (
        <Card className="flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="flex items-start gap-3">
              <Moon className="mt-0.5 size-5 shrink-0 text-navy-400" />
              <div>
                <p className="font-bold text-navy-900">Appearance</p>
                <p className="mt-0.5 text-sm text-navy-500">
                  Follows your device by default. Choose light or dark to
                  override it on this browser.
                </p>
              </div>
            </div>
            <ThemeToggle />
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-navy-400" />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-navy-900">Where we email you</p>
                <p className="mt-0.5 truncate text-sm text-navy-500">
                  {data?.couple.email ?? "—"}
                </p>
                <p className="mt-3 text-sm text-navy-500">
                  Conference emails — confirmations, payment updates, joining
                  instructions — all go to this address. To change it, email{" "}
                  <a
                    href={`mailto:${ENQUIRY_EMAIL}`}
                    className="font-semibold text-brand-700 underline underline-offset-2"
                  >
                    {ENQUIRY_EMAIL}
                  </a>{" "}
                  quoting {data?.ref ?? "your reference"}.
                </p>
              </div>
            </div>
          </Card>

          <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="font-bold text-navy-900">Your registration</p>
              <p className="mt-0.5 text-sm text-navy-500">
                Congregation, accommodation, dietary needs and travel.
              </p>
            </div>
            <Link
              href="/dashboard/profile"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View details
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}
