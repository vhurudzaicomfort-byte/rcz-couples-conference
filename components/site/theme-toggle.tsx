"use client";

import { useCallback, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  THEME_STORAGE_KEY,
  type ResolvedTheme,
  type ThemeChoice,
} from "@/lib/theme";

function systemTheme(): ResolvedTheme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function apply(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
}

export function ThemeToggle({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  // Start undefined so the first render matches the server markup. The inline
  // script has already set the class, so there is nothing to correct visually
  // — this only catches the component up with what is on screen.
  const [resolved, setResolved] = useState<ResolvedTheme | undefined>(undefined);

  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeChoice | null;
    setResolved(
      stored === "dark" || stored === "light" ? stored : systemTheme(),
    );

    // Keep following the OS for as long as the visitor has not chosen. This is
    // what makes "system" a live setting rather than a one-off reading at load:
    // if their machine switches to dark at sunset, the page follows.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (event: MediaQueryListEvent) => {
      const current = localStorage.getItem(THEME_STORAGE_KEY);
      if (current === null || current === "system") {
        const next: ResolvedTheme = event.matches ? "dark" : "light";
        apply(next);
        setResolved(next);
      }
    };
    media.addEventListener("change", onSystemChange);

    // A choice made in one tab should not leave the others disagreeing.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next =
        event.newValue === "dark" || event.newValue === "light"
          ? (event.newValue as ResolvedTheme)
          : systemTheme();
      apply(next);
      setResolved(next);
    };
    window.addEventListener("storage", onStorage);

    return () => {
      media.removeEventListener("change", onSystemChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const toggle = useCallback(() => {
    const current = resolved ?? systemTheme();
    const next: ResolvedTheme = current === "dark" ? "light" : "dark";
    try {
      // Only written once they actually choose — until then the key is absent
      // and "system" stays in force.
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private browsing can refuse storage; the theme still applies for this
      // page, it simply will not be remembered.
    }
    apply(next);
    setResolved(next);
  }, [resolved]);

  const isDark = resolved === "dark";

  return (
    <button
      type="button"
      onClick={toggle}
      // Before the effect runs we do not know which way round it is, so the
      // label stays neutral rather than claiming the wrong one.
      aria-label={
        resolved === undefined
          ? "Switch between light and dark theme"
          : isDark
            ? "Switch to light theme"
            : "Switch to dark theme"
      }
      title={
        resolved === undefined
          ? "Theme"
          : isDark
            ? "Switch to light theme"
            : "Switch to dark theme"
      }
      className={cn(
        "relative inline-flex size-9 items-center justify-center rounded-xl border transition-colors",
        tone === "dark"
          ? "border-white/15 text-white/80 hover:bg-white/10 hover:text-white"
          : "border-navy-200 text-navy-500 hover:bg-navy-50 hover:text-navy-900",
        className,
      )}
    >
      {/* Both icons are rendered and cross-faded so the button never jumps. */}
      <Sun
        aria-hidden
        className={cn(
          "absolute size-4.5 transition-all duration-300",
          isDark ? "scale-50 opacity-0" : "scale-100 opacity-100",
        )}
      />
      <Moon
        aria-hidden
        className={cn(
          "absolute size-4.5 transition-all duration-300",
          isDark ? "scale-100 opacity-100" : "scale-50 opacity-0",
        )}
      />
    </button>
  );
}
