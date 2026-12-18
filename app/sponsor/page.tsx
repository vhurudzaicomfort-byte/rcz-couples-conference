import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Download, Check } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ContactLinks } from "@/components/site/contact-links";
import { SponsorForm } from "@/components/site/sponsor-form";
import { SponsorPackages } from "@/components/site/sponsor-packages";
import { Button, buttonVariants } from "@/components/ui/button";
import { CONFERENCE, SECRETARY_COUPLE } from "@/lib/conference";
import {
  ITEMISED,
  SPONSOR_PACKAGES,
  SPONSOR_TERMS,
  TIER_LOOK,
} from "@/lib/sponsorship";

export const metadata: Metadata = {
  title: "Sponsorship opportunities",
  description: `Partner with the ${CONFERENCE.host} Annual Couples Conference — ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}.`,
};

/**
 * Sponsorship.
 *
 * Every amount reads TBA, which is the honest state: the committee has set
 * no figures. The benefits are concrete anyway, so a sponsor can see exactly
 * what a partnership includes and the only open question is the cost.
 */
export default function SponsorPage() {
  return (
    <>
      <Navbar />
      <main className="container-page py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          {/* ---- Opening ---- */}
          <div className="relative overflow-hidden rounded-3xl bg-navy-900 text-white theme-fixed">
            <Image
              src="/images/sponsorship/hall.webp"
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="relative p-8 sm:p-12">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300">
              {CONFERENCE.host} · {CONFERENCE.edition}
            </p>
            <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
              Sponsorship opportunities
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-navy-200">
              Five packages, plus itemised sponsorship of any single part of
              the conference. Amounts are being set by the committee; the
              benefits below are already fixed. Sponsorship is confirmed on a
              first-come, first-served basis.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {SPONSOR_PACKAGES.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden rounded-2xl border border-white/15 bg-white/5"
                >
                  <div
                    className="h-1.5 w-full"
                    style={{ background: TIER_LOOK[p.id].rail }}
                  />
                  <div className="px-4 py-3">
                    <span
                      className="theme-fixed inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.12em] ring-1 ring-black/10"
                      style={{
                        background: TIER_LOOK[p.id].fill,
                        color: TIER_LOOK[p.id].text,
                      }}
                    >
                      {p.name}
                    </span>
                    <p className="mt-2 text-xl font-extrabold">{p.amount}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#enquire" className={buttonVariants({ variant: "brand", size: "lg" })}>
                Enquire about sponsoring
              </Link>
              <a
                href="/prospectus.pdf"
                download
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/25 bg-white/5 text-white hover:bg-white/10",
                })}
              >
                <Download className="size-4.5" /> Prospectus (PDF)
              </a>
              <Link
                href="/sponsor/prospectus"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/25 bg-white/5 text-white hover:bg-white/10",
                })}
              >
                View online
              </Link>
            </div>
            </div>
          </div>

          {/* ---- Packages and comparison ---- */}
          <SponsorPackages />

          {/* ---- Itemised ---- */}
          <section className="mt-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
              Itemised sponsorship
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-900 sm:text-3xl">
              Sponsor one part of the conference
            </h2>
            <p className="mt-2 max-w-2xl text-navy-600">
              Sponsors usually want their name on the part of the conference
              closest to what they do. Each item can be taken on its own, or
              added to a package.
            </p>

            <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {ITEMISED.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-navy-100 bg-white"
                >
                  <div className="relative h-40 w-full overflow-hidden">
                    <Image
                      src={group.image}
                      alt={group.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold text-navy-900">{group.name}</h3>
                  <p className="mt-1.5 text-sm text-navy-500">{group.blurb}</p>

                  <ul className="mt-5 flex-1 divide-y divide-navy-100 border-t border-navy-100">
                    {group.items.map((item) => (
                      <li key={item.name} className="py-3">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-semibold text-navy-800">
                            {item.name}
                          </span>
                          <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-brand-600">
                            TBA
                          </span>
                        </div>
                        {item.detail ? (
                          <p className="mt-1 text-xs leading-relaxed text-navy-500">
                            {item.detail}
                          </p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ---- Form ---- */}
          <section className="mt-20 scroll-mt-24" id="enquire">
            <div className="mx-auto max-w-2xl">
              <SponsorForm />
            </div>
          </section>

          {/* ---- Terms ---- */}
          <section className="mt-16">
            <div className="mx-auto max-w-2xl rounded-3xl border border-navy-100 bg-navy-50/60 p-7">
              <h2 className="text-lg font-bold text-navy-900">
                Conditions of sponsorship
              </h2>
              <ul className="mt-4 space-y-2.5">
                {SPONSOR_TERMS.map((t) => (
                  <li key={t} className="flex gap-2.5 text-sm text-navy-700">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-600" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-navy-100 p-7">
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
