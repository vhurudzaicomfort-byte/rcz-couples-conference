"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  Ticket,
  ArrowRight,
  Check,
  Phone,
} from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { CONFERENCE, CONTACTS } from "@/lib/conference";

const facts = [
  {
    icon: CalendarDays,
    label: CONFERENCE.dateLabel,
    hint: `${CONFERENCE.dayCount} days`,
  },
  {
    icon: MapPin,
    label: CONFERENCE.venue,
    hint: CONFERENCE.venueRegion,
  },
  {
    icon: Ticket,
    label: `${CONFERENCE.priceLabel} ${CONFERENCE.priceUnit}`,
    hint: `${CONFERENCE.depositLabel} deposit secures your place`,
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * The landing experience: one viewport, no scrolling. Everything a
 * visitor needs at first glance — what it is, when, where, what it
 * costs, and how to register — with the deeper story living on the
 * topic pages reachable from the navigation bar.
 */
export function Hero() {
  const reduce = useReducedMotion();

  /** Staggered entrance; collapses to a plain fade when motion is reduced. */
  const rise = (delay: number) =>
    reduce
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, ease, delay },
        };

  return (
    <section className="theme-fixed relative isolate flex h-[100dvh] flex-col overflow-hidden bg-navy-950 text-white">
      {/* Backdrop photograph */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <Image
          src="/images/hero-couple.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_28%] lg:object-[75%_25%]"
        />
        {/* Legibility scrims — bottom-up on narrow screens, left-to-right on wide */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/90 to-navy-950/60 lg:bg-gradient-to-r lg:from-navy-950 lg:via-navy-950/88 lg:to-navy-950/25" />
        <div className="absolute inset-0 bg-navy-950/25 lg:bg-transparent" />
        <div className="absolute -left-32 top-1/3 size-[36rem] rounded-full bg-brand-500/20 blur-[120px]" />
      </div>

      <Navbar tone="dark" sticky={false} />

      <div className="relative flex min-h-0 flex-1 items-center">
        <div className="container-page grid w-full items-center gap-8 py-4 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 short:gap-5 short:py-2">
          {/* ---------------------------------------------------------- */}
          {/* Headline column                                            */}
          {/* ---------------------------------------------------------- */}
          <div className="max-w-2xl">
            <motion.p
              {...rise(0)}
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-orange-200 sm:text-xs shorter:hidden"
            >
              <span className="size-1.5 rounded-sm bg-orange-300" />
              {CONFERENCE.theme}
            </motion.p>

            <motion.h1
              {...rise(0.06)}
              className="mt-4 text-balance font-extrabold tracking-tight short:mt-3"
            >
              <span className="block text-xs font-bold uppercase tracking-[0.24em] text-brand-300 sm:text-sm">
                {CONFERENCE.host}
              </span>

              <span className="mt-1.5 block text-[0.65rem] font-bold uppercase tracking-[0.42em] text-white/70 sm:text-xs shortest:hidden">
                Annual
              </span>

              {/*
                The brand lockup, set as live text rather than an image: COUPLES
                in the display serif with the script riding across its lower
                half, exactly as the logo does.

                The script is absolutely positioned so it can overlap the serif
                without the two fighting for the same line box. It is marked
                aria-hidden and the accessible name is supplied once on the
                wrapper — otherwise a screen reader announces
                "COUPLES Conference Conference 2027".
              */}
              {/*
                inline-block so the wrapper hugs the width of COUPLES — that
                is what lets the script centre on the word rather than on the
                column, exactly as the logo sets it.
              */}
              <span
                className="relative mt-1 inline-block"
                aria-label="Annual Couples Conference 2027"
              >
                <span
                  aria-hidden
                  className="block font-[family-name:var(--font-display)] text-[clamp(2.9rem,9vw,6rem)] font-bold uppercase leading-[0.95] tracking-[0.02em] text-white short:text-[clamp(2.4rem,7vw,4.4rem)] shortest:text-[clamp(2rem,6vw,3.2rem)]"
                >
                  Couples
                </span>

                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[58%] w-max -translate-x-1/2 -rotate-[5deg] font-[family-name:var(--font-script)] text-[clamp(1.6rem,4.95vw,3.3rem)] leading-none text-[#c58cc5] [text-shadow:0_2px_12px_rgba(10,20,40,0.65)] short:text-[clamp(1.35rem,3.9vw,2.45rem)] shortest:text-[clamp(1.1rem,3.2vw,1.8rem)]"
                >
                  Conference
                </span>
              </span>

              <span
                aria-hidden
                className="mt-[0.45em] block font-[family-name:var(--font-display)] text-[clamp(1.6rem,4.4vw,2.9rem)] font-bold leading-none tracking-[0.08em] text-brand-300 short:text-[clamp(1.4rem,3.6vw,2.2rem)]"
              >
                {CONFERENCE.edition}
              </span>
            </motion.h1>

            <motion.p
              {...rise(0.12)}
              className="mt-4 max-w-lg text-pretty text-base leading-relaxed text-navy-200 sm:text-lg short:mt-3 short:text-sm shorter:hidden"
            >
              {CONFERENCE.tagline}
            </motion.p>

            {/* Key facts */}
            <motion.ul
              {...rise(0.18)}
              className="mt-6 flex flex-wrap gap-2 short:mt-4 shortest:mt-3 shortest:gap-1.5"
            >
              {facts.map((f) => (
                <li
                  key={f.label}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md shortest:gap-2 shortest:rounded-lg shortest:px-2.5 shortest:py-1.5"
                >
                  <f.icon className="size-4 shrink-0 text-brand-300" />
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-white shortest:text-xs">
                      {f.label}
                    </span>
                    <span className="block text-[11px] font-medium text-navy-300 shorter:hidden">
                      {f.hint}
                    </span>
                  </span>
                </li>
              ))}
            </motion.ul>

            {/* Actions */}
            <motion.div
              {...rise(0.24)}
              className="mt-7 flex flex-wrap items-center gap-3 short:mt-5 shortest:mt-3.5 shortest:gap-2"
            >
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "brand",
                  size: "lg",
                  className: "short:h-11 short:px-6 shortest:h-10 shortest:px-5 shortest:text-sm",
                })}
              >
                Register Now
                <ArrowRight className="size-4.5" />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className:
                    "border-white/30 bg-white/5 text-white backdrop-blur-md hover:border-white/50 hover:bg-white/15 short:h-11 short:px-6 shortest:h-10 shortest:px-5 shortest:text-sm",
                })}
              >
                Explore the conference
              </Link>
            </motion.div>

            {/* Compact status strip — the desktop card's essentials, inline */}
            <motion.div
              {...rise(0.3)}
              className="mt-7 max-w-md lg:hidden short:mt-5 shortest:mt-3.5"
            >
              <p className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em] text-navy-300 shortest:mb-1.5 shortest:text-[10px]">
                <span className="tiny:hidden">Conference begins in</span>
                <span className="text-brand-300">
                  {CONFERENCE.depositLabel} deposit
                </span>
              </p>
              <Countdown
                target={CONFERENCE.startDate}
                tone="dark"
                className="tiny:hidden"
              />
            </motion.div>
          </div>

          {/* ---------------------------------------------------------- */}
          {/* Registration card (wide screens)                           */}
          {/* ---------------------------------------------------------- */}
          <motion.aside
            {...rise(0.2)}
            className="hidden rounded-3xl border border-white/15 bg-white/10 p-6 shadow-lift backdrop-blur-xl lg:block xl:p-7"
            aria-label="Registration summary"
          >
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-green-200">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-300 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-green-300" />
              </span>
              Registration open
            </p>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-5xl font-extrabold leading-none tracking-tight">
                {CONFERENCE.priceLabel}
              </span>
              <span className="pb-1 text-sm font-semibold text-navy-300">
                {CONFERENCE.priceUnit}
              </span>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-navy-200">
              <Check className="size-4 text-green-300" />
              Every session, workshop &amp; conference meal
            </p>

            {/* What the fee does and does not include */}
            <div className="mt-6 space-y-2 text-sm">
              <p className="flex items-center justify-between">
                <span className="font-bold text-white">
                  {CONFERENCE.depositPercent}% deposit
                </span>
                <span className="text-xs font-medium text-navy-300">
                  {CONFERENCE.depositLabel} secures your place
                </span>
              </p>
              <p className="text-xs font-medium text-navy-300">
                Accommodation is booked separately — choose your lodging
                during registration.
              </p>
            </div>

            {/* Countdown */}
            <div className="mt-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-navy-300">
                Conference begins in
              </p>
              <Countdown target={CONFERENCE.startDate} tone="dark" />
            </div>

            <Link
              href="/register"
              className={buttonVariants({
                variant: "brand",
                size: "lg",
                className: "mt-6 w-full",
              })}
            >
              Secure your place
              <ArrowRight className="size-4.5" />
            </Link>
            <p className="mt-3 text-center text-xs text-navy-300">
              A {CONFERENCE.depositPercent}% deposit ({CONFERENCE.depositLabel})
              secures your place
            </p>
          </motion.aside>
        </div>
      </div>

      {/* -------------------------------------------------------------- */}
      {/* Foot rail                                                       */}
      {/* -------------------------------------------------------------- */}
      <motion.div
        {...rise(0.36)}
        className="relative border-t border-white/10 bg-navy-950/40 backdrop-blur-md short:hidden"
      >
        <div className="container-page flex h-14 items-center justify-between gap-6 text-xs">
          {/* Hidden entirely when no enquiry number is published — a bare
              "Enquiries" label with nothing after it reads as broken. */}
          {CONTACTS.length > 0 && (
            <p className="hidden items-center gap-2 font-medium text-navy-300 sm:flex">
              <Phone className="size-3.5 text-brand-300" />
              Enquiries
              {CONTACTS.map((c) => (
                <a
                  key={c.tel}
                  href={`tel:${c.tel}`}
                  className="font-semibold text-white transition-colors hover:text-brand-300"
                >
                  {c.display}
                </a>
              ))}
            </p>
          )}
          <nav
            aria-label="Secondary"
            className="flex items-center gap-5 font-medium text-navy-300"
          >
            <Link href="/help" className="transition-colors hover:text-white">
              Help Centre
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
          </nav>
        </div>
      </motion.div>
    </section>
  );
}
