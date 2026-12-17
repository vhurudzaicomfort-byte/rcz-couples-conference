import Image from "next/image";
import Link from "next/link";
import { MapPin, Navigation, Sun, Thermometer, BedDouble } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { GALLERY, CONFERENCE, ACCOMMODATION_OPTIONS } from "@/lib/conference";

export function Venue() {
  return (
    <section id="venue" className="bg-navy-50/50 pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Where we gather"
            title={CONFERENCE.venue}
            description="A lakeside resort on the shores of Lake Mutirikwi outside Masvingo — an open, restful setting for worship, teaching and time together, a short drive from the Great Zimbabwe monument."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Map + gallery */}
          <Reveal className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-2xl border border-navy-100 shadow-soft">
              <iframe
                title={`Map of ${CONFERENCE.venue}`}
                src="https://www.google.com/maps?q=Clevers+Lakeside+Resort+Masvingo+Zimbabwe&z=12&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[300px] w-full border-0 sm:h-[360px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {GALLERY.map((g) => (
                <figure
                  key={g.src}
                  className="relative aspect-4/3 overflow-hidden rounded-xl border border-navy-100"
                >
                  <Image
                    src={g.src}
                    alt={g.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 26vw"
                    className="object-cover transition-transform duration-500 hover:scale-110"
                  />
                  {g.caption && (
                    <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-navy-950/80 to-transparent px-3 pb-2 pt-6 text-xs font-semibold text-white">
                      {g.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
            {/* Where a licence requires attribution it is given on /credits,
                which the CC BY-SA terms permit, rather than under the photo. */}
            {GALLERY.some((g) => g.credit) && (
              <p className="mt-3 text-xs text-navy-400">
                <Link href="/credits" className="hover:text-navy-600 hover:underline">
                  Image credits
                </Link>
              </p>
            )}
          </Reveal>

          {/* Info cards */}
          <Reveal delay={1} className="flex flex-col gap-4">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
              <div className="flex items-start gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <MapPin className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-navy-900">Location</h3>
                  <p className="mt-1 text-sm text-navy-500">
                    {CONFERENCE.venue}, Lake Mutirikwi, {CONFERENCE.venueRegion}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-start gap-3 border-t border-navy-100 pt-4">
                <span className="inline-flex size-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                  <Navigation className="size-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-navy-900">Directions</h3>
                  <p className="mt-1 text-sm text-navy-500">
                    A short drive from Masvingo. Coach transfers available from
                    Harare, Bulawayo, Mutare &amp; Gweru, plus local transfers.
                  </p>
                </div>
              </div>
            </div>

            {/* Weather widget */}
            <div className="rounded-2xl border border-navy-100 bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white shadow-soft">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/70">
                    July · seasonal average
                  </p>
                  <p className="mt-1 text-3xl font-extrabold">22°C</p>
                  <p className="text-sm text-white/80">Mild, dry winter days</p>
                </div>
                <Sun className="size-14 text-white/90" />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
                  <Thermometer className="size-4" /> Low 8°C
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
                  <Sun className="size-4" /> Clear skies
                </div>
              </div>
            </div>

            {/* Accommodation preview */}
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <BedDouble className="size-5" />
                  </span>
                  <h3 className="text-base font-bold text-navy-900">Accommodation</h3>
                </div>
                <Badge tone="orange">Booked separately</Badge>
              </div>
              <p className="mt-3 text-sm text-navy-500">
                The {CONFERENCE.priceLabel} camping fee excludes accommodation.
                Choose your lodging when you register:
              </p>
              <ul className="mt-3 space-y-1.5">
                {ACCOMMODATION_OPTIONS.filter((o) => !o.selfArranged).map((o) => (
                  <li
                    key={o.value}
                    className="flex items-center gap-2 text-sm font-medium text-navy-700"
                  >
                    <span className="size-1.5 shrink-0 rounded-sm bg-brand-500" />
                    {o.label}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
