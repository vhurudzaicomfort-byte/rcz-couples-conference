import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Badge } from "@/components/ui/badge";
import { SPEAKERS } from "@/lib/conference";

export function Speakers() {
  return (
    <section id="speakers" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="Voices you'll hear"
            title="Featured speakers"
            description="Pastors, counsellors, and mentors who have walked the long road of marriage and ministry."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SPEAKERS.map((s, i) => (
            <Reveal key={s.name} delay={i}>
              <article className="group overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={s.image}
                    alt={s.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-navy-950/5 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <Badge tone="brand" className="bg-white/90 text-brand-700 ring-0">
                      {s.topic}
                    </Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-base font-bold text-navy-900">{s.name}</h3>
                  <p className="mt-1 text-sm text-navy-500">{s.role}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
