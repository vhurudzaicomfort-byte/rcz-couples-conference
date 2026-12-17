import Link from "next/link";
import { CalendarDays, MapPin, ShieldCheck } from "lucide-react";
import { Seal } from "@/components/brand/logo";
import { CONFERENCE } from "@/lib/conference";

export function BrandPanel() {
  return (
    <div className="theme-fixed relative hidden overflow-hidden bg-navy-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div aria-hidden className="absolute inset-0 bg-grid opacity-[0.12]" />
      <div aria-hidden className="absolute -left-24 top-1/3 size-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div aria-hidden className="absolute -bottom-20 right-0 size-80 rounded-full bg-brand-700/20 blur-3xl" />

      <Link href="/" className="relative flex items-center gap-3">
        <Seal size={44} />
        <div className="leading-tight">
          <p className="text-base font-extrabold text-white">Reformed Church International</p>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">
            Couples Conference {CONFERENCE.year}
          </p>
        </div>
      </Link>

      <div className="relative">
        <h2 className="max-w-md text-3xl font-extrabold leading-tight text-white">
          Two becoming one — building marriages that endure.
        </h2>
        <p className="mt-4 max-w-md text-navy-300">
          Manage your registration, bookings, payments, and conference schedule from one
          beautifully simple place.
        </p>

        <div className="mt-8 flex flex-col gap-3">
          <Feature icon={CalendarDays} text={CONFERENCE.dateLabel} />
          <Feature icon={MapPin} text={`${CONFERENCE.venue}, ${CONFERENCE.venueRegion}`} />
          {/*
            This said "Secure payments · Bank-grade encryption", which claimed
            card processing the site does not do. Payment is by bank transfer
            or EcoCash, with a proof of payment uploaded here and checked by
            the Treasurer Couple — so that is what it says.
          */}
          <Feature
            icon={ShieldCheck}
            text="Bank transfer or EcoCash · Proof checked by the Treasurer"
          />
        </div>
      </div>

      <p className="relative text-sm text-navy-400">
        © {CONFERENCE.year} {CONFERENCE.host}. Thy Will Be Done.
      </p>
    </div>
  );
}

function Feature({ icon: Icon, text }: { icon: typeof MapPin; text: string }) {
  return (
    <div className="flex items-center gap-3 text-sm font-medium text-navy-200">
      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-brand-300 ring-1 ring-white/10">
        <Icon className="size-4.5" />
      </span>
      {text}
    </div>
  );
}

export function GoogleButton({
  label = "Continue with Google",
  href = "/api/auth/google/start",
}: {
  label?: string;
  href?: string;
}) {
  return (
    <a
      href={href}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-navy-200 bg-white text-sm font-semibold text-navy-800 shadow-soft transition-colors hover:bg-navy-50"
    >
      <svg className="size-5" viewBox="0 0 24 24" aria-hidden>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
      </svg>
      {label}
    </a>
  );
}
