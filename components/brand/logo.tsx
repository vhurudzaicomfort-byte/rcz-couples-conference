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
    <span className={cn("flex shrink-0 items-center gap-2.5", className)}>
      <Seal size={38} className="shrink-0 drop-shadow-sm" />
      <span className="flex flex-col leading-none">
        {/*
          The full institutional name runs to 29 characters, which together
          with eight nav links and two buttons does not fit a 1280px bar.
          It is shown in full only from 2xl; below 1700px the seal carries the
          institution and the line reads "RCI", which keeps the bar from
          crowding the navigation.
        */}
        <span
          className={cn(
            "whitespace-nowrap text-[12.5px] font-extrabold tracking-tight sm:text-[13.5px]",
            variant === "white" ? "text-white" : "text-navy-900",
          )}
        >
          <span className="hidden min-[1700px]:inline">
            Reformed Church International
          </span>
          <span className="min-[1700px]:hidden">RCI</span>
        </span>
        <span
          className={cn(
            "mt-0.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.16em] sm:text-[11px]",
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
