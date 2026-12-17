import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Quote } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { PAST_EDITION } from "@/lib/conference";

/**
 * Last year's conference, in photographs taken there.
 *
 * Social proof for couples deciding about 2027: these are real delegates at
 * the 2026 gathering, not stock imagery. Everything stated here is drawn
 * from PAST_EDITION so there is a single place to correct it, and nothing
 * is claimed that the church has not confirmed.
 */
export function Highlights2026() {
  return (
    <section className="bg-white py-20 sm:py-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={`Highlights · ${PAST_EDITION.year}`}
            title="Last year, couples came home changed"
            description={`${PAST_EDITION.venue}, ${PAST_EDITION.region}. Three days of worship, teaching and fellowship — and the friendships that carried on long after everyone drove home.`}
          />
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PAST_EDITION.gallery.map((photo, i) => (
            <Reveal key={photo.src} delay={i}>
              <figure
                className={
                  "group relative aspect-4/3 overflow-hidden rounded-2xl border border-navy-100 shadow-soft"
                }
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-950/85 via-navy-950/40 to-transparent px-4 pb-3.5 pt-10 text-sm font-semibold text-white">
                  {photo.caption}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {/* Invitation to act, while the photographs are still on screen. */}
        <Reveal delay={2}>
          <div className="mt-12 overflow-hidden rounded-3xl border border-navy-100 bg-navy-50/60 p-8 sm:p-10">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
              <div>
                <Quote className="size-7 text-brand-400" />
                <p className="mt-4 max-w-2xl text-xl font-semibold leading-snug text-navy-900 sm:text-2xl">
                  {PAST_EDITION.invitation}
                </p>
                <p className="mt-4 text-sm text-navy-500">
                  {PAST_EDITION.year} was held at {PAST_EDITION.venue} in{" "}
                  {PAST_EDITION.region}. In 2027 we gather on the shores of
                  Lake Mutirikwi.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link href="/register">
                  <Button variant="brand" size="lg" className="w-full">
                    Register for 2027 <ArrowRight className="size-4.5" />
                  </Button>
                </Link>
                <Link href="/venue">
                  <Button variant="outline" size="lg" className="w-full">
                    See the venue
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
