import Link from "next/link";
import { Handshake, Mail } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SPONSORS, SECRETARY_COUPLE_LABEL } from "@/lib/conference";

/**
 * Partners and sponsors.
 *
 * None are confirmed yet, so the section says so plainly and invites
 * enquiries rather than showing placeholder logos — a grey box labelled
 * "your logo here" on a church conference page reads as padding, and an
 * invented sponsor would be worse.
 *
 * When SPONSORS is filled in, the placeholder gives way to the real logos
 * automatically.
 */
export function Sponsors() {
  const hasSponsors = SPONSORS.length > 0;

  return (
    <section className="border-t border-navy-100 bg-navy-50/40 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="Partners"
            title={hasSponsors ? "Our sponsors" : "Sponsors & partners"}
            description={
              hasSponsors
                ? "The organisations standing with couples at this year's conference."
                : "Partner organisations will be announced here shortly. If your business or ministry would like to stand with couples at the 2027 conference, we would be glad to hear from you."
            }
          />
        </Reveal>

        {hasSponsors ? (
          <Reveal delay={1}>
            <ul
              className={cn(
                "mx-auto mt-12 grid gap-6",
                // One partner centred reads as deliberate; a lone logo stranded
                // in a four-column grid reads as three missing ones.
                SPONSORS.length === 1
                  ? "max-w-md grid-cols-1"
                  : SPONSORS.length === 2
                    ? "max-w-2xl grid-cols-1 sm:grid-cols-2"
                    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
              )}
            >
              {SPONSORS.map((s) => {
                /*
                  The card inverts its contrast on hover: light with the
                  colour mark at rest, deep navy with the white mark raised.
                  Both logo files are rendered and cross-faded rather than
                  swapped on a src, so neither flickers while the second one
                  downloads.

                  Everything is gated behind motion-safe and the lift is only
                  a few pixels — a partner credit should feel considered, not
                  like it is trying to be clicked.
                */
                const card = (
                  <div className="group/card relative isolate h-full overflow-hidden rounded-3xl border border-navy-100 bg-white text-center shadow-soft transition-all duration-500 ease-out hover:border-navy-800 hover:shadow-lift motion-safe:hover:-translate-y-1 dark:border-navy-700 dark:bg-navy-900">
                    {/*
                      Inverted surface, wiped up from the bottom on hover.
                      It sits at z-0 above the card's own white background —
                      a negative z-index would paint it behind that background
                      and it would never be seen.
                    */}
                    <span
                      aria-hidden
                      className="absolute inset-0 z-0 origin-bottom scale-y-0 bg-gradient-to-br from-navy-900 to-navy-800 transition-transform duration-500 ease-out group-hover/card:scale-y-100 dark:scale-y-100"
                    />

                    <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 py-10">
                      {s.role ? (
                        <span className="mb-5 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-brand-600 transition-colors duration-500 group-hover/card:text-brand-300 dark:text-brand-300">
                          {s.role}
                        </span>
                      ) : null}

                      {s.logo ? (
                        <span className="relative block h-14">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={s.logo}
                            alt={s.name}
                            className="h-14 w-auto object-contain transition-opacity duration-500 group-hover/card:opacity-0 dark:opacity-0"
                          />
                          {s.logoDark ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={s.logoDark}
                              alt=""
                              aria-hidden
                              className="absolute inset-0 h-14 w-auto object-contain opacity-0 transition-opacity duration-500 group-hover/card:opacity-100 dark:opacity-100"
                            />
                          ) : null}
                        </span>
                      ) : (
                        <span className="text-2xl font-extrabold tracking-tight text-navy-900 transition-colors duration-500 group-hover/card:text-white sm:text-[1.75rem] dark:text-white">
                          {s.name}
                        </span>
                      )}

                      {s.contribution ? (
                        <span className="mt-3 text-sm text-navy-500 transition-colors duration-500 group-hover/card:text-navy-200 dark:text-navy-200">
                          {s.contribution}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );

                return (
                  <li key={s.name}>
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-full rounded-3xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/25"
                      >
                        {card}
                      </a>
                    ) : (
                      card
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="mt-10 text-center text-sm text-navy-400">
              Would your organisation like to stand with couples in 2027?{" "}
              <Link
                href="/sponsor"
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Become a sponsor
              </Link>
            </p>
          </Reveal>
        ) : (
          <Reveal delay={1}>
            <div className="mx-auto mt-12 max-w-3xl rounded-3xl border border-dashed border-navy-200 bg-white/70 px-8 py-12 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <Handshake className="size-7" />
              </span>
              <p className="mt-5 text-xl font-bold text-navy-900">
                Sponsors coming soon
              </p>
              <p className="mx-auto mt-2 max-w-xl text-navy-500">
                We are in conversation with a number of partners. Their names
                and logos will appear here as each is confirmed.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/sponsor">
                  <Button variant="brand">
                    <Mail className="size-4.5" /> Become a sponsor
                  </Button>
                </Link>
              </div>

              <p className="mt-5 text-sm text-navy-400">
                Enquiries go to {SECRETARY_COUPLE_LABEL}.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
