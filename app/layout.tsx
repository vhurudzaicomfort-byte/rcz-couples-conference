import type { Metadata, Viewport } from "next";
// Montserrat is self-hosted from npm rather than fetched from Google Fonts at
// build time. next/font/google downloads the files during every build, which
// made deployments depend on a third-party host being reachable — and that
// dependency has already failed a production build. Shipping the font as a
// package makes builds deterministic and removes a third-party request from
// every page load.
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "@fontsource-variable/montserrat";
// Serif for printed documents — certificates, invoices, receipts.
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "./globals.css";
import { NoticeBanner } from "@/components/site/notice-banner";
import { ServiceWorkerRegistrar } from "@/components/pwa/install-app";

const montserrat = { variable: "font-montserrat" };

const SITE = "https://rci-couplesconference2027.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Reformed Church International Annual Couples Conference 2027",
    template: "%s | RCI Couples Conference 2027",
  },
  description:
    "A three-day marriage enrichment gathering for couples under the theme “Loving, Leaving and Cleaving” — 9 to 11 July 2027 at Clevers Lakeside Resort, Masvingo. Camping fee USD $200 per couple, excluding accommodation.",
  keywords: [
    "RCZ",
    "Reformed Church International",
    "Couples Conference",
    "Marriage Enrichment",
    "Clevers Lakeside Resort",
    "Masvingo",
    "Loving Leaving and Cleaving",
    "Christian Conference 2027",
  ],
  authors: [{ name: "Reformed Church International" }],
  openGraph: {
    type: "website",
    url: SITE,
    title: "Reformed Church International Annual Couples Conference 2027",
    description:
      "Worship, marriage enrichment, and fellowship — 9–11 July 2027 at Clevers Lakeside Resort, Masvingo.",
    siteName: "RCI Couples Conference 2027",
    locale: "en_ZW",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Reformed Church International Annual Couples Conference 2027 — 9 to 11 July 2027, Clevers Lakeside Resort, Masvingo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Reformed Church International Annual Couples Conference 2027",
    description:
      "Worship, marriage enrichment, and fellowship — 9–11 July 2027 at Clevers Lakeside Resort, Masvingo.",
    images: ["/og.png"],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1a3459",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full`} suppressHydrationWarning>
      <head>
        {/*
          Applies the theme class before first paint. Without this the page
          renders light and then corrects itself after hydration, which a
          dark-mode visitor sees as a white flash on every navigation.

          suppressHydrationWarning above is required precisely because this
          script mutates <html> before React compares server and client.
        */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-white text-navy-900 antialiased dark:bg-navy-50">
        <ServiceWorkerRegistrar />
        <NoticeBanner />
        {children}
      </body>
    </html>
  );
}
