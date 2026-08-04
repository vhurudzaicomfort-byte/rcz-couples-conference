import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { CONFERENCE } from "@/lib/conference";

export const metadata = { title: "Privacy Policy" };

const sections = [
  {
    h: "1. Information we collect",
    p: "When you register for the conference we collect the names, contact details, church affiliation, and dietary and accommodation preferences of both spouses. We also record payment history and any bookings you make through the platform.",
  },
  {
    h: "2. How we use your information",
    p: "Your information is used solely to administer your registration — to confirm bookings, allocate accommodation and meals, issue your QR ticket and certificate, and keep you informed about the programme. We never sell your personal data.",
  },
  {
    h: "3. Payments",
    p: "Payments are processed through secure, industry-standard payment providers. We do not store full card numbers on our servers. Only a record of the amount, date, and status of each transaction is retained against your registration.",
  },
  {
    h: "4. Communications",
    p: "We may send you service messages relating to your registration and, where you have opted in, occasional newsletters about the conference. You can adjust your communication preferences at any time from your dashboard settings.",
  },
  {
    h: "5. Data retention",
    p: "We retain registration records for as long as necessary to administer the conference and to meet our legal and accounting obligations, after which they are securely deleted or anonymised.",
  },
  {
    h: "6. Your rights",
    p: "You may request access to, correction of, or deletion of your personal information at any time. To exercise these rights, contact our team using the details below.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="container-page pt-28 pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-600">
            Legal
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-navy-400">Last updated: 1 August 2026</p>
          <p className="mt-6 text-base leading-relaxed text-navy-600">
            This policy explains how {CONFERENCE.host} collects, uses, and protects your
            personal information when you register for and attend the RCZ International
            Annual Couples Conference.
          </p>

          <div className="mt-10 space-y-8">
            {sections.map((s) => (
              <section key={s.h}>
                <h2 className="text-lg font-bold text-navy-900">{s.h}</h2>
                <p className="mt-2 text-base leading-relaxed text-navy-600">{s.p}</p>
              </section>
            ))}

            <section className="rounded-2xl border border-navy-100 bg-navy-50/50 p-6">
              <h2 className="text-lg font-bold text-navy-900">Contact us</h2>
              <p className="mt-2 text-base leading-relaxed text-navy-600">
                Questions about your privacy? Email{" "}
                <a
                  href={`mailto:${CONFERENCE.contactEmail}`}
                  className="font-semibold text-brand-600 hover:text-brand-700"
                >
                  {CONFERENCE.contactEmail}
                </a>{" "}
                or call {CONFERENCE.contactPhone}.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
