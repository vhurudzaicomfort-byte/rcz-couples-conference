import Link from "next/link";
import { WifiOff } from "lucide-react";

import { CONFERENCE } from "@/lib/conference";
import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Offline",
  description: "You are offline.",
};

/**
 * Served by the service worker when a page is asked for and there is no
 * network and no cached copy. It carries the details someone standing
 * outside the venue with no signal would actually want.
 */
export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-navy-100 bg-white p-8 text-center shadow-lift">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-navy-50 text-navy-400">
          <WifiOff className="size-8" aria-hidden />
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-navy-900">
          You are offline
        </h1>
        <p className="mt-3 text-navy-500">
          This page needs a connection. Anything you opened earlier is still
          available, and the app will catch up by itself once you have signal.
        </p>

        <dl className="mt-6 space-y-2 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-left text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-navy-500">Dates</dt>
            <dd className="font-bold text-navy-900">{CONFERENCE.dateLabel}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-navy-500">Venue</dt>
            <dd className="text-right font-bold text-navy-900">
              {CONFERENCE.venue}, {CONFERENCE.venueRegion}
            </dd>
          </div>
        </dl>

        <Link
          href="/"
          className={buttonVariants({
            variant: "brand",
            size: "lg",
            className: "mt-6 w-full",
          })}
        >
          Try again
        </Link>
      </div>
    </main>
  );
}
