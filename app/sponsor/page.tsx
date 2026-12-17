import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ContactLinks } from "@/components/site/contact-links";
import { Button } from "@/components/ui/button";
import { CONFERENCE, SECRETARY_COUPLE } from "@/lib/conference";

export const metadata: Metadata = {
  title: "Become a sponsor",
  description: `Partner with the ${CONFERENCE.host} Annual Couples Conference — ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}.`,
};

/**
 * Sponsorship enquiry.
 *
 * Deliberately states no packages or prices: none have been set, and
 * publishing invented tiers would commit the church to terms it has not
 * agreed. The page explains the opportunity and routes the conversation to
 * the Secretary Couple.
 */
export default function SponsorPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
            Partners
          </p>
          <h1 className="mt-2 text-4xl font-extrabold leading-tight text-navy-900 sm:text-5xl">
            Stand with couples at the 2027 conference
          </h1>
          <p className="mt-5 text-lg text-navy-600">
            Each year the Annual Couples Conference brings couples from
            congregations across the country together for three days of
            worship, teaching and fellowship. Sponsorship helps keep it within
            reach of couples who would otherwise not be able to come.
          </p>

          <div className="mt-10 rounded-3xl border border-navy-100 bg-white p-8 shadow-soft">
            <h2 className="text-lg font-bold text-navy-900">
              What a partnership can look like
            </h2>
            <ul className="mt-5 space-y-3">
              {[
                "Your name and logo on this website and in conference materials",
                "Acknowledgement from the platform during the conference",
                "Presence in the delegate pack given to every couple",
                "Sponsoring places for couples who cannot meet the full fee",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-navy-700">
                  <Check className="mt-0.5 size-5 shrink-0 text-brand-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-navy-500">
              Packages are arranged individually — tell us what you have in
              mind and we will shape something that fits.
            </p>
          </div>

          <div className="mt-10 rounded-3xl border border-navy-100 bg-navy-50/60 p-8">
            <h2 className="text-lg font-bold text-navy-900">Talk to us</h2>
            <p className="mt-1 text-sm text-navy-600">
              Sponsorship enquiries are handled by our Secretary Couple.
            </p>
            <ContactLinks contacts={SECRETARY_COUPLE} className="mt-5" />
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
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
