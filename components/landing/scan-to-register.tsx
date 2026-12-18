"use client";

import { useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Check, Copy, Download, ArrowRight, Share2 } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { Button } from "@/components/ui/button";
import { CONFERENCE } from "@/lib/conference";

const SITE = "https://rci-couplesconference2027.com";
const REGISTER_URL = `${SITE}/register`;

/**
 * "Scan to register" — a QR straight to the registration form, plus the
 * share tools a congregation actually needs: copy the link, download the
 * flyer, or open the device share sheet.
 *
 * The QR is rendered as SVG rather than canvas so it stays sharp when the
 * page is printed on a notice sheet, which is how a lot of people will
 * meet it.
 */
export function ScanToRegister() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(REGISTER_URL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard can be blocked; the link is on screen to copy by hand.
    }
  }

  async function share() {
    const data = {
      title: `${CONFERENCE.host} — Annual Couples Conference 2027`,
      text: `${CONFERENCE.theme} · ${CONFERENCE.dateLabel} at ${CONFERENCE.venue}. Register your couple.`,
      url: REGISTER_URL,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        // Cancelled, or unsupported — fall back to copying.
      }
    }
    void copyLink();
  }

  return (
    <section className="theme-fixed bg-navy-950 py-20 sm:py-24">
      <div className="container-page">
        <Reveal>
          <div className="mx-auto grid max-w-5xl items-center gap-10 rounded-3xl border border-white/10 bg-white/5 p-8 sm:p-12 lg:grid-cols-[auto_1fr] lg:gap-14">
            {/* QR */}
            <div className="mx-auto w-fit rounded-3xl bg-white p-5 shadow-2xl">
              <QRCodeSVG
                value={REGISTER_URL}
                size={204}
                level="Q"
                marginSize={0}
                bgColor="#ffffff"
                fgColor="#0c1930"
              />
              <p className="mt-3 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-navy-500">
                Scan to register
              </p>
            </div>

            {/* Copy */}
            <div className="text-center lg:text-left">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">
                Share it with your congregation
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Point a phone at this and you&apos;re registering in seconds
              </h2>
              <p className="mt-4 text-navy-300">
                Print it on the notice board, drop it in the church WhatsApp
                group, or put it on the screen at the end of a service.{" "}
                <span className="font-semibold text-white">
                  USD $100 secures a place
                </span>{" "}
                — the balance can follow.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link href="/register">
                  <Button variant="brand" size="lg">
                    Register now <ArrowRight className="size-4.5" />
                  </Button>
                </Link>
                {/* The three share actions are one group, so when the row is
                    too narrow they move to the next line together instead of
                    stranding Flyer on its own beneath Share. */}
                <div className="flex flex-wrap justify-center gap-3 lg:justify-start">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={copyLink}
                    className="border-white/25 bg-white/5 text-white hover:bg-white/10"
                  >
                    {copied ? (
                      <>
                        <Check className="size-4.5" /> Link copied
                      </>
                    ) : (
                      <>
                        <Copy className="size-4.5" /> Copy link
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={share}
                    className="border-white/25 bg-white/5 text-white hover:bg-white/10"
                  >
                    <Share2 className="size-4.5" /> Share
                  </Button>
                  <a href="/flyer-1080x1350.png" download>
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-white/25 bg-white/5 text-white hover:bg-white/10"
                    >
                      <Download className="size-4.5" /> Flyer
                    </Button>
                  </a>
                </div>
              </div>

              <p className="mt-5 font-mono text-sm text-navy-400">
                rci-couplesconference2027.com/register
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
