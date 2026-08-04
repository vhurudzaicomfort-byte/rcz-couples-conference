import { ArrowUpRight, ArrowDownRight, type LucideIcon } from "lucide-react";
import { cn, usd, compact } from "@/lib/utils";

export function StatCard({
  label,
  value,
  delta,
  icon: Icon,
  currency,
  unit,
  tone = "brand",
}: {
  label: string;
  value: number;
  delta?: number;
  icon: LucideIcon;
  currency?: boolean;
  unit?: string;
  tone?: "brand" | "green" | "orange" | "navy";
}) {
  const toneMap = {
    brand: "bg-brand-50 text-brand-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    navy: "bg-navy-50 text-navy-700",
  } as const;

  const up = (delta ?? 0) >= 0;

  return (
    <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between">
        <span className={cn("inline-flex size-11 items-center justify-center rounded-xl", toneMap[tone])}>
          <Icon className="size-5" />
        </span>
        {delta !== undefined && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-1 text-xs font-bold",
              up ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600",
            )}
          >
            {up ? <ArrowUpRight className="size-3.5" /> : <ArrowDownRight className="size-3.5" />}
            {Math.abs(delta)}%
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900">
        {currency ? usd(value) : compact(value)}
      </p>
      <p className="mt-0.5 text-sm font-medium text-navy-500">
        {label}
        {unit && !currency ? <span className="text-navy-400"> · {unit}</span> : null}
      </p>
    </div>
  );
}
