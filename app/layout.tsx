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
  },
  twitter: {
    card: "summary_large_image",
    title: "Reformed Church International Annual Couples Conference 2027",
    description:
      "Worship, marriage enrichment, and fellowship — 9–11 July 2027 at Clevers Lakeside Resort, Masvingo.",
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
