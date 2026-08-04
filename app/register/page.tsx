"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Users,
  UserRound,
  Heart,
  SlidersHorizontal,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  QrCode,
} from "lucide-react";
import { Seal } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select, Field, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ContactLinks } from "@/components/site/contact-links";
import { CONFERENCE } from "@/lib/conference";
import { usd, cn } from "@/lib/utils";

type Form = {
  email: string;
  phone: string;
  password: string;
  s1Name: string;
  s1Email: string;
  s1Phone: string;
  s2Name: string;
  s2Email: string;
  s2Dietary: string;
  church: string;
  city: string;
  accommodation: string;
  mealPlan: string;
  transport: string;
  workshop: string;
  payOption: "full" | "deposit";
  agree: boolean;
};

const initial: Form = {
  email: "",
  phone: "",
  password: "",
  s1Name: "",
  s1Email: "",
  s1Phone: "",
  s2Name: "",
  s2Email: "",
  s2Dietary: "No restrictions",
  church: "",
  city: "",
  accommodation: "Twin Suite (included)",
  mealPlan: "Full board (included)",
  transport: "I will arrange my own",
  workshop: "Ministry Couples",
  payOption: "deposit",
  agree: false,
};

const STEPS = [
  { id: "account", label: "Account", icon: Users },
  { id: "spouse1", label: "Primary spouse", icon: UserRound },
  { id: "spouse2", label: "Second spouse", icon: Heart },
  { id: "prefs", label: "Preferences", icon: SlidersHorizontal },
  { id: "pay", label: "Review & pay", icon: CreditCard },
] as const;

const deposit = Math.round(CONFERENCE.priceUSD * 0.3);

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const set = (k: keyof Form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  function validate(s: number): boolean {
    const e: Record<string, string> = {};
    const req = (k: keyof Form, msg: string) => {
      if (!String(form[k]).trim()) e[k] = msg;
    };
    if (s === 0) {
      req("email", "Email is required");
      req("phone", "Phone is required");
      if (form.password.length < 6) e.password = "Use at least 6 characters";
    }
    if (s === 1) {
      req("s1Name", "Full name is required");
      req("s1Email", "Email is required");
    }
    if (s === 2) {
      req("s2Name", "Full name is required");
    }
    if (s === 3) {
      req("church", "Church is required");
      req("city", "City is required");
    }
    if (s === 4 && !form.agree) e.agree = "Please accept the terms to continue";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else setDone(true);
  }
  function back() {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  const total = form.payOption === "full" ? CONFERENCE.priceUSD : deposit;

  if (done) return <SuccessView form={form} />;

  return (
    <div className="min-h-screen bg-canvas">
      {/* top bar */}
      <header className="border-b border-navy-100 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Seal size={34} />
            <span className="text-sm font-extrabold text-navy-900">RCZ Couples Conference</span>
          </Link>
          <Link href="/" className="text-sm font-semibold text-navy-500 hover:text-navy-800">
            Save &amp; exit
          </Link>
        </div>
      </header>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[280px_1fr] lg:py-12">
        {/* Stepper */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <h1 className="text-xl font-extrabold tracking-tight text-navy-900">Register your couple</h1>
          <p className="mt-1 text-sm text-navy-500">Five short steps. It takes about 3 minutes.</p>

          <ol className="mt-6 space-y-1">
            {STEPS.map((s, i) => {
              const active = i === step;
              const complete = i < step;
              return (
                <li key={s.id}>
                  <button
                    onClick={() => i < step && setStep(i)}
                    disabled={i > step}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors",
                      active && "bg-brand-50",
                      i < step && "hover:bg-navy-50",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1",
                        complete
                          ? "bg-green-600 text-white ring-green-600"
                          : active
                            ? "bg-brand-500 text-white ring-brand-500"
                            : "bg-white text-navy-400 ring-navy-200",
                      )}
                    >
                      {complete ? <Check className="size-4" /> : i + 1}
                    </span>
                    <span className={cn("font-semibold", active ? "text-navy-900" : complete ? "text-navy-700" : "text-navy-400")}>
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-4 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">Conference</p>
            <p className="mt-1 text-sm font-bold text-navy-900">{CONFERENCE.dateLabel}</p>
            <p className="text-sm text-navy-500">{CONFERENCE.venue}</p>
            <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-3">
              <span className="text-sm font-semibold text-navy-600">Per couple</span>
              <span className="font-extrabold text-navy-900">{CONFERENCE.priceLabel}</span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              Need help registering?
            </p>
            <p className="mt-1 text-sm text-navy-500">
              Contact our team &mdash; tap to call or message on WhatsApp.
            </p>
            <ContactLinks className="mt-3" />
          </div>
        </aside>

        {/* Form panel */}
        <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft sm:p-8">
          {/* progress */}
          <div className="mb-6 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy-100">
              <div
                className="h-full rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              />
            </div>
            <span className="text-xs font-bold text-navy-400">
              Step {step + 1} of {STEPS.length}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
            >
              {step === 0 && (
                <StepShell title="Create your couple account" desc="This is how you'll sign in and receive conference updates.">
                  <Field label="Couple email address" htmlFor="email" error={errors.email}>
                    <Input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@email.com" aria-invalid={!!errors.email} />
                  </Field>
                  <Field label="Phone number" htmlFor="phone" error={errors.phone}>
                    <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+263 77 000 0000" aria-invalid={!!errors.phone} />
                  </Field>
                  <Field label="Create a password" htmlFor="password" error={errors.password} hint="At least 6 characters.">
                    <Input id="password" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="••••••••" aria-invalid={!!errors.password} />
                  </Field>
                </StepShell>
              )}

              {step === 1 && (
                <StepShell title="Primary spouse" desc="Tell us about the first spouse.">
                  <Field label="Full name" htmlFor="s1Name" error={errors.s1Name}>
                    <Input id="s1Name" value={form.s1Name} onChange={(e) => set("s1Name", e.target.value)} placeholder="e.g. Farai Mutasa" aria-invalid={!!errors.s1Name} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email" htmlFor="s1Email" error={errors.s1Email}>
                      <Input id="s1Email" type="email" value={form.s1Email} onChange={(e) => set("s1Email", e.target.value)} placeholder="spouse1@email.com" aria-invalid={!!errors.s1Email} />
                    </Field>
                    <Field label="Phone (optional)" htmlFor="s1Phone">
                      <Input id="s1Phone" value={form.s1Phone} onChange={(e) => set("s1Phone", e.target.value)} placeholder="+263 …" />
                    </Field>
                  </div>
                </StepShell>
              )}

              {step === 2 && (
                <StepShell title="Second spouse" desc="Now the second spouse's details.">
                  <Field label="Full name" htmlFor="s2Name" error={errors.s2Name}>
                    <Input id="s2Name" value={form.s2Name} onChange={(e) => set("s2Name", e.target.value)} placeholder="e.g. Nyasha Mutasa" aria-invalid={!!errors.s2Name} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email (optional)" htmlFor="s2Email">
                      <Input id="s2Email" type="email" value={form.s2Email} onChange={(e) => set("s2Email", e.target.value)} placeholder="spouse2@email.com" />
                    </Field>
                    <Field label="Dietary preference" htmlFor="s2Dietary">
                      <Select id="s2Dietary" value={form.s2Dietary} onChange={(e) => set("s2Dietary", e.target.value)}>
                        <option>No restrictions</option>
                        <option>Vegetarian</option>
                        <option>Halaal</option>
                        <option>Gluten-free</option>
                      </Select>
                    </Field>
                  </div>
                </StepShell>
              )}

              {step === 3 && (
                <StepShell title="Preferences" desc="Help us tailor your conference experience.">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Home church" htmlFor="church" error={errors.church}>
                      <Input id="church" value={form.church} onChange={(e) => set("church", e.target.value)} placeholder="e.g. RCZ Avondale" aria-invalid={!!errors.church} />
                    </Field>
                    <Field label="City" htmlFor="city" error={errors.city}>
                      <Input id="city" value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Harare" aria-invalid={!!errors.city} />
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Accommodation" htmlFor="accommodation">
                      <Select id="accommodation" value={form.accommodation} onChange={(e) => set("accommodation", e.target.value)}>
                        <option>Twin Suite (included)</option>
                        <option>Double Room (included)</option>
                        <option>Premium Chalet (+ $180)</option>
                      </Select>
                    </Field>
                    <Field label="Meal plan" htmlFor="mealPlan">
                      <Select id="mealPlan" value={form.mealPlan} onChange={(e) => set("mealPlan", e.target.value)}>
                        <option>Full board (included)</option>
                        <option>Half board (included)</option>
                      </Select>
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Transport" htmlFor="transport">
                      <Select id="transport" value={form.transport} onChange={(e) => set("transport", e.target.value)}>
                        <option>I will arrange my own</option>
                        <option>Coach transfer — Harare (+ $40)</option>
                        <option>Coach transfer — Bulawayo (+ $40)</option>
                        <option>Airport transfer — Masvingo (+ $25)</option>
                      </Select>
                    </Field>
                    <Field label="Workshop track" htmlFor="workshop">
                      <Select id="workshop" value={form.workshop} onChange={(e) => set("workshop", e.target.value)}>
                        <option>Ministry Couples</option>
                        <option>Newlyweds</option>
                        <option>Parenting &amp; Family</option>
                        <option>Blended Families</option>
                      </Select>
                    </Field>
                  </div>
                </StepShell>
              )}

              {step === 4 && (
                <StepShell title="Review & payment" desc="Confirm your details and choose how to pay.">
                  <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-navy-900">Standard Couple Package</p>
                        <p className="text-sm text-navy-500">{form.s1Name || "Spouse 1"} &amp; {form.s2Name || "Spouse 2"}</p>
                      </div>
                      <span className="font-extrabold text-navy-900">{CONFERENCE.priceLabel}</span>
                    </div>
                    <div className="mt-4 space-y-1.5 border-t border-navy-100 pt-4 text-sm text-navy-600">
                      <SummaryRow label="Accommodation" value={form.accommodation} />
                      <SummaryRow label="Meals" value={form.mealPlan} />
                      <SummaryRow label="Transport" value={form.transport} />
                      <SummaryRow label="Workshop" value={form.workshop} />
                    </div>
                  </div>

                  <div className="mt-5">
                    <Label>Payment option</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <PayOption
                        active={form.payOption === "deposit"}
                        onClick={() => set("payOption", "deposit")}
                        title="Pay 30% deposit"
                        amount={usd(deposit)}
                        note="Balance in instalments"
                      />
                      <PayOption
                        active={form.payOption === "full"}
                        onClick={() => set("payOption", "full")}
                        title="Pay in full"
                        amount={usd(CONFERENCE.priceUSD)}
                        note="Settle everything now"
                      />
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label="Card number" htmlFor="card" className="sm:col-span-2">
                      <Input id="card" placeholder="4242 4242 4242 4242" inputMode="numeric" />
                    </Field>
                    <Field label="Expiry" htmlFor="exp">
                      <Input id="exp" placeholder="MM / YY" />
                    </Field>
                    <Field label="CVC" htmlFor="cvc">
                      <Input id="cvc" placeholder="123" inputMode="numeric" />
                    </Field>
                  </div>

                  <label className="mt-5 flex items-start gap-2.5 text-sm text-navy-600">
                    <input
                      type="checkbox"
                      checked={form.agree}
                      onChange={(e) => set("agree", e.target.checked)}
                      className="mt-0.5 size-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms" className="font-semibold text-brand-600 hover:underline">Terms of Service</Link> and{" "}
                      <Link href="/privacy" className="font-semibold text-brand-600 hover:underline">Privacy Policy</Link>.
                    </span>
                  </label>
                  {errors.agree && <p className="mt-1.5 text-xs font-medium text-red-600">{errors.agree}</p>}

                  <p className="mt-4 flex items-center gap-2 text-xs text-navy-400">
                    <ShieldCheck className="size-4 text-green-600" />
                    Payments are encrypted and processed securely. This is a demo — no card is charged.
                  </p>
                </StepShell>
              )}
            </motion.div>
          </AnimatePresence>

          {/* nav */}
          <div className="mt-8 flex items-center justify-between border-t border-navy-100 pt-6">
            <Button variant="ghost" onClick={back} disabled={step === 0} className={step === 0 ? "invisible" : ""}>
              <ArrowLeft className="size-4" /> Back
            </Button>
            <Button variant="brand" size="lg" onClick={next}>
              {step === STEPS.length - 1 ? (
                <>Pay {usd(total)} &amp; register</>
              ) : (
                <>Continue <ArrowRight className="size-4.5" /></>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepShell({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-xl font-extrabold text-navy-900">{title}</h2>
      <p className="mt-1 text-sm text-navy-500">{desc}</p>
      <div className="mt-6 space-y-4">{children}</div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-navy-400">{label}</span>
      <span className="font-semibold text-navy-700">{value}</span>
    </div>
  );
}

function PayOption({
  active,
  onClick,
  title,
  amount,
  note,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  amount: string;
  note: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-2xl border p-4 text-left transition-all",
        active ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20" : "border-navy-200 bg-white hover:border-navy-300",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-navy-900">{title}</span>
        <span className={cn("inline-flex size-5 items-center justify-center rounded-full", active ? "bg-brand-500 text-white" : "ring-1 ring-navy-300")}>
          {active && <Check className="size-3.5" />}
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold text-navy-900">{amount}</p>
      <p className="text-xs text-navy-500">{note}</p>
    </button>
  );
}

function SuccessView({ form }: { form: Form }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-lg rounded-3xl border border-navy-100 bg-white p-8 text-center shadow-lift sm:p-10"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 12, delay: 0.15 }}
          className="mx-auto flex size-20 items-center justify-center rounded-full bg-green-50 text-green-600"
        >
          <CheckCircle2 className="size-11" strokeWidth={2.2} />
        </motion.div>
        <Badge tone="green" className="mt-6">Registration confirmed</Badge>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          You're all set{form.s1Name ? `, ${form.s1Name.split(" ")[0]}` : ""}!
        </h1>
        <p className="mt-3 text-navy-500">
          Your couple is registered for the RCZ International Couples Conference {CONFERENCE.year}.
          A confirmation and QR ticket have been sent to {form.email || "your email"}.
        </p>

        <div className="mt-6 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-left">
          <div className="flex items-center justify-between text-sm">
            <span className="text-navy-500">Couple ID</span>
            <span className="font-bold text-navy-900">RCZ-2027-0512</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-navy-500">Dates</span>
            <span className="font-bold text-navy-900">{CONFERENCE.dateLabel}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-navy-500">Payment</span>
            <span className="font-bold text-green-600">
              {form.payOption === "full" ? "Paid in full" : `${usd(deposit)} deposit received`}
            </span>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/dashboard" className={buttonVariants({ variant: "brand", size: "lg", className: "flex-1" })}>
            Go to dashboard <ArrowRight className="size-4.5" />
          </Link>
          <Link href="/dashboard/ticket" className={buttonVariants({ variant: "outline", size: "lg", className: "flex-1" })}>
            <QrCode className="size-4.5" /> View ticket
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
