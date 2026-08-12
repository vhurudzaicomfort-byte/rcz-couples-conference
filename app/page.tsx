import { Hero } from "@/components/landing/hero";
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
    url: "https://rcz-couples-conference.vercel.app/register",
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
      </main>
    </>
  );
}
