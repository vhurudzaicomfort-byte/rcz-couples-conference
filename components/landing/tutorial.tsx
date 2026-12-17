"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Monitor,
  Smartphone,
  UserPlus,
  Users,
  Wallet,
  Upload,
  BadgeCheck,
  QrCode,
  BedDouble,
} from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section";
import { buttonVariants } from "@/components/ui/button";
import { CONFERENCE } from "@/lib/conference";
import { cn } from "@/lib/utils";

type View = "desktop" | "mobile";

/**
 * Each step carries a screen for both views. The mobile walkthrough uses
 * phone captures where it has them and falls back to the desktop capture
 * otherwise, so no step is ever missing its illustration.
 */
const STEPS = [
  {
    icon: UserPlus,
    title: "Create your couple account",
    body: "One account covers both of you. Whoever registers first creates it — your spouse gets their own profile inside it, with their own login.",
    desktop: "/images/tutorial/d-register.png",
    mobile: "/images/tutorial/m-register.png",
  },
  {
    icon: Users,
    title: "Or register another couple",
    body: "On the first step choose “Another couple”. Church leaders can register couples who aren't online — they're onboarded under their own record and can claim it later.",
    desktop: "/images/tutorial/d-register.png",
    mobile: "/images/tutorial/m-register.png",
  },
  {
    icon: BedDouble,
    title: "Choose accommodation and transport",
    body: `Pick where you'll stay — ${CONFERENCE.venue}, one of the other Masvingo lodges, or your own arrangement. Then tell us how you're travelling so we can plan the coaches.`,
    desktop: "/images/tutorial/d-register.png",
    mobile: "/images/tutorial/m-register.png",
  },
  {
    icon: Wallet,
    title: "Pay by bank transfer or EcoCash",
    body: `Pay the full ${CONFERENCE.priceLabel}, or the ${CONFERENCE.depositPercent}% deposit of ${CONFERENCE.depositLabel} to secure your place. No card details are ever collected on this site.`,
    desktop: "/images/tutorial/d-register.png",
    mobile: "/images/tutorial/m-register.png",
  },
  {
    icon: Upload,
    title: "Attach your proof of payment",
    body: "A screenshot, photo or PDF of your confirmation. Your place is held as Pending Verification while the Treasurer Couple checks it.",
    desktop: "/images/tutorial/d-register.png",
    mobile: "/images/tutorial/m-register.png",
  },
  {
    icon: BadgeCheck,
    title: "Wait for confirmation",
    body: "The Treasurer Couple verifies your payment against the church account. You'll be notified on WhatsApp or email the moment it's confirmed.",
    desktop: "/images/tutorial/d-ticket.png",
    mobile: "/images/tutorial/m-ticket.png",
  },
  {
    icon: QrCode,
    title: "Get your tickets",
    body: "Each spouse receives their own QR credential. Print them at home, or show them on your phone at the gate — meals and sessions are counted per person.",
    desktop: "/images/tutorial/d-ticket.png",
    mobile: "/images/tutorial/m-ticket.png",
  },
];

export function Tutorial() {
  const [view, setView] = useState<View>("desktop");
  const [touched, setTouched] = useState(false);

  /**
   * Open in the walkthrough that matches the device, so a phone visitor
   * sees phone screens without touching anything. Once the visitor picks
   * a view themselves we stop overriding it.
   */
  useEffect(() => {
    if (touched) return;
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => setView(mq.matches ? "mobile" : "desktop");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [touched]);

  const pick = (v: View) => {
    setTouched(true);
    setView(v);
  };

  return (
    <section id="tutorial" className="pt-30 pb-20 sm:pt-34 sm:pb-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            as="h1"
            eyebrow="How it works"
            title={
              <>
                Registering takes about{" "}
                <span className="text-gradient">three minutes</span>
              </>
            }
            description="Seven steps from start to ticket. Follow along on whichever device you'll actually register on."
          />
        </Reveal>

        {/* View switch — defaults to the visitor's own device */}
        <Reveal>
          <div
            className="mx-auto mt-10 flex w-fit gap-1 rounded-xl border border-navy-100 bg-white p-1 shadow-soft"
            role="tablist"
            aria-label="Choose walkthrough view"
          >
            {(
              [
                { id: "desktop" as const, label: "On a computer", Icon: Monitor },
                { id: "mobile" as const, label: "On a phone", Icon: Smartphone },
              ]
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={view === id}
                onClick={() => pick(id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-bold transition-colors",
                  view === id
                    ? "bg-brand-500 text-white"
                    : "text-navy-600 hover:bg-navy-50",
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Steps */}
        <div className="mt-14 space-y-14 sm:space-y-20">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            const flip = i % 2 === 1;
            return (
              <Reveal key={s.title}>
                <div
                  className={cn(
                    "grid items-center gap-8 lg:grid-cols-2 lg:gap-14",
                    flip && "lg:[&>*:first-child]:order-2",
                  )}
                >
                  {/* Copy */}
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                        <Icon className="size-5" />
                      </span>
                      <span className="text-sm font-extrabold text-navy-400">
                        Step {i + 1}
                      </span>
                    </div>
                    <h2 className="mt-4 text-balance text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
                      {s.title}
                    </h2>
                    <p className="mt-3 max-w-prose text-navy-600">{s.body}</p>
                  </div>

                  {/* Device mockup */}
                  <div className="flex justify-center">
                    {view === "desktop" ? (
                      <LaptopFrame src={s.desktop} alt={s.title} />
                    ) : (
                      <PhoneFrame src={s.mobile} alt={s.title} />
                    )}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="theme-fixed mx-auto mt-16 max-w-2xl rounded-3xl bg-navy-900 p-8 text-center text-white sm:p-10">
            <h2 className="text-2xl font-extrabold tracking-tight">
              Ready when you are
            </h2>
            <p className="mx-auto mt-2 max-w-md text-navy-300">
              {CONFERENCE.dateLabel} at {CONFERENCE.venue}. Secure your place
              with a {CONFERENCE.depositLabel} deposit.
            </p>
            <Link
              href="/register"
              className={buttonVariants({
                variant: "brand",
                size: "lg",
                className: "mt-6",
              })}
            >
              Start registering
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function LaptopFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="w-full max-w-xl">
      <div className="overflow-hidden rounded-xl border border-navy-200 bg-navy-900 shadow-lift">
        <div className="flex h-7 items-center gap-1.5 border-b border-white/10 bg-navy-800 px-3">
          <span className="size-2.5 rounded-full bg-red-400" />
          <span className="size-2.5 rounded-full bg-orange-300" />
          <span className="size-2.5 rounded-full bg-green-400" />
        </div>
        <Image
          src={src}
          alt={alt}
          width={1440}
          height={1000}
          className="block w-full"
        />
      </div>
      <div className="mx-auto h-3 w-[108%] rounded-b-2xl bg-navy-300/70" />
    </figure>
  );
}

function PhoneFrame({ src, alt }: { src: string; alt: string }) {
  return (
    <figure className="relative w-full max-w-[258px] rounded-[2.2rem] border border-navy-200 bg-navy-900 p-2.5 shadow-lift">
      <span className="absolute left-1/2 top-4 z-10 h-4 w-20 -translate-x-1/2 rounded-full bg-navy-950" />
      <Image
        src={src}
        alt={alt}
        width={390}
        height={844}
        className="block w-full rounded-[1.7rem]"
      />
    </figure>
  );
}
