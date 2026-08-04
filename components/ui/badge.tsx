import * as React from "react";
import { cn } from "@/lib/utils";

type Tone =
  | "navy"
  | "brand"
  | "green"
  | "orange"
  | "neutral"
  | "red";

const tones: Record<Tone, string> = {
  navy: "bg-navy-50 text-navy-700 ring-navy-100",
  brand: "bg-brand-50 text-brand-700 ring-brand-100",
  green: "bg-green-50 text-green-700 ring-green-100",
  orange: "bg-orange-50 text-orange-700 ring-orange-100",
  neutral: "bg-slate-100 text-slate-600 ring-slate-200",
  red: "bg-red-50 text-red-700 ring-red-100",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
