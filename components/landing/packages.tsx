import Link from "next/link";
import { Check, ArrowRight, Star } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { buttonVariants } from "@/components/ui/button";
import { CONFERENCE, PACKAGE_FEATURES } from "@/lib/conference";

export function Packages() {
  return (
    <section id="packages" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Simple and transparent"
            title="Conference package"
            description="One camping fee per couple covering the full programme. Detailed packages — including accommodation tiers — are being finalised and will be published here soon."
          />
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-5xl gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Price card */}
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl bg-navy-900 p-8 text-white shadow-lift sm:p-10">
              <div aria-hidden className="absolute -right-16 -top-16 size-56 rounded-full bg-brand-500/25 blur-3xl" />
              <div aria-hidden className="absolute -bottom-20 -left-10 size-56 rounded-full bg-brand-600/20 blur-3xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  <Star className="size-3.5" /> Camping fee
                </span>
                <div className="mt-6 flex items-end gap-2">
                  <span className="text-5xl font-extrabold tracking-tight sm:text-6xl">
                    {CONFERENCE.priceLabel}
                  </span>
                  <span className="mb-2 text-navy-300">/ {CONFERENCE.priceUnit}</span>
                </div>
                <p className="mt-3 max-w-sm text-navy-300">
                  Covers both spouses for the full {CONFERENCE.dateLabel} programme at{" "}
                  {CONFERENCE.venue}. Accommodation is booked separately.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/register"
                    className={buttonVariants({ variant: "brand", size: "lg" })}
                  >
                    Register Now
                    <ArrowRight className="size-4.5" />
                  </Link>
                  <Link
                    href="/faq"
                    className={buttonVariants({
                      variant: "outline",
                      size: "lg",
                      className:
                        "border-white/25 bg-white/5 text-white hover:bg-white/10 hover:border-white/40",
                    })}
                  >
                    See what's included
                  </Link>
                </div>
                <p className="mt-5 flex items-center gap-2 text-sm text-navy-300">
                  <Check className="size-4 text-green-400" />
                  Pay a {CONFERENCE.depositPercent}% deposit ({CONFERENCE.depositLabel}) to
                  secure your place
                </p>
              </div>
            </div>
          </Reveal>

          {/* Inclusions */}
          <Reveal delay={1}>
            <div className="h-full rounded-3xl border border-navy-100 bg-white p-8 shadow-soft">
              <h3 className="text-lg font-bold text-navy-900">Your package includes</h3>
              <ul className="mt-5 grid gap-3.5">
                {PACKAGE_FEATURES.map((f) => (
                  <li key={f.label} className="flex items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
                      <Icon name={f.icon} size={18} />
                    </span>
                    <span className="text-sm font-medium text-navy-700">{f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* Detailed package tiers are still being finalised by the committee. */}
        <Reveal delay={2}>
          <div className="mx-auto mt-6 max-w-5xl rounded-3xl border border-dashed border-navy-200 bg-navy-50/50 p-8 text-center">
            <p className="text-base font-bold text-navy-900">Packages coming soon</p>
            <p className="mx-auto mt-2 max-w-xl text-sm text-navy-600">
              Full package options, including accommodation tiers and group
              rates, are being confirmed and will appear here shortly. In the
              meantime you can register and secure your place with the{" "}
              {CONFERENCE.depositPercent}% deposit.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
