import Link from "next/link";
import { Sparkles, BellRing } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { buttonVariants } from "@/components/ui/button";
import { CONFERENCE } from "@/lib/conference";

/**
 * The speaker line-up has not been announced yet.
 *
 * Rather than publishing unconfirmed names, this builds anticipation: four
 * veiled cards stand in for the line-up, each hinting at the ground that
 * session will cover. Replace with the real `SPEAKERS` list once the
 * committee confirms it.
 */
const TEASERS = [
  { theme: "Loving", hint: "On covenant, and the daily choosing of each other" },
  { theme: "Leaving", hint: "On leaving father and mother, and the ties that must loosen" },
  { theme: "Cleaving", hint: "On money, trust, and pulling in one direction" },
  { theme: "Sending", hint: "On carrying it home when the conference ends" },
];

export function Speakers() {
  return (
    <section id="speakers" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Voices you'll hear"
            title={
              <>
                The line-up is <span className="text-gradient">coming soon</span>
              </>
            }
            description={`We are confirming the pastors, counsellors and couples who will carry the ${CONFERENCE.year} theme — “${CONFERENCE.theme}”. Names are announced here first.`}
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TEASERS.map((t, i) => (
            <Reveal key={t.theme} delay={i}>
              <article className="group relative h-full overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                {/* Veiled portrait — a silhouette standing in for the speaker */}
                <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-navy-800 to-navy-950">
                  <div
                    aria-hidden
                    className="absolute -right-10 -top-10 size-40 rounded-full bg-brand-500/20 blur-3xl"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg
                      viewBox="0 0 64 64"
                      aria-hidden
                      className="size-20 text-white/15 transition-transform duration-500 group-hover:scale-105"
                    >
                      <circle cx="32" cy="22" r="12" fill="currentColor" />
                      <path
                        d="M8 60c0-13.3 10.7-24 24-24s24 10.7 24 24"
                        fill="currentColor"
                      />
                    </svg>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
                      <Sparkles className="size-3.5" />
                      To be announced
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-base font-bold text-navy-900">{t.theme}</h3>
                  <p className="mt-1 text-sm text-navy-500">{t.hint}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal delay={2}>
          <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-navy-100 bg-navy-50/60 p-8 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-white text-brand-600 shadow-soft">
              <BellRing className="size-5" />
            </span>
            <p className="mt-4 text-lg font-bold text-navy-900">
              Be the first to know
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-navy-600">
              Register now and we will tell you the moment the line-up is
              announced — before it goes out anywhere else.
            </p>
            <Link
              href="/register"
              className={buttonVariants({
                variant: "brand",
                size: "lg",
                className: "mt-6",
              })}
            >
              Secure your place
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
