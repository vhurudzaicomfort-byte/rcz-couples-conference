import Link from "next/link";
import { Mail, Phone, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { buttonVariants } from "@/components/ui/button";
import { CONFERENCE, FAQS } from "@/lib/conference";

export const metadata = { title: "Help Centre" };

export default function HelpPage() {
  return (
    <>
      <Navbar />
      <main className="container-page pt-28 pb-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-600">
            Support
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            Help Centre
          </h1>
          <p className="mt-6 text-base leading-relaxed text-navy-600">
            Answers to the most common questions about registering for and attending the
            conference. Can&apos;t find what you need? Our team is one message away.
          </p>

          <div className="mt-10 space-y-4">
            {FAQS.map((f) => (
              <div
                key={f.q}
                className="rounded-2xl border border-navy-100 bg-white p-6 shadow-soft"
              >
                <h2 className="text-base font-bold text-navy-900">{f.q}</h2>
                <p className="mt-2 text-sm leading-relaxed text-navy-500">{f.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <a
              href={`mailto:${CONFERENCE.contactEmail}`}
              className="flex items-start gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-6 transition-colors hover:border-brand-200"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Mail className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-navy-900">Email us</p>
                <p className="mt-0.5 break-all text-sm text-navy-500">
                  {CONFERENCE.contactEmail}
                </p>
              </div>
            </a>
            <div className="flex items-start gap-3 rounded-2xl border border-navy-100 bg-navy-50/50 p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <Phone className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-navy-900">Call us</p>
                <p className="mt-0.5 text-sm text-navy-500">{CONFERENCE.contactPhone}</p>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/register" className={buttonVariants({ variant: "brand" })}>
              Register now
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/login" className={buttonVariants({ variant: "outline" })}>
              Sign in to your account
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
