import { Hero } from "@/components/landing/hero";
import { Highlights2026 } from "@/components/landing/highlights-2026";
import { ScanToRegister } from "@/components/landing/scan-to-register";
import { Sponsors } from "@/components/landing/sponsors";
import { Footer } from "@/components/site/footer";
import { EnquiryWidget } from "@/components/site/enquiry-widget";
import { CONFERENCE } from "@/lib/conference";

/**
 * Structured data for the event. The landing page is deliberately
 * lean, so the machine-readable detail lives here rather than in
 * prose the visitor would have to scroll past.
 */
const eventJsonLd = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: `${CONFERENCE.name} ${CONFERENCE.edition}`,
  description: CONFERENCE.tagline,
  startDate: CONFERENCE.startDate,
  endDate: CONFERENCE.endDate,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  location: {
    "@type": "Place",
    name: CONFERENCE.venue,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Masvingo",
      addressCountry: "ZW",
    },
  },
  organizer: { "@type": "Organization", name: CONFERENCE.host },
  offers: {
    "@type": "Offer",
    price: CONFERENCE.priceUSD,
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: "https://rci-couplesconference2027.com/register",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static, author-controlled payload — no user input reaches this string.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(eventJsonLd) }}
      />
      <main id="main">
        <Hero />
        <Highlights2026 />
        <Sponsors />
        <ScanToRegister />
      </main>
      <Footer />
      <EnquiryWidget source="landing" />
    </>
  );
}
