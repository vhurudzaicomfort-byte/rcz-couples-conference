"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Ticket, ArrowRight, Sparkles, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Countdown } from "@/components/site/countdown";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

const facts = [
  { icon: CalendarDays, label: CONFERENCE.dateLabel },
  { icon: MapPin, label: `${CONFERENCE.venue}, Zimbabwe` },
  { icon: Ticket, label: `${CONFERENCE.priceLabel} ${CONFERENCE.priceUnit}` },
];

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 lg:pb-24">
      {/* backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-canvas" />
        <div className="absolute inset-x-0 top-0 h-[560px] bg-radial-glow" />
        <div className="absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(70%_50%_at_50%_0%,black,transparent)]" />
      </div>

      <div className="container-page grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-orange-700">
              <Sparkles className="size-3.5" />
              {CONFERENCE.theme}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.05 }}
            className="mt-5 text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-navy-900 sm:text-5xl lg:text-[3.4rem]"
          >
            RCZ International Annual{" "}
            <span className="text-gradient">Couples Conference</span> 2027
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.12 }}
            className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-navy-500"
          >
            {CONFERENCE.tagline} Join hundreds of couples for five days of renewal,
            teaching, and celebration.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.18 }}
            className="mt-7 flex flex-wrap gap-2.5"
          >
            {facts.map((f) => (
              <span
                key={f.label}
                className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white px-3.5 py-2 text-sm font-semibold text-navy-700 shadow-soft"
              >
                <f.icon className="size-4 text-brand-600" />
                {f.label}
              </span>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.24 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link href="/register" className={buttonVariants({ variant: "brand", size: "lg" })}>
              Register Now
              <ArrowRight className="size-4.5" />
            </Link>
            <Link href="/#about" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Learn More
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.3 }}
            className="mt-9"
          >
            <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-navy-400">
              Conference begins in
            </p>
            <Countdown target={CONFERENCE.startDate} className="max-w-md" />
          </motion.div>
        </div>

        {/* Right — image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.15 }}
          className="relative"
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-white/60 shadow-lift sm:aspect-[5/5] lg:aspect-[4/5]">
            <Image
              src="/images/hero-couple.webp"
              alt="A couple sharing a joyful moment together"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 46vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />
          </div>

          {/* floating price card */}
          <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-navy-100 bg-white/90 p-4 shadow-lift backdrop-blur-md sm:block">
            <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
              All-inclusive
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-navy-900">
              {CONFERENCE.priceLabel}
            </p>
            <p className="text-xs font-medium text-navy-500">{CONFERENCE.priceUnit}</p>
          </div>

          {/* floating seats card */}
          <div className="absolute -top-4 -right-3 hidden items-center gap-2.5 rounded-2xl border border-navy-100 bg-white/90 px-4 py-3 shadow-lift backdrop-blur-md md:flex">
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <Users className="size-4.5" />
            </span>
            <div>
              <p className="text-sm font-extrabold leading-none text-navy-900">
                {CONFERENCE.seatsRemaining} seats left
              </p>
              <p className="mt-1 text-xs text-navy-500">of {CONFERENCE.seatsTotal}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
