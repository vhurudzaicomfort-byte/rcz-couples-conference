import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const SITE = "https://rcz-couples-conference.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "RCZ International Annual Couples Conference 2027",
    template: "%s | RCZ Couples Conference 2027",
  },
  description:
    "A five-day marriage enrichment gathering for couples — 1 to 6 July 2027 at Great Zimbabwe. Worship, workshops, and world-class fellowship. Register from USD $700 per couple.",
  keywords: [
    "RCZ",
    "Reformed Church International",
    "Couples Conference",
    "Marriage Enrichment",
    "Great Zimbabwe",
    "Christian Conference 2027",
  ],
  authors: [{ name: "Reformed Church International" }],
  openGraph: {
    type: "website",
    url: SITE,
    title: "RCZ International Annual Couples Conference 2027",
    description:
      "Worship, marriage enrichment, and fellowship — 1–6 July 2027 at Great Zimbabwe.",
    siteName: "RCZ Couples Conference 2027",
  },
  twitter: {
    card: "summary_large_image",
    title: "RCZ International Annual Couples Conference 2027",
    description:
      "Worship, marriage enrichment, and fellowship — 1–6 July 2027 at Great Zimbabwe.",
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
    <html lang="en" className={`${montserrat.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-white text-navy-900 antialiased">
        {children}
      </body>
    </html>
  );
}
