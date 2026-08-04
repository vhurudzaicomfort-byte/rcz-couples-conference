import { Phone, MessageCircle } from "lucide-react";
import { CONTACTS } from "@/lib/conference";
import { cn } from "@/lib/utils";

/**
 * Renders the official enquiry contacts (Unesu & Tendai Bingudza) with
 * clickable call (tel:) and WhatsApp (wa.me) links. Used in the footer,
 * registration summary, and any "get in touch" block so the numbers stay
 * consistent everywhere.
 */
export function ContactLinks({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <ul className={cn("space-y-3", className)}>
      {CONTACTS.map((c) => (
        <li key={c.tel}>
          <p className={cn("text-sm font-bold", dark ? "text-white" : "text-navy-900")}>
            {c.name}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            <a
              href={`tel:${c.tel}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold transition-colors",
                dark
                  ? "bg-white/5 text-navy-100 ring-1 ring-white/10 hover:bg-white/10 hover:text-white"
                  : "bg-navy-50 text-navy-700 ring-1 ring-navy-100 hover:bg-navy-100",
              )}
              aria-label={`Call ${c.name} on ${c.display}`}
            >
              <Phone className="size-3.5" />
              {c.display}
            </a>
            <a
              href={`https://wa.me/${c.wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold transition-colors",
                dark
                  ? "bg-green-500/15 text-green-300 ring-1 ring-green-400/20 hover:bg-green-500/25"
                  : "bg-green-50 text-green-700 ring-1 ring-green-100 hover:bg-green-100",
              )}
              aria-label={`Message ${c.name} on WhatsApp`}
            >
              <MessageCircle className="size-3.5" />
              WhatsApp
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
