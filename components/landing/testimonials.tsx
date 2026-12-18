"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/section";
import { Reveal } from "@/components/ui/reveal";
import { TESTIMONIALS } from "@/lib/conference";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);

  // Nothing to show is a reason to show nothing. An empty carousel under
  // "Stories of renewal" is worse than no section at all.
  if (TESTIMONIALS.length === 0) return null;

  const go = (next: number) => {
    setDir(next > i || (i === TESTIMONIALS.length - 1 && next === 0) ? 1 : -1);
    setI((next + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const t = TESTIMONIALS[i];

  return (
    <section className="theme-fixed bg-navy-900 py-20 text-white sm:py-28">
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow="From couples like you"
            title={<span className="text-white">Stories of renewal</span>}
            description={
              <span className="text-navy-300">
                Hundreds of couples leave changed. Here is what a few of them said.
              </span>
            }
          />
        </Reveal>

        <div className="relative mx-auto mt-14 max-w-3xl">
          <Quote className="mx-auto size-10 text-brand-400" />
          <div className="relative mt-6 min-h-[220px] sm:min-h-[180px]">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.blockquote
                key={i}
                custom={dir}
                initial={{ opacity: 0, x: dir * 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -40 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="text-center"
              >
                <p className="text-balance text-xl font-medium leading-relaxed text-white sm:text-2xl">
                  "{t.quote}"
                </p>
                <footer className="mt-7 flex items-center justify-center gap-3">
                  <Image
                    src={t.image}
                    alt={t.name}
                    width={48}
                    height={48}
                    className="size-12 rounded-full object-cover ring-2 ring-brand-400/50"
                  />
                  <div className="text-left">
                    <p className="font-bold text-white">{t.name}</p>
                    <p className="text-sm text-navy-300">{t.detail}</p>
                  </div>
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              onClick={() => go(i - 1)}
              aria-label="Previous testimonial"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
            >
              <ChevronLeft className="size-5" />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => go(idx)}
                  aria-label={`Go to testimonial ${idx + 1}`}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    idx === i ? "w-7 bg-brand-400" : "w-2 bg-white/25 hover:bg-white/40",
                  )}
                />
              ))}
            </div>
            <button
              onClick={() => go(i + 1)}
              aria-label="Next testimonial"
              className="inline-flex size-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:bg-white/10"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
