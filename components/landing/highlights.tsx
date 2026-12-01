import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { Icon } from "@/components/ui/icon";
import { HIGHLIGHTS } from "@/lib/conference";

export function Highlights() {
  return (
    <section id="highlights" className="bg-navy-50/50 pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="What to expect"
            title="Conference highlights"
            description="Three days shaped around worship, teaching, and rest — with room to breathe, reflect, and reconnect."
          />
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((h, i) => (
            <Reveal key={h.title} delay={i % 4}>
              <article className="group h-full rounded-2xl border border-navy-100 bg-white p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
                <div className="inline-flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-[0_8px_20px_-8px_rgba(37,186,236,0.7)] transition-transform duration-300 group-hover:scale-110">
                  <Icon name={h.icon} size={22} />
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{h.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-500">
                  {h.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
