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
              /* The theme is the conference's own line of scripture and the
                 thing it is named for. It used to hide below a 700px-tall
                 window to help the one-viewport layout fit; the headline and
                 pills already scale, so this stays. */
              className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-orange-200 sm:text-xs"
            >
              <motion.span
                className="size-1.5 rounded-sm bg-orange-300"
                animate={
                  reduce ? undefined : { opacity: [1, 0.35, 1], scale: [1, 0.82, 1] }
                }
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              />
              {CONFERENCE.theme}
            </motion.p>

            <motion.h1
              {...rise(0.06)}
              className="mt-4 text-balance font-extrabold tracking-tight short:mt-3"
            >
              <span className="block text-xs font-bold uppercase tracking-[0.24em] text-brand-300 sm:text-sm">
                {CONFERENCE.host}
              </span>
              {/*
                The headline arrives a word at a time. Each word is its own
                inline-block so the transform does not disturb the line box,
                and the whole thing collapses to a single fade when the
                visitor has asked for reduced motion.
              */}
              <span className="mt-2 block text-[clamp(2.1rem,6.2vw,4.15rem)] leading-[1.02] short:text-[clamp(1.9rem,5vw,3.2rem)] shortest:mt-1 shortest:text-[clamp(1.6rem,4.2vw,2.4rem)]">
                {["Annual", "Couples"].map((word, i) => (
                  <motion.span
                    key={word}
                    className="mr-[0.25em] inline-block"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: "0.4em" }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease, delay: 0.1 + i * 0.09 }}
                  >
                    {word}
                  </motion.span>
                ))}
                <br />
                <motion.span
                  className="mr-[0.25em] inline-block"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: "0.4em" }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease, delay: 0.28 }}
                >
                  Conference
                </motion.span>
                <motion.span
                  className="relative inline-block"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: "0.4em" }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease, delay: 0.37 }}
                >
                  <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">
                    {CONFERENCE.edition}
                  </span>
                  {/*
                    A light sweeps across the year every few seconds. It is
                    masked to the text so it reads as the numerals catching
                    the light rather than a bar moving over them.
                  */}
                  {!reduce && (
                    <motion.span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent bg-clip-text text-transparent"
                      style={{ backgroundSize: "220% 100%" }}
                      initial={{ backgroundPosition: "180% 0" }}
                      animate={{ backgroundPosition: ["180% 0", "-80% 0"] }}
                      transition={{
                        duration: 1.6,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 4.5,
                        delay: 1.4,
                      }}
                    >
                      {CONFERENCE.edition}
                    </motion.span>
                  )}
                </motion.span>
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
              {facts.map((f, i) => (
                <motion.li
                  key={f.label}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease, delay: 0.52 + i * 0.07 }}
                  /* A small lift on hover, and the glass brightens. Kept
                     behind motion-safe so it is a colour change only for
                     anyone who has asked for less movement. */
                  whileHover={reduce ? undefined : { y: -3 }}
                  className="group/fact inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 backdrop-blur-md transition-colors duration-300 hover:border-brand-300/60 hover:bg-white/20 shortest:gap-2 shortest:rounded-lg shortest:px-2.5 shortest:py-1.5"
                >
                  <f.icon className="size-4 shrink-0 text-brand-300 transition-transform duration-300 group-hover/fact:scale-110" />
                  <span className="leading-tight">
                    <span className="block text-sm font-bold text-white shortest:text-xs">
                      {f.label}
                    </span>
                    <span className="block text-[11px] font-medium text-navy-300 transition-colors duration-300 group-hover/fact:text-brand-200 shorter:hidden">
                      {f.hint}
                    </span>
                  </span>
                </motion.li>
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
