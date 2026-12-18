"use client";

import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Seal } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { CONFERENCE, SECRETARY_COUPLE, ENQUIRY_EMAIL } from "@/lib/conference";
import {
  SPONSOR_PACKAGES,
  COMPARE_ROWS,
  ITEMISED,
  SPONSOR_TERMS,
} from "@/lib/sponsorship";

/**
 * The sponsorship prospectus, built for paper.
 *
 * Rendered as A4 pages and printed by the browser rather than generated as a
 * PDF server-side. That keeps one source of truth — the same data the public
 * page reads — so the prospectus cannot quietly describe a package the site
 * no longer offers. It also means no PDF toolchain to keep alive for a
 * document the committee will revise more often than it is read.
 *
 * Everything outside the pages is marked print:hidden, so what reaches the
 * paper is only the prospectus.
 */

const NAVY = "#14203A";
const RULE = "#1A3459";
const BLUE = "#0F87B2";
const MUTED = "#55677F";
const HAIR = "#D8E2EE";

export default function ProspectusPage() {
  return (
    <div className="min-h-screen bg-navy-100 py-8 print:bg-white print:py-0">
      {/* Screen-only controls */}
      <div className="container-page mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/sponsor" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft className="size-4" /> Back to sponsorship
        </Link>
        <Button variant="brand" onClick={() => window.print()}>
          <Printer className="size-4" /> Save as PDF or print
        </Button>
      </div>

      <style>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          .sheet { break-after: page; }
          .sheet:last-child { break-after: auto; }
        }
      `}</style>

      <div className="mx-auto flex w-fit flex-col gap-8 print:gap-0">
        {/* ---------- Cover ---------- */}
        <Sheet>
          <Masthead />
          <div className="mt-[18mm]">
            <p
              style={{
                fontSize: "3mm",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: BLUE,
              }}
            >
              {CONFERENCE.host} · {CONFERENCE.edition}
            </p>
            <h1
              style={{
                marginTop: "4mm",
                fontSize: "16mm",
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: "-0.02em",
                color: RULE,
              }}
            >
              Sponsorship
              <br />
              opportunities
            </h1>
            <div
              style={{
                marginTop: "6mm",
                width: "40mm",
                height: "0.8mm",
                background: BLUE,
              }}
            />
            <p
              style={{
                marginTop: "8mm",
                maxWidth: "140mm",
                fontSize: "3.8mm",
                lineHeight: 1.65,
                color: MUTED,
              }}
            >
              Each year the Annual Couples Conference brings couples from
              congregations across the country together for three days of
              worship, teaching and fellowship. Sponsorship keeps it within
              reach of couples who would otherwise not be able to come, and
              puts your name in front of every one of them.
            </p>
          </div>

          <div style={{ marginTop: "auto" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "auto 1fr",
                gap: "2.5mm 8mm",
                fontSize: "3.4mm",
                paddingTop: "8mm",
                borderTop: `0.3mm solid ${HAIR}`,
              }}
            >
              <span style={{ color: MUTED }}>Dates</span>
              <span style={{ fontWeight: 700 }}>{CONFERENCE.dateLabel}</span>
              <span style={{ color: MUTED }}>Venue</span>
              <span style={{ fontWeight: 700 }}>
                {CONFERENCE.venue}, {CONFERENCE.venueRegion}
              </span>
              <span style={{ color: MUTED }}>Theme</span>
              <span style={{ fontWeight: 700 }}>{CONFERENCE.theme}</span>
              <span style={{ color: MUTED }}>Enquiries</span>
              <span style={{ fontWeight: 700 }}>{ENQUIRY_EMAIL}</span>
            </div>
          </div>
        </Sheet>

        {/* ---------- Packages, two per sheet ---------- */}
        {chunk(SPONSOR_PACKAGES, 2).map((group, i) => (
          <Sheet key={i}>
            <RunningHead title="Sponsorship packages" />
            <div style={{ display: "flex", flexDirection: "column", gap: "8mm" }}>
              {group.map((p) => (
                <PackageBlock key={p.id} pkg={p} />
              ))}
            </div>
          </Sheet>
        ))}

        {/* ---------- Comparison ---------- */}
        <Sheet>
          <RunningHead title="Compare side by side" />
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "2.5mm",
              tableLayout: "fixed",
            }}
          >
            <thead>
              <tr style={{ background: RULE, color: "#fff" }}>
                <th
                  style={{
                    padding: "2.5mm 2mm",
                    textAlign: "left",
                    width: "34%",
                    fontSize: "2.4mm",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Benefit
                </th>
                {SPONSOR_PACKAGES.map((p) => (
                  <th
                    key={p.id}
                    style={{
                      padding: "2.5mm 2mm",
                      textAlign: "left",
                      fontSize: "2.4mm",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARE_ROWS.map((row, i) => (
                <tr
                  key={row.label}
                  style={{
                    background: i % 2 ? "#F2F6FB" : "#fff",
                    borderBottom: `0.15mm solid ${HAIR}`,
                  }}
                >
                  <th
                    style={{
                      padding: "2mm",
                      textAlign: "left",
                      fontWeight: 700,
                      color: NAVY,
                      verticalAlign: "top",
                    }}
                  >
                    {row.label}
                  </th>
                  {SPONSOR_PACKAGES.map((p) => (
                    <td
                      key={p.id}
                      style={{
                        padding: "2mm",
                        verticalAlign: "top",
                        color: row.values[p.id] === "—" ? "#A9B8CB" : "#3C4F68",
                      }}
                    >
                      {row.values[p.id]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Sheet>

        {/* ---------- Itemised ---------- */}
        {chunk(ITEMISED, 3).map((group, i) => (
          <Sheet key={`it-${i}`}>
            <RunningHead title="Itemised sponsorship" />
            {i === 0 ? (
              <p
                style={{
                  marginTop: "-4mm",
                  marginBottom: "7mm",
                  fontSize: "3.2mm",
                  color: MUTED,
                  maxWidth: "150mm",
                  lineHeight: 1.6,
                }}
              >
                Sponsor a specific part of the conference. Each item can be
                taken on its own or added to a package. Amounts are being set
                by the committee.
              </p>
            ) : null}

            <div style={{ display: "flex", flexDirection: "column", gap: "7mm" }}>
              {group.map((g) => (
                <div key={g.id}>
                  <h3 style={{ fontSize: "4.4mm", fontWeight: 800, color: RULE }}>
                    {g.name}
                  </h3>
                  <p style={{ marginTop: "1mm", fontSize: "2.9mm", color: MUTED }}>
                    {g.blurb}
                  </p>
                  <table
                    style={{
                      width: "100%",
                      marginTop: "3mm",
                      borderCollapse: "collapse",
                      fontSize: "2.9mm",
                    }}
                  >
                    <tbody>
                      {g.items.map((item) => (
                        <tr key={item.name} style={{ borderTop: `0.15mm solid ${HAIR}` }}>
                          <td style={{ padding: "1.8mm 0", width: "28%", verticalAlign: "top" }}>
                            <span style={{ fontWeight: 700, color: NAVY }}>
                              {item.name}
                            </span>
                          </td>
                          <td style={{ padding: "1.8mm 0", color: MUTED, verticalAlign: "top" }}>
                            {item.detail}
                          </td>
                          <td
                            style={{
                              padding: "1.8mm 0",
                              width: "14mm",
                              textAlign: "right",
                              fontWeight: 700,
                              color: BLUE,
                              verticalAlign: "top",
                            }}
                          >
                            TBA
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </Sheet>
        ))}

        {/* ---------- Terms and contact ---------- */}
        <Sheet>
          <RunningHead title="Conditions and contact" />
          <ol style={{ display: "flex", flexDirection: "column", gap: "3mm" }}>
            {SPONSOR_TERMS.map((t, i) => (
              <li key={t} style={{ display: "flex", gap: "4mm", fontSize: "3.2mm" }}>
                <span style={{ fontWeight: 800, color: BLUE, minWidth: "6mm" }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ color: "#3C4F68", lineHeight: 1.6 }}>{t}</span>
              </li>
            ))}
          </ol>

          <div
            style={{
              marginTop: "12mm",
              padding: "7mm",
              borderRadius: "2mm",
              background: "#F2F6FB",
            }}
          >
            <h3 style={{ fontSize: "4.4mm", fontWeight: 800, color: RULE }}>
              To sponsor, or to ask a question
            </h3>
            <p style={{ marginTop: "2mm", fontSize: "3.2mm", color: "#3C4F68", lineHeight: 1.6 }}>
              Complete the sponsorship enquiry form at{" "}
              <strong style={{ color: NAVY }}>
                rci-couplesconference2027.com/sponsor
              </strong>
              , or write to{" "}
              <strong style={{ color: NAVY }}>{ENQUIRY_EMAIL}</strong>. A member
              of the executive will contact you.
            </p>
            <p style={{ marginTop: "4mm", fontSize: "3mm", color: MUTED }}>
              Sponsorship is handled by our Secretary Couple,{" "}
              {SECRETARY_COUPLE[0]?.name ?? "the Secretary Couple"}.
            </p>
          </div>

          <div style={{ marginTop: "auto", textAlign: "center" }}>
            <Seal size={44} />
            <p style={{ marginTop: "3mm", fontSize: "2.7mm", color: MUTED }}>
              {CONFERENCE.name} {CONFERENCE.edition} · {CONFERENCE.dateLabel} ·{" "}
              {CONFERENCE.venue}, {CONFERENCE.venueRegion}
            </p>
          </div>
        </Sheet>
      </div>
    </div>
  );
}

function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <section
      className="sheet theme-fixed bg-white shadow-soft print:shadow-none"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "18mm 16mm",
        color: NAVY,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {children}
    </section>
  );
}

function Masthead() {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: "4mm" }}>
      <Seal size={50} />
      <div>
        <p style={{ fontSize: "4.6mm", fontWeight: 800, lineHeight: 1.1 }}>
          Reformed Church International
        </p>
        <p
          style={{
            marginTop: "1mm",
            fontSize: "2.7mm",
            fontWeight: 600,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: BLUE,
          }}
        >
          Couples Conference {CONFERENCE.edition}
        </p>
      </div>
    </header>
  );
}

function RunningHead({ title }: { title: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        justifyContent: "space-between",
        borderBottom: `0.4mm solid ${RULE}`,
        paddingBottom: "3mm",
        marginBottom: "8mm",
      }}
    >
      <h2 style={{ fontSize: "6mm", fontWeight: 800, color: RULE }}>{title}</h2>
      <span style={{ fontSize: "2.6mm", color: MUTED }}>
        Couples Conference {CONFERENCE.edition}
      </span>
    </div>
  );
}

function PackageBlock({ pkg }: { pkg: (typeof SPONSOR_PACKAGES)[number] }) {
  return (
    <div style={{ breakInside: "avoid" }}>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "4mm",
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            background: RULE,
            color: "#fff",
            borderRadius: "1mm",
            padding: "1.2mm 3mm",
            fontSize: "2.8mm",
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          {pkg.name}
        </span>
        <span style={{ fontSize: "6mm", fontWeight: 800, color: RULE }}>
          {pkg.amount}
        </span>
        {pkg.limit ? (
          <span style={{ fontSize: "2.8mm", color: MUTED }}>{pkg.limit}</span>
        ) : null}
      </div>

      <p style={{ marginTop: "2mm", fontSize: "3.2mm", color: MUTED }}>
        {pkg.summary}
      </p>

      <ul style={{ marginTop: "3.5mm", display: "flex", flexDirection: "column", gap: "1.6mm" }}>
        {pkg.benefits.map((b) => (
          <li key={b} style={{ display: "flex", gap: "3mm", fontSize: "2.9mm" }}>
            <span style={{ color: BLUE, fontWeight: 800 }}>•</span>
            <span style={{ color: "#3C4F68", lineHeight: 1.5 }}>{b}</span>
          </li>
        ))}
      </ul>

      {pkg.choice ? (
        <div
          style={{
            marginTop: "3.5mm",
            padding: "4mm",
            borderRadius: "1.5mm",
            background: "#F2F6FB",
          }}
        >
          <p style={{ fontSize: "2.9mm", fontWeight: 800, color: NAVY }}>
            {pkg.choice.heading}
          </p>
          <ol style={{ marginTop: "2mm", display: "flex", flexDirection: "column", gap: "1.2mm" }}>
            {pkg.choice.options.map((o, n) => (
              <li key={o} style={{ display: "flex", gap: "2.5mm", fontSize: "2.8mm" }}>
                <span style={{ fontWeight: 800, color: BLUE }}>{n + 1}.</span>
                <span style={{ color: "#3C4F68" }}>{o}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <p
        style={{
          marginTop: "3mm",
          fontSize: "2.7mm",
          color: MUTED,
          lineHeight: 1.5,
        }}
      >
        <strong style={{ color: NAVY }}>Logo placement: </strong>
        {pkg.placements.join(" · ")}
      </p>
    </div>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
