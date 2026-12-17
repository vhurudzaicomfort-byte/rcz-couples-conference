"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import { LogoLockup } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { NAV_LINKS } from "@/lib/conference";
import { cn } from "@/lib/utils";

export function Navbar({
  /**
   * `dark` renders white-on-transparent chrome for use over the landing
   * hero photograph; `light` is the standard solid bar on inner pages.
   */
  tone = "light",
  /**
   * The landing page never scrolls, so its bar sits in the flex flow of
   * the hero instead of being pinned over it.
   */
  sticky = true,
}: {
  tone?: "light" | "dark";
  sticky?: boolean;
} = {}) {
  const dark = tone === "dark";
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!sticky) return;
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sticky]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "z-50 transition-all duration-300",
        sticky ? "fixed inset-x-0 top-0" : "relative w-full shrink-0",
        !dark && (scrolled || !sticky)
          ? "glass border-b border-navy-100/70 shadow-soft"
          : "bg-transparent",
      )}
    >
      <nav className="container-page flex h-18 shrink-0 items-center justify-between gap-4 py-3 2xl:gap-8 short:h-16 shortest:h-14">
        <LogoLockup variant={dark ? "white" : "navy"} />

        <div className="hidden min-w-0 items-center gap-0.5 xl:flex 2xl:gap-1">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  // whitespace-nowrap keeps multi-word items such as
                  // "How it works" on a single line.
                  "rounded-lg px-2.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors 2xl:px-3.5 2xl:text-sm",
                  dark
                    ? active
                      ? "bg-white/15 text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-brand-50 text-brand-700"
                      : "text-navy-600 hover:bg-navy-50 hover:text-navy-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <ThemeToggle tone={dark ? "dark" : "light"} />
          <Link
            href="/login"
            className={buttonVariants({
              variant: "ghost",
              size: "sm",
              className: dark ? "text-white hover:bg-white/10" : undefined,
            })}
          >
            Log in
          </Link>
          <Link href="/register" className={buttonVariants({ variant: "brand", size: "sm" })}>
            Register Now
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <ThemeToggle
          tone={dark ? "dark" : "light"}
          className="ml-auto mr-2 size-11 xl:hidden"
        />

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border xl:hidden",
            dark
              ? "border-white/25 bg-white/10 text-white backdrop-blur-md"
              : "border-navy-200 bg-white text-navy-800",
          )}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "border-b xl:hidden",
              dark
                ? "glass-navy absolute inset-x-0 top-full border-white/10"
                : "glass border-navy-100",
            )}
          >
            <div className="container-page flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={cn(
                    "rounded-xl px-4 py-3 text-base font-semibold",
                    dark
                      ? "text-white hover:bg-white/10"
                      : "text-navy-700 hover:bg-navy-50",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className={buttonVariants({
                    variant: "outline",
                    className: dark
                      ? "border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
                      : undefined,
                  })}
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={buttonVariants({ variant: "brand" })}
                >
                  Register
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
