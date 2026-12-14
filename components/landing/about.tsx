import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { CONFERENCE } from "@/lib/conference";

const stats = [
  { value: String(CONFERENCE.dayCount), label: "Days of renewal" },
  { value: "12+", label: "Sessions & workshops" },
  { value: String(CONFERENCE.seatsTotal), label: "Couples expected" },
  { value: "TBA", label: "Speakers & mentors" },
];

export function About() {
  return (
    <section id="about" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="About the conference"
            title={
              <>
                A sacred pause to invest in the{" "}
                <span className="text-gradient">covenant</span> you made
              </>
            }
            description={`Set on the shores of Lake Mutirikwi at ${CONFERENCE.venue}, the ${CONFERENCE.year} gathering brings couples together under the theme “${CONFERENCE.theme}” — to be taught, restored, and sent out stronger. Every detail, from worship to workshops to shared meals, is designed to draw you closer to God and to each other.`}
          />
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i}>
              <div className="rounded-2xl border border-navy-100 bg-gradient-to-b from-white to-navy-50/40 p-6 text-center shadow-soft">
                <p className="text-4xl font-extrabold tracking-tight text-navy-900">
                  {s.value}
                </p>
                <p className="mt-1.5 text-sm font-medium text-navy-500">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
