import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { CONFERENCE } from "@/lib/conference";

export function CtaBand() {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-page">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-800 px-6 py-14 text-center text-white shadow-lift sm:px-12 sm:py-20">
            <div aria-hidden className="absolute inset-0 bg-grid opacity-20" />
            <div aria-hidden className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                Your seat at the table is waiting
              </h2>
              <p className="mt-4 text-pretty text-navy-200 sm:text-lg">
                Three days of worship, teaching and fellowship at {CONFERENCE.venue}.
                Secure your place with a {CONFERENCE.depositLabel} deposit today.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm font-semibold">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/15">
                  <CalendarDays className="size-4 text-brand-300" /> {CONFERENCE.dateLabel}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 ring-1 ring-white/15">
                  <MapPin className="size-4 text-brand-300" /> {CONFERENCE.venue}
                </span>
              </div>

              <div className="mx-auto mt-9 max-w-md">
                <Countdown target={CONFERENCE.startDate} tone="dark" />
              </div>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link href="/register" className={buttonVariants({ variant: "brand", size: "lg" })}>
                  Register Now
                  <ArrowRight className="size-4.5" />
                </Link>
                <Link
                  href="/login"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "border-white/25 bg-white/5 text-white hover:bg-white/10 hover:border-white/40",
                  })}
                >
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
