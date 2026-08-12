# RCZ International Annual Couples Conference 2027

An enterprise-grade conference management platform for the Reformed Church International
(RCZ) Annual Couples Conference — **1–6 July 2027, Great Zimbabwe**.

A modern marketing site + attendee portal + admin console + service-provider portal, built
with a cohesive, accessible design system.

## Tech stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (design tokens in `app/globals.css`)
- **Framer Motion** — micro-interactions & transitions
- **Recharts** — admin analytics
- **lucide-react** — iconography
- **qrcode.react** — QR conference ticket
- **Montserrat** via `next/font`

## Brand

| Token | Hex | Use |
|-------|-----|-----|
| Navy | `#1A3459` | Primary ink, structure |
| Blue | `#25BAEC` | Primary action, highlights |
| Green | `#118641` | Success, inclusive states |
| Orange | `#F48526` | Accents only |

## Routes

**Marketing** — `/` (single-viewport landing), `/about`, `/highlights`, `/speakers`,
`/venue`, `/packages`, `/faq`, `/design-system`, `/privacy`, `/terms`, `/help`
**Auth** — `/login` (+ Google sign-in), `/register` (5-step wizard)
**Attendee portal** — `/dashboard` and `profile`, `bookings`, `payments`, `meals`,
`schedule`, `ticket` (QR), `notifications`, `settings` (+ scaffolds: media, webinars,
downloads, certificates, help)
**Admin console** — `/admin`, `/admin/attendees` (+ scaffolds: analytics, finance,
accommodation, meals, reports, communications, settings, roles)
**Service-provider portal** — `/providers` (+ scaffolds: tasks, schedule, invoices, messages)

> Tip: the app top bar has an **Attendee / Admin** portal switch for quick review.

### Landing page

`/` is a **single, non-scrolling viewport**. It carries the event name, dates, venue,
price, live countdown, seat availability, and the register action — all above the fold on
phone, tablet, and desktop. Supporting detail lives on the topic pages above and is
reached from the navigation bar. Short viewports (landscape phones, small laptops) step
secondary elements down or out via the `short` / `shorter` / `shortest` custom variants
declared in `app/globals.css`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## Brand assets

Source SVG/PNG logos live in `public/brand/`. The hero photo and app icons are
optimised via `scripts/prep-assets.mjs`.

## Notes

- This is a **frontend** build: data is realistic demo content (`lib/conference.ts`,
  `lib/demo.ts`); auth and payments are mocked (no backend, no cards charged).
- Fully responsive (mobile to large screens), keyboard-navigable, and honours
  `prefers-reduced-motion`. Targets WCAG 2.2 AA.
