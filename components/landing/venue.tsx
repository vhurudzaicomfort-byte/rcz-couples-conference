import Image from "next/image";
import { MapPin, Navigation, Sun, Thermometer, BedDouble } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { GALLERY, CONFERENCE } from "@/lib/conference";

export function Venue() {
  return (
    <section id="venue" className="bg-navy-50/50 pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Where we gather"
            title="Great Zimbabwe"
            description="A UNESCO World Heritage Site of ancient dry-stone architecture — a majestic, peaceful setting for reflection and renewal."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* Map + gallery */}
          <Reveal className="flex flex-col gap-6">
            <div className="overflow-hidden rounded-2xl border border-navy-100 shadow-soft">
              <iframe
                title="Map of Great Zimbabwe"
                src="https://www.google.com/maps?q=Great+Zimbabwe+National+Monument&z=12&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[300px] w-full border-0 sm:h-[360px]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {GALLERY.map((g) => (
                <div
                  key={g.src}
                  className="relative aspect-square overflow-hidden rounded-xl border border-navy-100"
                >
                  <Image
                    src={g.src}
                    alt={g.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-cover transition-transform duration-500 hover:scale-110"
                  />
                </div>
              ))}
            </div>
            {/* Attribution is a licence condition for any gallery image carrying a credit. */}
            {GALLERY.some((g) => g.credit) && (
              <p className="mt-3 text-xs text-navy-400">
                {GALLERY.filter((g) => g.credit)
                  .map((g) => g.credit)
                  .join(" · ")}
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
                    {CONFERENCE.venue} National Monument, {CONFERENCE.venueRegion}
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
                    30 minutes from Masvingo. Coach transfers available from Harare,
                    Bulawayo &amp; Masvingo Airport.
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
                <Badge tone="green">Included</Badge>
              </div>
              <p className="mt-3 text-sm text-navy-500">
                En-suite twin &amp; double rooms at partner lodges within minutes of the
                venue. Premium upgrades available on request.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
