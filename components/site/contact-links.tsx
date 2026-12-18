import { Phone, MessageCircle } from "lucide-react";
import { CONTACTS, type Contact } from "@/lib/conference";
import { cn } from "@/lib/utils";

/**
 * Renders official conference contacts with clickable call (tel:) and
 * WhatsApp (wa.me) links. Used in the footer, registration sidebar, and
 * any "get in touch" block so the numbers stay consistent everywhere.
 *
 * A contact whose number has not been confirmed yet renders by name and
 * role with a short note instead of a dead link — publishing a
 * placeholder number on a page that asks people for money would be worse
 * than publishing none.
 */
export function ContactLinks({
  contacts = CONTACTS,
  tone = "light",
  showRole = false,
  className,
}: {
  contacts?: Contact[];
  tone?: "light" | "dark";
  /** Show each contact's role beneath their name. */
  showRole?: boolean;
  className?: string;
}) {
  const dark = tone === "dark";

  // Render nothing at all rather than an empty list, so a caller that
  // passes no contacts does not leave a stray heading on the page.
  if (contacts.length === 0) return null;

  return (
    <ul className={cn("space-y-3", className)}>
      {contacts.map((c) => (
        <li key={`${c.name}-${c.tel ?? "pending"}`}>
          <p
            className={cn(
              "text-sm font-bold",
              dark ? "text-white" : "text-navy-900",
            )}
          >
            {c.name}
          </p>

          {showRole && (
            <p
              className={cn(
                "text-xs font-semibold uppercase tracking-wider",
                dark ? "text-brand-300" : "text-brand-600",
              )}
            >
              {c.role}
            </p>
          )}

          {c.tel && c.display ? (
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
              {c.wa && (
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
              )}
            </div>
          ) : (
            <p
              className={cn(
                "mt-1 text-xs",
                dark ? "text-navy-300" : "text-navy-500",
              )}
            >
              Contact number to be confirmed
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
