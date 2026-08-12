"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function diff(target: number) {
  const now = Date.now();
  const d = Math.max(0, target - now);
  return {
    days: Math.floor(d / 86_400_000),
    hours: Math.floor((d / 3_600_000) % 24),
    minutes: Math.floor((d / 60_000) % 60),
    seconds: Math.floor((d / 1000) % 60),
  };
}

export function Countdown({
  target,
  className,
  tone = "light",
}: {
  target: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  const targetMs = new Date(target).getTime();
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setT(diff(targetMs));
    const id = setInterval(() => setT(diff(targetMs)), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  const units = [
    { label: "Days", value: t?.days },
    { label: "Hours", value: t?.hours },
    { label: "Minutes", value: t?.minutes },
    { label: "Seconds", value: t?.seconds },
  ];

  const dark = tone === "dark";

  return (
    <div
      className={cn("grid grid-cols-4 gap-2.5 sm:gap-3.5", className)}
      role="timer"
      aria-label="Countdown to the conference"
    >
      {units.map((u) => (
        <div
          key={u.label}
          className={cn(
            "flex flex-col items-center rounded-2xl border px-2 py-3 backdrop-blur-md sm:py-4 shortest:rounded-xl shortest:py-2 shortest:sm:py-2",
            dark
              ? "border-white/15 bg-white/10"
              : "border-navy-100 bg-white/80 shadow-soft",
          )}
        >
          <span
            className={cn(
              "font-mono text-2xl font-extrabold tabular-nums sm:text-4xl shortest:text-xl shortest:sm:text-2xl",
              dark ? "text-white" : "text-navy-900",
            )}
          >
            {u.value === undefined ? "--" : String(u.value).padStart(2, "0")}
          </span>
          <span
            className={cn(
              "mt-1 text-[10px] font-bold uppercase tracking-[0.14em] sm:text-xs",
              dark ? "text-white/60" : "text-navy-400",
            )}
          >
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
