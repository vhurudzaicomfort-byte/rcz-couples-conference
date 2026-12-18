import Link from "next/link";
import { InstallApp } from "@/components/pwa/install-app";
import { MapPin, ArrowRight, Handshake } from "lucide-react";
import { Seal } from "@/components/brand/logo";
import {
  CONFERENCE,
  NAV_LINKS,
  TREASURER_COUPLE,
  SECRETARY_COUPLE,
  PUBLISHED_SOCIAL_LINKS,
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

function IconTikTok(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 1 1 .77-5.06V9.69a5.67 5.67 0 0 0-.77-.05A5.68 5.68 0 1 0 15.54 15.4V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48Z" />
    </svg>
  );
}
function IconX(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M17.53 3h3.04l-6.64 7.59L21.75 21h-6.11l-4.79-6.26L5.37 21H2.32l7.1-8.12L2.25 3h6.27l4.33 5.72L17.53 3Zm-1.07 16.17h1.69L7.62 4.74H5.81l10.65 14.43Z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  facebook: IconFacebook,
  instagram: IconInstagram,
  youtube: IconYouTube,
  tiktok: IconTikTok,
  x: IconX,
} as const;

export function Footer() {
  return (
    <footer className="theme-fixed mt-24 bg-navy-950 text-navy-200">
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
            {/* Sponsorship sits here rather than in the link list: it asks
                something of the reader, and a request needs more weight than
                a navigation item. */}
            <Link
              href="/sponsor"
              className="group mt-7 flex max-w-sm items-center gap-4 rounded-2xl border border-brand-400/30 bg-brand-500/10 p-4 transition-colors hover:border-brand-400/60 hover:bg-brand-500/20"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white">
                <Handshake className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-white">
                  Become a sponsor
                </span>
                <span className="mt-0.5 block text-xs text-navy-300">
                  Stand with couples at the {CONFERENCE.edition} conference
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-brand-300 transition-transform group-hover:translate-x-0.5" />
            </Link>

            {/* Only accounts with a confirmed URL are shown, so there is
                never an icon that leads nowhere. */}
            {PUBLISHED_SOCIAL_LINKS.length > 0 && (
              <div className="mt-6 flex gap-2.5">
                {PUBLISHED_SOCIAL_LINKS.map(({ key, label, href }) => {
                  const Icon = SOCIAL_ICONS[key];
                  return (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="inline-flex size-10 items-center justify-center rounded-xl bg-white/5 text-navy-200 ring-1 ring-white/10 transition-colors hover:bg-brand-500 hover:text-white"
                    >
                      <Icon className="size-4.5" width={18} height={18} />
                    </a>
                  );
                })}
              </div>
            )}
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
            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-navy-300">
              Treasurer couple
            </p>
            <ContactLinks
              contacts={TREASURER_COUPLE}
              tone="dark"
              className="mt-2"
            />

            <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-navy-300">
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
                className="border-white/15 bg-white/5 text-white placeholder:text-navy-300"
                aria-label="Email address"
              />
              <Button type="submit" variant="brand" size="icon" aria-label="Subscribe">
                <ArrowRight className="size-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-navy-300 sm:flex-row">
          <p>
            © {CONFERENCE.year} {CONFERENCE.host}. All rights reserved. Thy Will Be Done.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            {/* The app is the same site; this is just the shortest route to
                having it on a home screen. Renders nothing where the browser
                offers no install route at all. */}
            <InstallApp
              variant="button"
              // The outline variant is white-on-navy by design, which is
              // invisible against a navy footer. Overriding the text colour
              // alone left a white button with white text — the background
              // and hover have to go too.
              className="[&_button]:border-white/30 [&_button]:bg-transparent [&_button]:text-white [&_button]:hover:border-white/50 [&_button]:hover:bg-white/10 [&_button]:hover:text-white"
            />
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            {/* One gallery photo is CC BY-SA, which obliges attribution. The
                licence allows it to live here rather than under the image. */}
            <Link href="/credits" className="hover:text-white">Image credits</Link>
            <Link href="/help" className="hover:text-white">Help Centre</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
