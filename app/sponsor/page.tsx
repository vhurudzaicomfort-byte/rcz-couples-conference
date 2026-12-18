import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ContactLinks } from "@/components/site/contact-links";
import { SponsorForm } from "@/components/site/sponsor-form";
import { Button } from "@/components/ui/button";
import {
  CONFERENCE,
  SECRETARY_COUPLE,
  SPONSOR_TIERS,
} from "@/lib/conference";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Become a sponsor",
  description: `Partner with the ${CONFERENCE.host} Annual Couples Conference — ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}.`,
};

/**
 * Sponsorship.
 *
 * The tiers describe what the conference can actually deliver — a website,
 * a delegate pack, a platform, a programme. Every amount reads TBA, which is
 * the honest state: the committee has set no figures, and publishing
 * invented prices would commit the church to terms it has not agreed.
 */

// Platinum carries the most weight on the page, Bronze the least, which is
// the whole point of a tier: you should be able to see the order.
const TIER_STYLE: Record<string, { ring: string; chip: string; rail: string }> = {
  platinum: {
    ring: "border-brand-300 shadow-soft ring-1 ring-brand-200",
    chip: "bg-brand-600 text-white",
    rail: "bg-gradient-to-r from-brand-500 to-brand-300",
  },
  gold: {
    ring: "border-navy-200",
    chip: "bg-navy-900 text-white",
    rail: "bg-gradient-to-r from-navy-700 to-navy-400",
  },
  silver: {
    ring: "border-navy-100",
    chip: "bg-navy-100 text-navy-800",
    rail: "bg-navy-300",
  },
  bronze: {
    ring: "border-navy-100",
    chip: "bg-navy-100 text-navy-800",
    rail: "bg-navy-200",
  },
};

export default function SponsorPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
              Partners
            </p>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight text-navy-900 sm:text-5xl">
              Stand with couples at the {CONFERENCE.edition} conference
            </h1>
            <p className="mt-5 text-lg text-navy-600">
              Each year the Annual Couples Conference brings couples from
              congregations across the country together for three days of
              worship, teaching and fellowship. Sponsorship helps keep it
              within reach of couples who would otherwise not be able to come.
            </p>
          </div>

          {/* ---- Tiers ---- */}
          <section className="mt-14">
            <h2 className="text-center text-2xl font-extrabold text-navy-900">
              Sponsorship tiers
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-navy-600">
              Amounts for {CONFERENCE.edition} are still being set. Tell us the
              tier you have in mind and the executive will discuss the detail
              with you.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SPONSOR_TIERS.map((tier) => {
                const s = TIER_STYLE[tier.id]!;
                return (
                  <div
                    key={tier.id}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-3xl border bg-white",
                      s.ring,
                    )}
                  >
                    <div className={cn("h-1.5 w-full", s.rail)} />
                    <div className="flex flex-1 flex-col p-6">
                      <span
                        className={cn(
                          "self-start rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                          s.chip,
                        )}
                      >
                        {tier.name}
                      </span>

                      <p className="mt-4 text-3xl font-extrabold text-navy-900">
                        {tier.amount}
                      </p>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-navy-400">
                        Amount to be announced
                      </p>

                      <p className="mt-3 text-sm text-navy-600">{tier.summary}</p>

                      <ul className="mt-5 flex-1 space-y-2.5">
                        {tier.benefits.map((b) => (
                          <li key={b} className="flex gap-2.5 text-sm text-navy-700">
                            <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 text-center text-sm text-navy-500">
              Partnerships can also be arranged in kind — goods, services or
              sponsored places for couples who cannot meet the fee.
            </p>
          </section>

          {/* ---- Form ---- */}
          <section className="mt-16 scroll-mt-24" id="enquire">
            <div className="mx-auto max-w-2xl">
              <SponsorForm />
            </div>
          </section>

          <div className="mx-auto mt-14 max-w-2xl rounded-3xl border border-navy-100 bg-navy-50/60 p-8">
            <h2 className="text-lg font-bold text-navy-900">
              Would you rather talk first?
            </h2>
            <p className="mt-1 text-sm text-navy-600">
              Sponsorship is handled by our Secretary Couple.
            </p>
            <ContactLinks contacts={SECRETARY_COUPLE} className="mt-5" />
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/">
              <Button variant="outline">Back to the conference</Button>
            </Link>
            <Link href="/register">
              <Button variant="brand">Register a couple</Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
