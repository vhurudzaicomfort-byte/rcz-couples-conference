import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { ContactLinks } from "@/components/site/contact-links";
import { CONFERENCE, SECRETARY_COUPLE } from "@/lib/conference";

export const metadata = { title: "Terms & Conditions" };

const sections = [
  {
    h: "1. Registration",
    p: "Registration is per couple and admits both spouses to the full programme. Registration is confirmed once the required deposit or full payment has been received and you have received a confirmation and QR ticket.",
  },
  {
    h: "2. Payment and instalments",
    p: `The registration fee is ${CONFERENCE.priceLabel} ${CONFERENCE.priceUnit}. A ${CONFERENCE.depositPercent}% deposit (${CONFERENCE.depositLabel}) secures your place, with the balance payable no later than ${CONFERENCE.registrationCloses}. Every payment requires a proof of payment, which the Treasurer Couple verifies before a registration is confirmed. Places are not guaranteed until the balance is settled.`,
  },
  {
    h: "3. Cancellation and refunds",
    p: "Cancellations made more than 60 days before the conference are eligible for a refund less the non-refundable deposit. Cancellations within 60 days are non-refundable but may, at the organisers' discretion, be transferred to another couple.",
  },
  {
    h: "4. Code of conduct",
    p: "All attendees are expected to conduct themselves in a manner consistent with the Christian ethos of the conference, treating fellow couples, speakers, staff, and service providers with respect and courtesy.",
  },
  {
    h: "5. Changes to the programme",
    p: "The organisers reserve the right to make reasonable changes to the schedule, speakers, or venue arrangements where necessary. Material changes will be communicated to registered couples as early as possible.",
  },
  {
    h: "6. Liability",
    p: "Attendees participate in all activities, including excursions, at their own risk. The organisers are not liable for loss, injury, or damage except where caused by their negligence and to the extent required by law.",
  },
];

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="container-page pt-28 pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-600">
            Legal
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-3 text-sm text-navy-400">Last updated: 1 August 2026</p>
          <p className="mt-6 text-base leading-relaxed text-navy-600">
            These terms govern your registration for and attendance at the RCZ
            International Annual Couples Conference {CONFERENCE.year}. By registering you
            agree to the terms set out below.
          </p>

          <div className="mt-10 space-y-8">
            {sections.map((s) => (
              <section key={s.h}>
                <h2 className="text-lg font-bold text-navy-900">{s.h}</h2>
                <p className="mt-2 text-base leading-relaxed text-navy-600">{s.p}</p>
              </section>
            ))}

            <section className="rounded-2xl border border-navy-100 bg-navy-50/50 p-6">
              <h2 className="text-lg font-bold text-navy-900">Questions</h2>
              <p className="mt-2 text-base leading-relaxed text-navy-600">
                For any questions about these terms, get in touch with our team &mdash;
                tap to call or message on WhatsApp.
              </p>
              <ContactLinks contacts={SECRETARY_COUPLE} className="mt-4" />
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
