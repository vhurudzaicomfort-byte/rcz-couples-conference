"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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
  Clock3,
  ShieldCheck,
  Upload,
  FileCheck2,
  X,
  Info,
} from "lucide-react";
import { Seal } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input, Select, Field, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ContactLinks } from "@/components/site/contact-links";
import { InstallApp } from "@/components/pwa/install-app";
import {
  CONFERENCE,
  ACCOMMODATION_OPTIONS,
  TRANSPORT_OPTIONS,
  PAYMENT_METHODS,
  PAYMENT_DETAILS_CONFIRMED,
  PAYMENT_NOTE,
  TREASURER_COUPLE,
  TREASURER_COUPLE_LABEL,
  SECRETARY_COUPLE,
} from "@/lib/conference";
import { usd, cn } from "@/lib/utils";

/** Who the person filling in the form is registering. */
type RegistrationFor = "self" | "other";

type Form = {
  registeringFor: RegistrationFor;
  /** Set when registeringFor === "other" — who submitted on their behalf. */
  submitterName: string;
  submitterPhone: string;

  email: string;
  phone: string;
  password: string;

  s1Name: string;
  s1Email: string;
  s1Phone: string;
  s1Dietary: string;

  s2Name: string;
  s2Email: string;
  s2Phone: string;
  s2Dietary: string;

  congregation: string;
  city: string;
  accommodation: string;
  transport: string;
  transportDetail: string;
  workshop: string;

  payOption: "full" | "deposit";
  paymentMethod: string;
  paymentReference: string;
  popFileName: string;
  agree: boolean;
};

const DIETARY = [
  "No restrictions",
  "Vegetarian",
  "Halaal",
  "Gluten-free",
  "Diabetic",
  "Other (tell us at check-in)",
];

const initial: Form = {
  registeringFor: "self",
  submitterName: "",
  submitterPhone: "",
  email: "",
  phone: "",
  password: "",
  s1Name: "",
  s1Email: "",
  s1Phone: "",
  s1Dietary: DIETARY[0],
  s2Name: "",
  s2Email: "",
  s2Phone: "",
  s2Dietary: DIETARY[0],
  congregation: "",
  city: "",
  accommodation: ACCOMMODATION_OPTIONS[0].value,
  transport: TRANSPORT_OPTIONS[0].value,
  transportDetail: "",
  workshop: "Ministry Couples",
  payOption: "deposit",
  paymentMethod: PAYMENT_METHODS[0].value,
  paymentReference: "",
  popFileName: "",
  agree: false,
};

const STEPS = [
  { id: "account", label: "Account", icon: Users },
  { id: "spouse1", label: "First spouse", icon: UserRound },
  { id: "spouse2", label: "Second spouse", icon: Heart },
  { id: "prefs", label: "Preferences", icon: SlidersHorizontal },
  { id: "pay", label: "Payment & POP", icon: CreditCard },
] as const;

/** Accepted proof-of-payment formats and the 5 MB ceiling. */
const POP_ACCEPT = "image/png,image/jpeg,image/webp,application/pdf";
const POP_MAX_BYTES = 5 * 1024 * 1024;

export default function RegisterPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  /**
   * The chosen file itself. Kept in a ref rather than form state because a
   * File is not serialisable and must survive re-renders unchanged.
   */
  const popFileRef = useRef<File | null>(null);
  /**
   * Whether the server can accept a registration at all. Checked on load so
   * a couple is told up front rather than at the end of the wizard.
   * null = still checking.
   */
  const [registrationOpen, setRegistrationOpen] = useState<boolean | null>(null);
  /**
   * Set when a couple arrives through another couple's link. Held in a ref
   * as well so it survives the wizard and reaches the submission — the
   * whole point is that the invitation gets credited.
   */
  const [invitedBy, setInvitedBy] = useState<string | null>(null);
  const inviteCodeRef = useRef<string | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("invite");
    if (!code) return;
    inviteCodeRef.current = code;
    fetch(`/api/invitations/${encodeURIComponent(code)}`)
      .then((r) => r.json())
      .then((d) => setInvitedBy(d?.invite?.inviter ?? null))
      // A greeting that fails to load must never block a registration.
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setRegistrationOpen(Boolean(d?.registrationOpen));
      })
      .catch(() => {
        if (!cancelled) setRegistrationOpen(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const set = (k: keyof Form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const amountDue =
    form.payOption === "full" ? CONFERENCE.priceUSD : CONFERENCE.depositUSD;

  const selectedTransport = TRANSPORT_OPTIONS.find(
    (t) => t.value === form.transport,
  );

  function validate(s: number): boolean {
    const e: Record<string, string> = {};
    const req = (k: keyof Form, msg: string) => {
      if (!String(form[k]).trim()) e[k] = msg;
    };

    if (s === 0) {
      req("email", "Email is required");
      req("phone", "Phone is required");
      if (form.password.length < 6) e.password = "Use at least 6 characters";
      if (form.registeringFor === "other") {
        req("submitterName", "Your name is required");
        req("submitterPhone", "Your phone number is required");
      }
    }
    if (s === 1) {
      req("s1Name", "Full name is required");
      req("s1Email", "Email is required");
    }
    if (s === 2) {
      req("s2Name", "Full name is required");
    }
    if (s === 3) {
      req("congregation", "Congregation is required");
      req("city", "City is required");
      if (selectedTransport?.detailPrompt && !form.transportDetail.trim()) {
        e.transportDetail = selectedTransport.detailPrompt;
      }
    }
    if (s === 4) {
      req("paymentReference", "Enter the reference shown on your payment");
      if (!form.popFileName) {
        e.popFileName = "Attach your proof of payment to continue";
      }
      if (!form.agree) e.agree = "Please accept the terms to continue";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  /**
   * Sends the registration and its proof of payment to the server.
   *
   * Nothing is shown as successful until the server has committed it — the
   * couple should never see "registered" for a submission that was lost.
   */
  async function submit() {
    if (submitting) return;
    const file = popFileRef.current;
    if (!file) {
      setErrors({ popFileName: "Attach your proof of payment to continue" });
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const body = new FormData();
      const fields: Array<[string, string]> = [
        ["registeringFor", form.registeringFor],
        ["submitterName", form.submitterName],
        ["submitterPhone", form.submitterPhone],
        ["email", form.email],
        ["phone", form.phone],
        ["password", form.password],
        ["s1Name", form.s1Name],
        ["s1Email", form.s1Email],
        ["s1Phone", form.s1Phone],
        ["s1Dietary", form.s1Dietary],
        ["s2Name", form.s2Name],
        ["s2Email", form.s2Email],
        ["s2Phone", form.s2Phone],
        ["s2Dietary", form.s2Dietary],
        ["congregation", form.congregation],
        ["city", form.city],
        ["workshop", form.workshop],
        ["accommodation", form.accommodation],
        ["transport", form.transport],
        ["transportDetail", form.transportDetail],
        ["payOption", form.payOption],
        ["paymentMethod", form.paymentMethod],
        ["paymentReference", form.paymentReference],
        ["agree", String(form.agree)],
      ];
      for (const [k, v] of fields) body.append(k, v ?? "");
      body.append("pop", file, file.name);
      // Credits the couple whose link brought them here.
      if (inviteCodeRef.current) body.append("invite", inviteCodeRef.current);

      const res = await fetch("/api/register", { method: "POST", body });
      const payload = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (payload.fieldErrors) {
          const fe = Object.fromEntries(
            Object.entries(payload.fieldErrors as Record<string, string>)
              .filter(([, v]) => v),
          );
          setErrors(fe);
          // Jump back to the first step that has a problem.
          const stepOf: Record<string, number> = {
            email: 0, phone: 0, password: 0,
            submitterName: 0, submitterPhone: 0,
            s1Name: 1, s1Email: 1,
            s2Name: 2,
            congregation: 3, transportDetail: 3,
            paymentReference: 4, pop: 4, popFileName: 4, agree: 4,
          };
          const first = Math.min(
            ...Object.keys(fe).map((k) => stepOf[k] ?? 4),
          );
          if (Number.isFinite(first)) setStep(first);
        }
        setSubmitError(
          payload.error ?? "We could not complete your registration.",
        );
        return;
      }

      setReference(payload.ref ?? null);
      setDone(true);
    } catch {
      setSubmitError(
        "We could not reach the server. Check your connection and try again — nothing was submitted.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function next() {
    if (!validate(step)) return;
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else void submit();
  }
  function back() {
    setErrors({});
    setSubmitError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  if (done)
    return (
      <SuccessView form={form} amountDue={amountDue} reference={reference} />
    );

  const registeringForOther = form.registeringFor === "other";

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-navy-100 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Seal size={34} />
            <span className="text-sm font-extrabold text-navy-900">
              RCI Couples Conference
            </span>
          </Link>
          <Link
            href="/"
            className="text-sm font-semibold text-navy-500 hover:text-navy-800"
          >
            Save &amp; exit
          </Link>
        </div>
      </header>

      {/* Someone arrived through another couple's link. A greeting, not a
          claim: an invitation reserves nothing and changes no price, so
          this says who asked them and nothing more. */}
      {invitedBy ? (
        <div className="border-b border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10">
          <div className="container-page flex items-center gap-3 py-3">
            <Heart className="size-4 shrink-0 text-brand-600" aria-hidden />
            <p className="text-sm text-navy-700">
              <strong className="text-navy-900">{invitedBy}</strong> invited you
              to join them at the conference.
            </p>
          </div>
        </div>
      ) : null}

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[280px_1fr] lg:py-12">
        {/* Stepper */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <h1 className="text-xl font-extrabold tracking-tight text-navy-900">
            {registeringForOther ? "Register a couple" : "Register your couple"}
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            Five short steps. It takes about 3 minutes.
          </p>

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
                    <span
                      className={cn(
                        "font-semibold",
                        active
                          ? "text-navy-900"
                          : complete
                            ? "text-navy-700"
                            : "text-navy-400",
                      )}
                    >
                      {s.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="mt-6 rounded-2xl border border-navy-100 bg-white p-4 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              Conference
            </p>
            <p className="mt-1 text-sm font-bold text-navy-900">
              {CONFERENCE.dateLabel}
            </p>
            <p className="text-sm text-navy-500">{CONFERENCE.venue}</p>
            <div className="mt-3 flex items-center justify-between border-t border-navy-100 pt-3">
              <span className="text-sm font-semibold text-navy-600">
                Camping fee
              </span>
              <span className="font-extrabold text-navy-900">
                {CONFERENCE.priceLabel}
              </span>
            </div>
            <p className="mt-1 text-xs text-navy-400">
              Per couple, excluding accommodation
            </p>
          </div>

          <div className="mt-4 rounded-2xl border border-navy-100 bg-navy-50/50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              Payment verification
            </p>
            <p className="mt-1 text-sm text-navy-500">
              Your proof of payment is checked by the Treasurer Couple.
            </p>
            <ContactLinks
              contacts={TREASURER_COUPLE}
              className="mt-3"
            />

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-navy-400">
              Secretary couple
            </p>
            <ContactLinks contacts={SECRETARY_COUPLE} className="mt-3" />
          </div>
        </aside>

        {/* Form panel */}
        <div className="rounded-3xl border border-navy-100 bg-white p-6 shadow-soft sm:p-8">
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
              {/* ---------------- Step 0 — account ---------------- */}
              {step === 0 && (
                <StepShell
                  title="Create the couple account"
                  desc="One account per couple. Both spouses get their own profile inside it."
                >
                  <div>
                    <Label>Who are you registering?</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <ChoiceCard
                        active={form.registeringFor === "self"}
                        onClick={() => set("registeringFor", "self")}
                        title="Ourselves"
                        note="I am one of the spouses attending"
                      />
                      <ChoiceCard
                        active={registeringForOther}
                        onClick={() => set("registeringFor", "other")}
                        title="Another couple"
                        note="I am registering on someone else's behalf"
                      />
                    </div>
                  </div>

                  {registeringForOther && (
                    <div className="rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                      <p className="flex items-start gap-2 text-sm text-navy-700">
                        <Info className="mt-0.5 size-4 shrink-0 text-brand-600" />
                        <span>
                          Enter the attending couple&apos;s details below. They
                          will be onboarded under their own registration record
                          and can claim the account with the email you provide.
                        </span>
                      </p>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <Field
                          label="Your name"
                          htmlFor="submitterName"
                          error={errors.submitterName}
                        >
                          <Input
                            id="submitterName"
                            value={form.submitterName}
                            onChange={(e) => set("submitterName", e.target.value)}
                            placeholder="Who is submitting this?"
                            aria-invalid={!!errors.submitterName}
                          />
                        </Field>
                        <Field
                          label="Your phone number"
                          htmlFor="submitterPhone"
                          error={errors.submitterPhone}
                        >
                          <Input
                            id="submitterPhone"
                            value={form.submitterPhone}
                            onChange={(e) =>
                              set("submitterPhone", e.target.value)
                            }
                            placeholder="+263 77 000 0000"
                            aria-invalid={!!errors.submitterPhone}
                          />
                        </Field>
                      </div>
                    </div>
                  )}

                  <Field
                    label={
                      registeringForOther
                        ? "The couple's email address"
                        : "Couple email address"
                    }
                    htmlFor="email"
                    error={errors.email}
                    hint="Confirmation, ticket and updates are sent here."
                  >
                    <Input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                      placeholder="you@email.com"
                      aria-invalid={!!errors.email}
                    />
                  </Field>
                  <Field
                    label={
                      registeringForOther
                        ? "The couple's phone number"
                        : "Phone number"
                    }
                    htmlFor="phone"
                    error={errors.phone}
                  >
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      placeholder="+263 77 000 0000"
                      aria-invalid={!!errors.phone}
                    />
                  </Field>
                  <Field
                    label="Create a password"
                    htmlFor="password"
                    error={errors.password}
                    hint="At least 6 characters."
                  >
                    <Input
                      id="password"
                      type="password"
                      value={form.password}
                      onChange={(e) => set("password", e.target.value)}
                      placeholder="••••••••"
                      aria-invalid={!!errors.password}
                    />
                  </Field>
                </StepShell>
              )}

              {/* ---------------- Step 1 — first spouse ---------------- */}
              {step === 1 && (
                <StepShell
                  title="First spouse"
                  desc="Details for the first spouse attending."
                >
                  <Field
                    label="Full name"
                    htmlFor="s1Name"
                    error={errors.s1Name}
                  >
                    <Input
                      id="s1Name"
                      value={form.s1Name}
                      onChange={(e) => set("s1Name", e.target.value)}
                      placeholder="e.g. Farai Mutasa"
                      aria-invalid={!!errors.s1Name}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Email"
                      htmlFor="s1Email"
                      error={errors.s1Email}
                    >
                      <Input
                        id="s1Email"
                        type="email"
                        value={form.s1Email}
                        onChange={(e) => set("s1Email", e.target.value)}
                        placeholder="firstspouse@email.com"
                        aria-invalid={!!errors.s1Email}
                      />
                    </Field>
                    <Field label="Phone (optional)" htmlFor="s1Phone">
                      <Input
                        id="s1Phone"
                        value={form.s1Phone}
                        onChange={(e) => set("s1Phone", e.target.value)}
                        placeholder="+263 …"
                      />
                    </Field>
                  </div>
                  <Field label="Dietary preference" htmlFor="s1Dietary">
                    <Select
                      id="s1Dietary"
                      value={form.s1Dietary}
                      onChange={(e) => set("s1Dietary", e.target.value)}
                    >
                      {DIETARY.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </Select>
                  </Field>
                </StepShell>
              )}

              {/* ---------------- Step 2 — second spouse ---------------- */}
              {step === 2 && (
                <StepShell
                  title="Second spouse"
                  desc="Details for the second spouse attending."
                >
                  <Field
                    label="Full name"
                    htmlFor="s2Name"
                    error={errors.s2Name}
                  >
                    <Input
                      id="s2Name"
                      value={form.s2Name}
                      onChange={(e) => set("s2Name", e.target.value)}
                      placeholder="e.g. Nyasha Mutasa"
                      aria-invalid={!!errors.s2Name}
                    />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Email (optional)" htmlFor="s2Email">
                      <Input
                        id="s2Email"
                        type="email"
                        value={form.s2Email}
                        onChange={(e) => set("s2Email", e.target.value)}
                        placeholder="secondspouse@email.com"
                      />
                    </Field>
                    <Field label="Phone (optional)" htmlFor="s2Phone">
                      <Input
                        id="s2Phone"
                        value={form.s2Phone}
                        onChange={(e) => set("s2Phone", e.target.value)}
                        placeholder="+263 …"
                      />
                    </Field>
                  </div>
                  <Field label="Dietary preference" htmlFor="s2Dietary">
                    <Select
                      id="s2Dietary"
                      value={form.s2Dietary}
                      onChange={(e) => set("s2Dietary", e.target.value)}
                    >
                      {DIETARY.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </Select>
                  </Field>
                </StepShell>
              )}

              {/* ---------------- Step 3 — preferences ---------------- */}
              {step === 3 && (
                <StepShell
                  title="Preferences"
                  desc="Help us plan your accommodation, travel and sessions."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Congregation"
                      htmlFor="congregation"
                      error={errors.congregation}
                    >
                      <Input
                        id="congregation"
                        value={form.congregation}
                        onChange={(e) => set("congregation", e.target.value)}
                        placeholder="e.g. RCZ Avondale"
                        aria-invalid={!!errors.congregation}
                      />
                    </Field>
                    <Field label="City" htmlFor="city" error={errors.city}>
                      <Input
                        id="city"
                        value={form.city}
                        onChange={(e) => set("city", e.target.value)}
                        placeholder="e.g. Harare"
                        aria-invalid={!!errors.city}
                      />
                    </Field>
                  </div>

                  <Field
                    label="Accommodation"
                    htmlFor="accommodation"
                    hint="Booked separately from the camping fee — you settle lodging directly with the provider."
                  >
                    <Select
                      id="accommodation"
                      value={form.accommodation}
                      onChange={(e) => set("accommodation", e.target.value)}
                    >
                      {ACCOMMODATION_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                          {o.rateLabel ? ` — ${o.rateLabel}` : o.note ? ` — ${o.note}` : ""}
                        </option>
                      ))}
                    </Select>

                    {/* The quoted rate, spelled out under the field. A price
                        inside an <option> is easy to miss and cannot be
                        styled, and this is money the couple pays on top of
                        the conference fee. */}
                    {(() => {
                      const chosen = ACCOMMODATION_OPTIONS.find(
                        (o) => o.value === form.accommodation,
                      );
                      if (!chosen?.rateLabel) return null;
                      return (
                        <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-sm">
                          <span className="font-bold text-navy-900">
                            {chosen.rateLabel}
                          </span>
                          {chosen.rateIncludes ? (
                            <span className="text-navy-500">
                              {chosen.rateIncludes}
                            </span>
                          ) : null}
                          <span className="w-full text-xs text-navy-400">
                            Paid directly to the venue, separately from the
                            conference fee.
                          </span>
                        </p>
                      );
                    })()}
                  </Field>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Transport" htmlFor="transport">
                      <Select
                        id="transport"
                        value={form.transport}
                        onChange={(e) => {
                          set("transport", e.target.value);
                          set("transportDetail", "");
                        }}
                      >
                        {TRANSPORT_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Workshop track" htmlFor="workshop">
                      <Select
                        id="workshop"
                        value={form.workshop}
                        onChange={(e) => set("workshop", e.target.value)}
                      >
                        <option>Ministry Couples</option>
                        <option>Newlyweds</option>
                        <option>Parenting &amp; Family</option>
                        <option>Blended Families</option>
                      </Select>
                    </Field>
                  </div>

                  {selectedTransport?.detailPrompt && (
                    <Field
                      label={selectedTransport.detailPrompt}
                      htmlFor="transportDetail"
                      error={errors.transportDetail}
                    >
                      <Input
                        id="transportDetail"
                        value={form.transportDetail}
                        onChange={(e) =>
                          set("transportDetail", e.target.value)
                        }
                        placeholder="Tell us the detail so we can plan the route"
                        aria-invalid={!!errors.transportDetail}
                      />
                    </Field>
                  )}
                </StepShell>
              )}

              {/* ---------------- Step 4 — payment + POP ---------------- */}
              {step === 4 && (
                <StepShell
                  title="Payment & proof of payment"
                  desc="Pay by bank transfer or EcoCash, then attach your proof of payment."
                >
                  <div className="rounded-2xl border border-navy-100 bg-navy-50/50 p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          Camping fee
                        </p>
                        <p className="text-sm text-navy-500">
                          {form.s1Name || "First spouse"} &amp;{" "}
                          {form.s2Name || "Second spouse"}
                        </p>
                      </div>
                      <span className="font-extrabold text-navy-900">
                        {CONFERENCE.priceLabel}
                      </span>
                    </div>
                    <div className="mt-4 space-y-1.5 border-t border-navy-100 pt-4 text-sm text-navy-600">
                      <SummaryRow
                        label="Congregation"
                        value={form.congregation || "—"}
                      />
                      <SummaryRow
                        label="Accommodation"
                        value={labelFor(ACCOMMODATION_OPTIONS, form.accommodation)}
                      />
                      <SummaryRow
                        label="Transport"
                        value={labelFor(TRANSPORT_OPTIONS, form.transport)}
                      />
                      <SummaryRow label="Workshop" value={form.workshop} />
                    </div>
                  </div>

                  <div className="mt-5">
                    <Label>How much are you paying now?</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <PayOption
                        active={form.payOption === "deposit"}
                        onClick={() => set("payOption", "deposit")}
                        title={`Pay ${CONFERENCE.depositPercent}% deposit`}
                        amount={usd(CONFERENCE.depositUSD)}
                        note="Balance due before 15 June 2027"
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

                  <div className="mt-5">
                    <Label>Payment method</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {PAYMENT_METHODS.map((m) => (
                        <ChoiceCard
                          key={m.value}
                          active={form.paymentMethod === m.value}
                          onClick={() => set("paymentMethod", m.value)}
                          title={m.label}
                          note={m.description}
                        />
                      ))}
                    </div>
                  </div>

                  <PaymentDestination method={form.paymentMethod} />

                  <Field
                    label="Payment reference"
                    htmlFor="paymentReference"
                    error={errors.paymentReference}
                    hint="The reference number on your bank confirmation or EcoCash SMS."
                  >
                    <Input
                      id="paymentReference"
                      value={form.paymentReference}
                      onChange={(e) => set("paymentReference", e.target.value)}
                      placeholder="e.g. MP260712.1430.A12345"
                      aria-invalid={!!errors.paymentReference}
                    />
                  </Field>

                  <PopUpload
                    fileName={form.popFileName}
                    error={errors.popFileName}
                    onPick={(file) => {
                      popFileRef.current = file;
                      set("popFileName", file.name);
                    }}
                    onClear={() => {
                      popFileRef.current = null;
                      set("popFileName", "");
                    }}
                    onError={(msg) =>
                      setErrors((prev) => ({ ...prev, popFileName: msg }))
                    }
                  />

                  <label className="mt-5 flex items-start gap-2.5 text-sm text-navy-600">
                    <input
                      type="checkbox"
                      checked={form.agree}
                      onChange={(e) => set("agree", e.target.checked)}
                      className="mt-0.5 size-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500"
                    />
                    <span>
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="font-semibold text-brand-600 hover:underline"
                      >
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-semibold text-brand-600 hover:underline"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.agree && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.agree}
                    </p>
                  )}

                  <p className="mt-4 flex items-start gap-2 text-xs text-navy-500">
                    <ShieldCheck className="mt-0.5 size-4 shrink-0 text-green-600" />
                    No card details are collected on this site. Your
                    registration stays <strong>Pending Verification</strong>{" "}
                    until the Treasurer Couple ({TREASURER_COUPLE_LABEL}) has checked
                    your proof of payment.
                  </p>
                </StepShell>
              )}
            </motion.div>
          </AnimatePresence>

          {registrationOpen === false && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4"
            >
              <Clock3 className="mt-0.5 size-5 shrink-0 text-orange-500" />
              <div>
                <p className="text-sm font-semibold text-orange-900">
                  Online registration opens shortly
                </p>
                <p className="mt-1 text-xs text-orange-800">
                  We are putting the final pieces in place. Please check back
                  soon — or contact {TREASURER_COUPLE_LABEL} to reserve your
                  place in the meantime.
                </p>
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4"
            >
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-semibold text-red-800">
                  {submitError}
                </p>
                <p className="mt-1 text-xs text-red-700">
                  Nothing has been submitted yet — your details are still here.
                </p>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-navy-100 pt-6">
            <Button
              variant="ghost"
              onClick={back}
              disabled={step === 0 || submitting}
              className={step === 0 ? "invisible" : ""}
            >
              <ArrowLeft className="size-4" /> Back
            </Button>
            <Button
              variant="brand"
              size="lg"
              onClick={next}
              disabled={
                submitting ||
                (step === STEPS.length - 1 && registrationOpen === false)
              }
            >
              {submitting ? (
                <>Submitting…</>
              ) : step === STEPS.length - 1 ? (
                <>Submit registration</>
              ) : (
                <>
                  Continue <ArrowRight className="size-4.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function labelFor(
  options: readonly { value: string; label: string }[],
  value: string,
) {
  return options.find((o) => o.value === value)?.label ?? value;
}

function StepShell({
  title,
  desc,
  children,
}: {
  title: string;
  desc: string;
  children: React.ReactNode;
}) {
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
    <div className="flex items-center justify-between gap-4">
      <span className="shrink-0 text-navy-400">{label}</span>
      <span className="text-right font-semibold text-navy-700">{value}</span>
    </div>
  );
}

function ChoiceCard({
  active,
  onClick,
  title,
  note,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  note: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-2xl border p-4 text-left transition-all",
        active
          ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
          : "border-navy-200 bg-white hover:border-navy-300",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-bold text-navy-900">{title}</span>
        <span
          className={cn(
            "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full",
            active ? "bg-brand-500 text-white" : "ring-1 ring-navy-300",
          )}
        >
          {active && <Check className="size-3.5" />}
        </span>
      </div>
      <p className="mt-1.5 text-xs text-navy-500">{note}</p>
    </button>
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
      aria-pressed={active}
      className={cn(
        "rounded-2xl border p-4 text-left transition-all",
        active
          ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20"
          : "border-navy-200 bg-white hover:border-navy-300",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-navy-900">{title}</span>
        <span
          className={cn(
            "inline-flex size-5 items-center justify-center rounded-full",
            active ? "bg-brand-500 text-white" : "ring-1 ring-navy-300",
          )}
        >
          {active && <Check className="size-3.5" />}
        </span>
      </div>
      <p className="mt-2 text-2xl font-extrabold text-navy-900">{amount}</p>
      <p className="text-xs text-navy-500">{note}</p>
    </button>
  );
}

/**
 * Shows where to send the money. Until the official bank account and
 * treasurer EcoCash number are configured in `lib/conference.ts`, this
 * deliberately shows a "details to follow" notice rather than any
 * placeholder a couple might try to pay into.
 */
function PaymentDestination({ method }: { method: string }) {
  const m = PAYMENT_METHODS.find((p) => p.value === method);
  if (!m) return null;

  if (!PAYMENT_DETAILS_CONFIRMED || m.details.length === 0) {
    return (
      <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
        <p className="flex items-start gap-2 text-sm text-navy-700">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-orange-600" />
          <span>
            <strong>{m.label} details are being confirmed.</strong> Please
            contact the conference team using the numbers in the sidebar to get
            the current {m.label.toLowerCase()} details before paying. You can
            still complete this form and attach your proof of payment
            afterwards.
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
        Pay to
      </p>
      <dl className="mt-2 space-y-1.5 text-sm">
        {m.details.map((d) => (
          <div key={d.label} className="flex items-center justify-between gap-4">
            <dt className="text-navy-500">{d.label}</dt>
            <dd className="font-bold text-navy-900">{d.value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-3 border-t border-navy-100 pt-3 text-xs font-semibold text-navy-500">
        {PAYMENT_NOTE}
      </p>
    </div>
  );
}

function PopUpload({
  fileName,
  error,
  onPick,
  onClear,
  onError,
}: {
  fileName: string;
  error?: string;
  onPick: (file: File) => void;
  onClear: () => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div>
      <Label>Proof of payment</Label>
      <input
        ref={inputRef}
        type="file"
        accept={POP_ACCEPT}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > POP_MAX_BYTES) {
            onError("That file is larger than 5 MB — please attach a smaller one");
            e.target.value = "";
            return;
          }
          onPick(file);
        }}
      />

      {fileName ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-green-200 bg-green-50/70 p-4">
          <span className="flex min-w-0 items-center gap-2.5">
            <FileCheck2 className="size-5 shrink-0 text-green-600" />
            <span className="truncate text-sm font-semibold text-navy-800">
              {fileName}
            </span>
          </span>
          <button
            type="button"
            onClick={() => {
              onClear();
              if (inputRef.current) inputRef.current.value = "";
            }}
            aria-label="Remove attached proof of payment"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-navy-500 hover:bg-white hover:text-navy-800"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed p-6 text-center transition-colors",
            error
              ? "border-red-300 bg-red-50/50 hover:bg-red-50"
              : "border-navy-200 bg-navy-50/40 hover:border-brand-400 hover:bg-brand-50/50",
          )}
        >
          <Upload className="size-6 text-brand-600" />
          <span className="text-sm font-bold text-navy-800">
            Attach your proof of payment
          </span>
          <span className="text-xs text-navy-500">
            Screenshot, photo or PDF &middot; PNG, JPG, WEBP or PDF &middot; up
            to 5&nbsp;MB
          </span>
        </button>
      )}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

function SuccessView({
  form,
  amountDue,
  reference,
}: {
  form: Form;
  amountDue: number;
  reference: string | null;
}) {
  const balance = CONFERENCE.priceUSD - amountDue;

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
          className="mx-auto flex size-20 items-center justify-center rounded-full bg-orange-50 text-orange-600"
        >
          <Clock3 className="size-11" strokeWidth={2.2} />
        </motion.div>

        <Badge tone="orange" className="mt-6">
          Pending verification
        </Badge>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          Registration received
          {form.s1Name ? `, ${form.s1Name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-3 text-navy-500">
          {form.registeringFor === "other"
            ? "The couple has been submitted for the "
            : "Your couple has been submitted for the "}
          Reformed Church International Couples Conference {CONFERENCE.year}.
          Your place is held while {TREASURER_COUPLE_LABEL} verifies the proof of
          payment. You will be notified at {form.email || "your email"} as soon
          as it is confirmed, and your ticket is issued then.
        </p>

        {reference && (
          <div className="mt-6 rounded-2xl border border-brand-200 bg-brand-50/60 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-500">
              Your reference
            </div>
            <div className="mt-1 text-2xl font-extrabold tracking-wider text-navy-900">
              {reference}
            </div>
            <p className="mt-1.5 text-xs text-navy-500">
              Quote this in any message to the Treasurer Couple.
            </p>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-navy-100 bg-navy-50/50 p-4 text-left">
          <div className="flex items-center justify-between text-sm">
            <span className="text-navy-500">Status</span>
            <span className="font-bold text-orange-600">
              Pending verification
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-navy-500">Dates</span>
            <span className="font-bold text-navy-900">
              {CONFERENCE.dateLabel}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-navy-500">Amount submitted</span>
            <span className="font-bold text-navy-900">{usd(amountDue)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-navy-500">Balance due</span>
            <span className="font-bold text-navy-900">
              {balance > 0 ? usd(balance) : "—"}
            </span>
          </div>
          {form.popFileName && (
            <div className="mt-2 flex items-center justify-between gap-4 text-sm">
              <span className="shrink-0 text-navy-500">Proof attached</span>
              <span className="truncate font-bold text-navy-900">
                {form.popFileName}
              </span>
            </div>
          )}
        </div>

        {/* Offered here because this is the one moment we know the couple
            is holding the phone they will bring to Masvingo, and their
            ticket is the thing they will want on it. */}
        <InstallApp
          className="mt-6"
          headline="Put your ticket on your home screen"
          blurb="Install the conference app and your ticket, programme and notices open in one tap — no browser, no searching for the link."
        />

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className={buttonVariants({
              variant: "brand",
              size: "lg",
              className: "flex-1",
            })}
          >
            Go to dashboard
          </Link>
          <Link
            href="/"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className: "flex-1",
            })}
          >
            Back to home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
