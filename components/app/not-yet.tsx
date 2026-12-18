import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

/**
 * An honest empty state.
 *
 * Several screens in this app were built against fixtures before the
 * machinery behind them existed — meal services, media libraries, webinars.
 * On a live site those fixtures read as real records: a couple could open
 * Meals and see a plausible menu nobody has planned.
 *
 * This says plainly that the thing is not ready, rather than showing
 * something that looks ready. It takes a `when` line so the person learns
 * something useful instead of only being told no.
 */
export function NotYet({
  icon: Icon,
  title,
  body,
  when,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  when?: string;
}) {
  return (
    <Card className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
        <Icon className="size-6" />
      </span>
      <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-navy-500">{body}</p>
      {when ? (
        <p className="mt-4 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-700">
          {when}
        </p>
      ) : null}
    </Card>
  );
}
