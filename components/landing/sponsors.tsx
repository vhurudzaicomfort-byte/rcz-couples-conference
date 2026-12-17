import Link from "next/link";
import { Handshake, Mail } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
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
            <ul className="mt-12 grid grid-cols-2 items-center gap-8 sm:grid-cols-3 lg:grid-cols-4">
              {SPONSORS.map((s) => (
                <li key={s.name} className="flex justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.logo}
                    alt={s.name}
                    className="h-14 w-auto object-contain opacity-80 transition-opacity hover:opacity-100"
                  />
                </li>
              ))}
            </ul>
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
