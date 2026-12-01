import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** RCI institutional seal (round mark). */
export function Seal({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <Image
      src="/brand/seal.png"
      alt="Reformed Church International seal"
      width={size}
      height={size}
      className={cn("select-none", className)}
      priority
    />
  );
}

/** Compact seal + type lockup for navigation bars and app chrome. */
export function LogoLockup({
  href = "/",
  variant = "navy",
  className,
}: {
  href?: string | null;
  variant?: "navy" | "white";
  className?: string;
}) {
  const inner = (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Seal size={38} className="drop-shadow-sm" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            // The full institutional name is long, so it sets a touch
            // smaller and never wraps — the seal carries the weight.
            "whitespace-nowrap text-[12.5px] font-extrabold tracking-tight sm:text-[13.5px]",
            variant === "white" ? "text-white" : "text-navy-900",
          )}
        >
          Reformed Church International
        </span>
        <span
          className={cn(
            "mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]",
            variant === "white" ? "text-white/70" : "text-brand-600",
          )}
        >
          Couples Conference
        </span>
      </span>
    </span>
  );

  if (href === null) return inner;
  return (
    <Link href={href} aria-label="Reformed Church International Couples Conference — home">
      {inner}
    </Link>
  );
}

/** Full stacked event wordmark (the official logo lockup). */
export function Wordmark({
  variant = "navy",
  className,
  priority,
}: {
  variant?: "navy" | "white";
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={variant === "white" ? "/brand/wordmark-white.svg" : "/brand/wordmark-navy.svg"}
      alt="Reformed Church International Annual Couples Conference"
      className={cn("h-auto w-full select-none", className)}
      loading={priority ? "eager" : "lazy"}
    />
  );
}
