import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input, Textarea, Select, Field } from "@/components/ui/input";
import { Progress, ProgressRing } from "@/components/ui/progress";
import { SectionHeading } from "@/components/ui/section";
import { CheckCircle2, Info, ArrowRight, Check } from "lucide-react";

export const metadata = { title: "Design System" };

const RAMPS: { name: string; note: string; shades: [string, string][] }[] = [
  {
    name: "Navy",
    note: "Primary ink, headings, dark surfaces",
    shades: [
      ["50", "#eff3f9"], ["100", "#dbe4f0"], ["300", "#93accb"],
      ["500", "#47648f"], ["700", "#2b3f60"], ["900", "#142943"],
    ],
  },
  {
    name: "Brand Blue",
    note: "Primary action, links, focus",
    shades: [
      ["50", "#eef9fe"], ["100", "#d5f1fc"], ["300", "#71d3f4"],
      ["500", "#25baec"], ["700", "#127aa2"], ["900", "#16546e"],
    ],
  },
  {
    name: "Green",
    note: "Success, confirmed, inclusive states",
    shades: [
      ["50", "#ebfaf0"], ["100", "#cbf1d8"], ["300", "#5ecd8a"],
      ["500", "#16974e"], ["700", "#0f6c37"], ["900", "#0d4727"],
    ],
  },
  {
    name: "Orange",
    note: "Accents only — never primary surfaces",
    shades: [
      ["50", "#fef5eb"], ["100", "#fce4c9"], ["300", "#f7a755"],
      ["500", "#f48526"], ["700", "#b45010"], ["900", "#763714"],
    ],
  },
];

const NAV = [
  { id: "colours", label: "Colours" },
  { id: "typography", label: "Typography" },
  { id: "spacing", label: "Spacing & Radius" },
  { id: "elevation", label: "Elevation" },
  { id: "buttons", label: "Buttons" },
  { id: "badges", label: "Badges" },
  { id: "forms", label: "Form Controls" },
  { id: "cards", label: "Cards & Progress" },
  { id: "motion", label: "Motion & A11y" },
];

function Block({
  id,
  eyebrow,
  title,
  description,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-navy-100 py-14 first:border-t-0">
      <SectionHeading align="left" eyebrow={eyebrow} title={title} description={description} />
      <div className="mt-8">{children}</div>
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24">
        {/* header */}
        <div className="border-b border-navy-100 bg-gradient-to-b from-brand-50/60 to-white">
          <div className="container-page py-14">
            <Badge tone="brand">Design System</Badge>
            <h1 className="mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
              The RCZ Conference <span className="text-gradient">design language</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-navy-500">
              A calm, premium, and accessible system built on Montserrat and a disciplined
              four-colour palette. Every component is composable, responsive, and tuned for
              WCAG 2.2 AA.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className="rounded-full border border-navy-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-navy-600 transition-colors hover:border-brand-300 hover:text-brand-700"
                >
                  {n.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="container-page">
          {/* Colours */}
          <Block
            id="colours"
            eyebrow="Foundations"
            title="Colour"
            description="Four brand colours plus a neutral navy scale. Blue drives action, green signals success, and orange is reserved strictly for accents."
          >
            <div className="grid gap-8 lg:grid-cols-2">
              {RAMPS.map((ramp) => (
                <div key={ramp.name}>
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-base font-bold text-navy-900">{ramp.name}</h3>
                    <p className="text-xs text-navy-400">{ramp.note}</p>
                  </div>
                  <div className="mt-3 grid grid-cols-6 overflow-hidden rounded-xl border border-navy-100">
                    {ramp.shades.map(([shade, hex]) => (
                      <div key={shade}>
                        <div className="h-16" style={{ backgroundColor: hex }} />
                        <div className="bg-white px-1 py-1.5 text-center">
                          <p className="text-[10px] font-bold text-navy-700">{shade}</p>
                          <p className="text-[8px] text-navy-400">{hex}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Block>

          {/* Typography */}
          <Block
            id="typography"
            eyebrow="Foundations"
            title="Typography"
            description="Montserrat across the board, with a tight, confident hierarchy. Weights range from 400 to 800."
          >
            <div className="space-y-6 rounded-2xl border border-navy-100 bg-white p-8 shadow-soft">
              {[
                { label: "Hero Title · 800 · text-5xl", node: <p className="text-5xl font-extrabold tracking-tight text-navy-900">Two Becoming One</p> },
                { label: "Page Title · 800 · text-3xl", node: <p className="text-3xl font-extrabold tracking-tight text-navy-900">Conference Dashboard</p> },
                { label: "Section Heading · 700 · text-2xl", node: <p className="text-2xl font-bold text-navy-900">Featured Speakers</p> },
                { label: "Card Heading · 700 · text-lg", node: <p className="text-lg font-bold text-navy-900">Payment progress</p> },
                { label: "Body · 400 · text-base", node: <p className="text-base text-navy-600">Five days of worship, teaching, and fellowship for couples among the ancient stones of Great Zimbabwe.</p> },
                { label: "Caption · 400 · text-sm", node: <p className="text-sm text-navy-500">Registration confirmed · Couple ID RCZ-2027-0428</p> },
                { label: "Label · 700 uppercase · text-xs", node: <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">Conference begins in</p> },
                { label: "Button · 600 · text-sm", node: <span className="text-sm font-semibold text-navy-900">Register Now</span> },
              ].map((row) => (
                <div key={row.label} className="grid items-baseline gap-2 border-t border-navy-100 pt-5 first:border-t-0 first:pt-0 sm:grid-cols-[220px_1fr]">
                  <p className="text-xs font-semibold text-navy-400">{row.label}</p>
                  <div>{row.node}</div>
                </div>
              ))}
            </div>
          </Block>

          {/* Spacing & radius */}
          <Block
            id="spacing"
            eyebrow="Foundations"
            title="Spacing & Radius"
            description="A 4px base scale keeps rhythm consistent. Corners are generous and soft — from subtle inputs to pill-shaped actions."
          >
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
                <p className="mb-4 text-sm font-bold text-navy-900">Spacing scale</p>
                <div className="space-y-3">
                  {[2, 4, 6, 8, 12, 16].map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <span className="w-12 text-xs font-semibold text-navy-400">{s * 4}px</span>
                      <div className="h-4 rounded bg-brand-500" style={{ width: s * 8 }} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
                <p className="mb-4 text-sm font-bold text-navy-900">Radius</p>
                <div className="flex flex-wrap items-end gap-4">
                  {[
                    ["rounded-lg", "rounded-lg"],
                    ["rounded-xl", "rounded-xl"],
                    ["rounded-2xl", "rounded-2xl"],
                    ["rounded-3xl", "rounded-3xl"],
                    ["rounded-full", "rounded-full"],
                  ].map(([label, cls]) => (
                    <div key={label} className="text-center">
                      <div className={`size-16 border border-navy-200 bg-navy-50 ${cls}`} />
                      <p className="mt-1.5 text-[10px] font-semibold text-navy-400">{label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Block>

          {/* Elevation */}
          <Block
            id="elevation"
            eyebrow="Foundations"
            title="Elevation"
            description="Three soft, low-contrast shadows create depth without harsh edges."
          >
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                ["shadow-soft", "shadow-soft"],
                ["shadow-card", "shadow-card"],
                ["shadow-lift", "shadow-lift"],
              ].map(([label, cls]) => (
                <div key={label} className={`rounded-2xl border border-navy-100 bg-white p-8 text-center ${cls}`}>
                  <p className="text-sm font-bold text-navy-900">{label}</p>
                  <p className="mt-1 text-xs text-navy-400">Layered depth</p>
                </div>
              ))}
            </div>
          </Block>

          {/* Buttons */}
          <Block
            id="buttons"
            eyebrow="Components"
            title="Buttons"
            description="Seven variants across four sizes. Brand for primary action, navy for solid intent, outline and ghost for secondary paths."
          >
            <div className="space-y-6 rounded-2xl border border-navy-100 bg-white p-8 shadow-soft">
              {(["brand", "primary", "secondary", "outline", "ghost", "subtle", "destructive"] as const).map((v) => (
                <div key={v} className="flex flex-wrap items-center gap-3 border-t border-navy-100 pt-5 first:border-t-0 first:pt-0">
                  <span className="w-24 text-xs font-semibold text-navy-400">{v}</span>
                  <Button variant={v} size="sm">Small</Button>
                  <Button variant={v} size="md">Medium <ArrowRight className="size-4" /></Button>
                  <Button variant={v} size="lg">Large</Button>
                </div>
              ))}
            </div>
          </Block>

          {/* Badges */}
          <Block
            id="badges"
            eyebrow="Components"
            title="Badges"
            description="Compact status pills for state and metadata."
          >
            <div className="flex flex-wrap gap-3 rounded-2xl border border-navy-100 bg-white p-8 shadow-soft">
              <Badge tone="navy">Navy</Badge>
              <Badge tone="brand">Brand</Badge>
              <Badge tone="green"><Check className="size-3" /> Confirmed</Badge>
              <Badge tone="orange">Pending</Badge>
              <Badge tone="neutral">Neutral</Badge>
              <Badge tone="red">Overdue</Badge>
            </div>
          </Block>

          {/* Forms */}
          <Block
            id="forms"
            eyebrow="Components"
            title="Form controls"
            description="Accessible inputs with clear labels, hints, and error states. Focus rings meet contrast requirements."
          >
            <div className="grid gap-6 rounded-2xl border border-navy-100 bg-white p-8 shadow-soft lg:grid-cols-2">
              <Field label="Full name" hint="As it appears on your ID">
                <Input placeholder="Farai Mutasa" />
              </Field>
              <Field label="Email" error="Please enter a valid email address">
                <Input defaultValue="not-an-email" aria-invalid />
              </Field>
              <Field label="Workshop track">
                <Select defaultValue="">
                  <option value="" disabled>Choose a track</option>
                  <option>Newlyweds</option>
                  <option>Parenting</option>
                  <option>Ministry Couples</option>
                </Select>
              </Field>
              <Field label="Dietary notes" hint="Optional">
                <Textarea placeholder="Any allergies or preferences" />
              </Field>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-6 w-11 items-center rounded-full bg-brand-500 p-0.5">
                  <span className="size-5 translate-x-5 rounded-full bg-white shadow-sm transition" />
                </span>
                <span className="text-sm font-medium text-navy-700">Email notifications</span>
              </div>
              <label className="flex items-center gap-3">
                <span className="inline-flex size-5 items-center justify-center rounded-md bg-brand-500 text-white">
                  <Check className="size-3.5" />
                </span>
                <span className="text-sm font-medium text-navy-700">I agree to the terms</span>
              </label>
            </div>
          </Block>

          {/* Cards & Progress */}
          <Block
            id="cards"
            eyebrow="Components"
            title="Cards & progress"
            description="Surfaces and progress indicators used throughout the dashboards."
          >
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr_auto]">
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                    <CheckCircle2 className="size-5" />
                  </span>
                  <div>
                    <p className="font-bold text-navy-900">Accommodation</p>
                    <p className="text-sm text-navy-500">Twin Suite · 5 nights</p>
                  </div>
                </div>
              </Card>
              <Card className="space-y-4 p-6">
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold text-navy-500">
                    <span>Payment</span><span>70%</span>
                  </div>
                  <Progress value={70} />
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold text-navy-500">
                    <span>Capacity</span><span>64%</span>
                  </div>
                  <Progress value={64} tone="green" />
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-semibold text-navy-500">
                    <span>Outstanding</span><span>28%</span>
                  </div>
                  <Progress value={28} tone="orange" />
                </div>
              </Card>
              <Card className="flex items-center justify-center p-6">
                <ProgressRing value={70} tone="green">
                  <span className="text-2xl font-extrabold text-navy-900">70%</span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">Paid</span>
                </ProgressRing>
              </Card>
            </div>
          </Block>

          {/* Motion & a11y */}
          <Block
            id="motion"
            eyebrow="Principles"
            title="Motion & accessibility"
            description="Animation is purposeful and restrained; accessibility is a baseline, not an afterthought."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: Info, title: "Purposeful motion", body: "Transitions are short (200–550ms) and easing is soft. All motion honours prefers-reduced-motion." },
                { icon: CheckCircle2, title: "WCAG 2.2 AA", body: "Colour pairings meet contrast ratios; text remains legible and resizable." },
                { icon: CheckCircle2, title: "Keyboard first", body: "Every interactive element is reachable and operable by keyboard with a visible focus ring." },
                { icon: CheckCircle2, title: "Semantic markup", body: "Landmarks, labels, and ARIA roles support screen readers throughout." },
              ].map((g) => (
                <div key={g.title} className="flex gap-3 rounded-2xl border border-navy-100 bg-white p-6 shadow-soft">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <g.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-bold text-navy-900">{g.title}</p>
                    <p className="mt-1 text-sm text-navy-500">{g.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Block>
        </div>
      </main>
      <Footer />
    </>
  );
}
