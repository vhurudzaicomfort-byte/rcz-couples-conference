import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional class names, de-duplicating conflicting Tailwind utilities. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Format a number as USD currency. */
export function usd(value: number, opts?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    ...opts,
  }).format(value);
}

/** Compact number formatting, e.g. 1200 -> 1.2K. */
export function compact(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/** Deterministic initials from a full name. */
export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("");
}

const TITLES = /^(mr|mrs|ms|miss|rev|dr|prof|pastor|elder)\.?$/i;

/**
 * Initials for a couple, e.g. "Tendai & Unesu Bingudza" -> "TU".
 *
 * The plain helper above takes the first two words, which for a couple gives
 * "T&" — the ampersand read as somebody's initial. This splits on the "&",
 * drops honorifics from each side and takes one letter per person, falling
 * back to the shared surname when only one name is given
 * ("Mr & Mrs Jecheche" -> "J").
 */
export function coupleInitials(name: string): string {
  const sides = name.split(/\s*&\s*|\s+and\s+/i);

  const words = sides
    .map((side) => side.split(/\s+/).filter((w) => w && !TITLES.test(w))[0])
    .filter(Boolean) as string[];

  // Both sides resolved to the SAME WORD ("Mr & Mrs Jecheche" -> Jecheche
  // twice): one letter is honest, "JJ" is not. Compared on the word, not the
  // letter — "Freeman & Flowrence" are two people who happen to share an
  // initial, and they get FF.
  const unique =
    words.length === 2 && words[0].toLowerCase() === words[1].toLowerCase()
      ? words.slice(0, 1)
      : words;

  return unique.slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || initials(name);
}
