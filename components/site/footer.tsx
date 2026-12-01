import Link from "next/link";
import { MapPin, ArrowRight } from "lucide-react";
import { Seal } from "@/components/brand/logo";
import {
  CONFERENCE,
  NAV_LINKS,
  TREASURER_COUPLE,
  SECRETARY_COUPLE,
} from "@/lib/conference";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ContactLinks } from "@/components/site/contact-links";

function IconFacebook(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.9 3.77-3.9 1.1 0 2.24.19 2.24.19v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.44 2.9h-2.34V22c4.78-.79 8.44-4.94 8.44-9.94Z" />
    </svg>
  );
}
function IconInstagram(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconYouTube(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.97C18.88 4 12 4 12 4s-6.88 0-8.59.45A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.97C5.12 20 12 20 12 20s6.88 0 8.59-.45a2.78 2.78 0 0 0 1.95-1.97A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z" />
    </svg>
  );
}

const social = [
  { icon: IconFacebook, label: "Facebook", href: "#" },
  { icon: IconInstagram, label: "Instagram", href: "#" },
  { icon: IconYouTube, label: "YouTube", href: "#" },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-navy-950 text-navy-200">
      <div className="container-page py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-3">
              <Seal size={44} />
              <div className="leading-tight">
                <p className="text-base font-extrabold text-white">Reformed Church International</p>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-300">
                  Couples Conference {CONFERENCE.year}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-navy-300">
              {CONFERENCE.tagline}
            </p>
            <div className="mt-6 flex gap-2.5">
              {social.map(({ icon: Icon, label, href }) => (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  className="inline-flex size-10 items-center justify-center rounded-xl bg-white/5 text-navy-200 ring-1 ring-white/10 transition-colors hover:bg-brand-500 hover:text-white"
                >
                  <Icon className="size-4.5" width={18} height={18} />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Quick Links</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-navy-300 transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/register" className="text-navy-300 transition-colors hover:text-white">
                  Register
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h4>
            <p className="mt-4 flex items-start gap-2.5 text-sm text-navy-300">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-300" />
              <span>{CONFERENCE.venue}, {CONFERENCE.venueRegion}</span>
            </p>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-navy-400">
              Enquiries &amp; registration
            </p>
            <ContactLinks tone="dark" className="mt-2" />

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-navy-400">
              Treasurer couple
            </p>
            <ContactLinks
              contacts={TREASURER_COUPLE}
              tone="dark"
              className="mt-2"
            />

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-navy-400">
              Secretary couple
            </p>
            <ContactLinks
              contacts={SECRETARY_COUPLE}
              tone="dark"
              className="mt-2"
            />
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Newsletter</h4>
            <p className="mt-4 text-sm text-navy-300">
              Conference news, speaker announcements, and early-bird reminders.
            </p>
            <form className="mt-4 flex gap-2" aria-label="Newsletter signup">
              <Input
                type="email"
                required
                placeholder="you@email.com"
                className="border-white/15 bg-white/5 text-white placeholder:text-navy-400"
                aria-label="Email address"
              />
              <Button type="submit" variant="brand" size="icon" aria-label="Subscribe">
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-navy-400 sm:flex-row">
          <p>
            © {CONFERENCE.year} {CONFERENCE.host}. All rights reserved. Thy Will Be Done.
          </p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/help" className="hover:text-white">Help Centre</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
