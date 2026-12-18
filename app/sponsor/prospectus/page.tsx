"use client";

import { Printer, ArrowLeft, Download } from "lucide-react";
import Link from "next/link";
import { Seal } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { CONFERENCE, SECRETARY_COUPLE, ENQUIRY_EMAIL } from "@/lib/conference";
import {
  SPONSOR_PACKAGES,
  COMPARE_ROWS,
  ITEMISED,
  SPONSOR_TERMS,
  TIER_LOOK,
} from "@/lib/sponsorship";

/**
 * The sponsorship prospectus, built for paper.
 *
 * Rendered as A4 sheets from the same data the public page reads, so the
 * prospectus cannot quietly describe a package the site no longer offers.
 * scripts/build-prospectus.mjs prints these sheets to public/prospectus.pdf,
 * which is what the download button serves — a real PDF file, with no PDF
 * toolchain to keep alive at runtime.
 *
 * Every sheet is theme-fixed. This is paper, and paper does not follow the
 * reader's dark mode.
 */

const INK = "#14203A";
const DEEP = "#0E1D33";
const RULE = "#1A3459";
const BLUE = "#0F87B2";
const MUTED = "#55677F";
const HAIR = "#D8E2EE";
const WASH = "#F2F6FB";

export default function ProspectusPage() {
  return (
    <div className="min-h-screen bg-navy-100 py-8 print:bg-white print:py-0">
      <div className="container-page mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link href="/sponsor" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft className="size-4" /> Back to sponsorship
        </Link>
        <div className="flex flex-wrap gap-3">
          <a href="/prospectus.pdf" download className={buttonVariants({ variant: "brand" })}>
            <Download className="size-4" /> Download PDF
          </a>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="size-4" /> Print
          </Button>
        </div>
      </div>

      <style>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          .sheet { break-after: page; }
          .sheet:last-child { break-after: auto; }
        }
      `}</style>

      <div className="mx-auto flex w-fit flex-col gap-8 print:gap-0">
        <Cover />
        <Why />
        {/* Diamond, Platinum and Gold carry enough to fill a sheet each.
            Silver and Bronze do not, and a half-empty page reads as a thin
            offer rather than a restrained one, so they share. */}
        {SPONSOR_PACKAGES.slice(0, 3).map((p, i) => (
          <PackageSheet key={p.id} pkg={p} index={i} />
        ))}
        <PairSheet
          pkgs={[SPONSOR_PACKAGES[3]!, SPONSOR_PACKAGES[4]!]}
          startIndex={3}
        />
        <CompareSheet />
        {chunk(ITEMISED, 3).map((g, i) => (
          <ItemisedSheet key={i} groups={g} first={i === 0} />
        ))}
        <BackCover />
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- sheets */

function Sheet({
  children,
  dark = false,
  pad = "18mm 16mm",
}: {
  children: React.ReactNode;
  dark?: boolean;
  pad?: string;
}) {
  return (
    <section
      className="sheet theme-fixed shadow-soft print:shadow-none"
      style={{
        width: "210mm",
        height: "297mm",
        padding: pad,
        color: dark ? "#fff" : INK,
        background: dark
          ? `linear-gradient(160deg, ${RULE} 0%, ${DEEP} 55%, #081425 100%)`
          : "#fff",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      {children}
    </section>
  );
}

function Cover() {
  return (
    <Sheet dark pad="0">
      {/* A quiet arc of brand colour, so the cover is not a flat rectangle. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/sponsorship/hall.webp"
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.26,
        }}
      />
      <div
        aria-hidden
        style={{
          position: "absolute",
          right: "-60mm",
          top: "-70mm",
          width: "190mm",
          height: "190mm",
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 35% 35%, rgba(18,154,201,.38), rgba(18,154,201,0) 68%)",
        }}
      />
      {/* The five metals, as a rule along the foot of the cover. */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: "3mm",
          background: `linear-gradient(90deg, ${TIER_LOOK.diamond.edge}, ${TIER_LOOK.platinum.edge}, ${TIER_LOOK.gold.edge}, ${TIER_LOOK.silver.edge}, ${TIER_LOOK.bronze.edge})`,
        }}
      />

      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "20mm 18mm 18mm",
        }}
      >
        <header style={{ display: "flex", alignItems: "center", gap: "4mm" }}>
          <Seal size={52} />
          <div>
            <p style={{ fontSize: "4.4mm", fontWeight: 800, lineHeight: 1.1 }}>
              Reformed Church International
            </p>
            <p
              style={{
                marginTop: "1mm",
                fontSize: "2.6mm",
                fontWeight: 600,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "#7ec7e6",
              }}
            >
              Annual Couples Conference {CONFERENCE.edition}
            </p>
          </div>
        </header>

        <div style={{ marginTop: "auto", paddingBottom: "6mm" }}>
          <p
            style={{
              fontSize: "3mm",
              fontWeight: 700,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#7ec7e6",
            }}
          >
            Partner with us
          </p>
          <h1
            style={{
              marginTop: "5mm",
              fontSize: "19mm",
              fontWeight: 800,
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
            }}
          >
            Sponsorship
            <br />
            opportunities
          </h1>
          <p
            style={{
              marginTop: "8mm",
              maxWidth: "130mm",
              fontSize: "3.9mm",
              lineHeight: 1.65,
              color: "#c3d3e6",
            }}
          >
            Five packages and more than forty itemised opportunities, from the
            lanyard around every delegate&rsquo;s neck to the water on their
            table. Choose the part of the conference closest to what you do.
          </p>

          <div
            style={{
              marginTop: "11mm",
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: "2.5mm",
            }}
          >
            {SPONSOR_PACKAGES.map((p) => (
              <div key={p.id}>
                <div
                  style={{
                    height: "1.4mm",
                    borderRadius: "1mm",
                    background: TIER_LOOK[p.id].rail,
                  }}
                />
                <p
                  style={{
                    marginTop: "2.5mm",
                    fontSize: "2.5mm",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    color: "#c3d3e6",
                  }}
                >
                  {p.name}
                </p>
                <p style={{ marginTop: "0.8mm", fontSize: "4.4mm", fontWeight: 800 }}>
                  {p.amount}
                </p>
              </div>
            ))}
          </div>
        </div>

        <footer
          style={{
            borderTop: "0.3mm solid rgba(255,255,255,.18)",
            paddingTop: "5mm",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "2.9mm",
            color: "#c3d3e6",
          }}
        >
          <span>
            {CONFERENCE.dateLabel} · {CONFERENCE.venue}, {CONFERENCE.venueRegion}
          </span>
          <span>{ENQUIRY_EMAIL}</span>
        </footer>
      </div>
    </Sheet>
  );
}

function Why() {
  return (
    <Sheet>
      <RunningHead n="01" title="Why sponsor" />
      <p
        style={{
          fontSize: "5.4mm",
          lineHeight: 1.45,
          fontWeight: 600,
          color: RULE,
          maxWidth: "150mm",
        }}
      >
        Three days. Hundreds of couples. One room where your name sits beside
        something that matters to them.
      </p>

      <p style={{ marginTop: "7mm", fontSize: "3.4mm", lineHeight: 1.75, color: "#3C4F68" }}>
        The Annual Couples Conference brings couples from congregations across
        the country together for worship, teaching and fellowship under the
        theme <strong style={{ color: INK }}>&ldquo;{CONFERENCE.theme}&rdquo;</strong>.
        For many of them it is the one weekend in the year set aside entirely
        for their marriage.
      </p>
      <p style={{ marginTop: "4mm", fontSize: "3.4mm", lineHeight: 1.75, color: "#3C4F68" }}>
        Sponsorship does two things at once. It puts your name in front of
        every couple who attends &mdash; on the lanyard they wear for three
        days, the programme they carry, the screen behind every session. And
        it keeps the conference within reach of couples who would otherwise
        not be able to come at all.
      </p>

      <div
        style={{
          marginTop: "10mm",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "5mm",
        }}
      >
        {[
          { k: "Three days", v: "of worship, teaching and fellowship" },
          { k: "Every couple", v: "receives a delegate pack and a certificate" },
          { k: "Forty-plus", v: "itemised opportunities, from water to lighting" },
          { k: "An awards evening", v: "closing the conference" },
        ].map((s) => (
          <div
            key={s.k}
            style={{ background: WASH, borderRadius: "2mm", padding: "5mm" }}
          >
            <p style={{ fontSize: "5.4mm", fontWeight: 800, color: RULE }}>{s.k}</p>
            <p style={{ marginTop: "1.5mm", fontSize: "3mm", color: MUTED, lineHeight: 1.5 }}>
              {s.v}
            </p>
          </div>
        ))}
      </div>

      <div
        style={{
          marginTop: "auto",
          borderLeft: `1mm solid ${BLUE}`,
          paddingLeft: "6mm",
        }}
      >
        <p style={{ fontSize: "3.2mm", lineHeight: 1.7, color: "#3C4F68" }}>
          Amounts for {CONFERENCE.edition} are being set by the committee, so
          every figure in this document reads{" "}
          <strong style={{ color: INK }}>TBA</strong>. The benefits are not
          provisional &mdash; what follows is exactly what a partnership
          includes. The only open question is the cost, and that is a
          conversation.
        </p>
      </div>
    </Sheet>
  );
}

function PackageSheet({
  pkg,
  index,
}: {
  pkg: (typeof SPONSOR_PACKAGES)[number];
  index: number;
}) {
  const look = TIER_LOOK[pkg.id];
  return (
    <Sheet pad="0">
      {/* Metal band across the head of the sheet. */}
      <div style={{ height: "6mm", background: look.rail }} />

      {/* Plain img rather than next/image: this page is printed, and the
          optimiser's lazy loading can leave a blank frame in the PDF. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={pkg.image}
        alt=""
        style={{ width: "100%", height: "62mm", objectFit: "cover", display: "block" }}
      />

      <div
        style={{
          padding: "10mm 16mm 16mm",
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "6mm",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "2.7mm",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: MUTED,
              }}
            >
              Package {String(index + 1).padStart(2, "0")}
            </p>
            <h2
              style={{
                marginTop: "2mm",
                fontSize: "14mm",
                fontWeight: 800,
                lineHeight: 1,
                letterSpacing: "-0.02em",
                color: RULE,
              }}
            >
              {pkg.name}
            </h2>
            {pkg.limit ? (
              <p style={{ marginTop: "2.5mm", fontSize: "3mm", color: BLUE, fontWeight: 600 }}>
                {pkg.limit}
              </p>
            ) : null}
          </div>

          <div
            style={{
              background: look.fill,
              color: look.text,
              borderRadius: "2mm",
              padding: "4mm 6mm",
              textAlign: "center",
              minWidth: "34mm",
            }}
          >
            <p
              style={{
                fontSize: "2.3mm",
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                opacity: 0.75,
              }}
            >
              Amount
            </p>
            <p style={{ marginTop: "1mm", fontSize: "7mm", fontWeight: 800, lineHeight: 1 }}>
              {pkg.amount}
            </p>
          </div>
        </div>

        <p style={{ marginTop: "5mm", fontSize: "3.6mm", color: MUTED, maxWidth: "140mm" }}>
          {pkg.summary}
        </p>

        <h3
          style={{
            marginTop: "9mm",
            fontSize: "3mm",
            fontWeight: 700,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: MUTED,
          }}
        >
          What it includes
        </h3>
        <ul style={{ marginTop: "4mm", display: "flex", flexDirection: "column", gap: "2.6mm" }}>
          {pkg.benefits.map((b) => (
            <li key={b} style={{ display: "flex", gap: "3.5mm", fontSize: "3.1mm" }}>
              <span
                style={{
                  marginTop: "1.4mm",
                  width: "1.8mm",
                  height: "1.8mm",
                  borderRadius: "50%",
                  background: look.edge,
                  flexShrink: 0,
                }}
              />
              <span style={{ color: "#3C4F68", lineHeight: 1.55 }}>{b}</span>
            </li>
          ))}
        </ul>

        {pkg.choice ? (
          <div style={{ marginTop: "7mm", background: WASH, borderRadius: "2mm", padding: "5mm" }}>
            <p style={{ fontSize: "3.1mm", fontWeight: 800, color: INK }}>
              {pkg.choice.heading}
            </p>
            <ol style={{ marginTop: "3mm", display: "grid", gap: "2mm" }}>
              {pkg.choice.options.map((o, n) => (
                <li key={o} style={{ display: "flex", gap: "3mm", fontSize: "3mm" }}>
                  <span style={{ fontWeight: 800, color: BLUE, minWidth: "5mm" }}>
                    {n + 1}.
                  </span>
                  <span style={{ color: "#3C4F68", lineHeight: 1.5 }}>{o}</span>
                </li>
              ))}
            </ol>
            <p style={{ marginTop: "3mm", fontSize: "2.7mm", color: MUTED }}>
              The conference sources and brands the item; artwork comes to you
              for sign-off first.
            </p>
          </div>
        ) : null}

        <div style={{ marginTop: "auto", paddingTop: "8mm", borderTop: `0.3mm solid ${HAIR}` }}>
          <p
            style={{
              fontSize: "2.8mm",
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            Your logo appears on
          </p>
          <div
            style={{
              marginTop: "3mm",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1.6mm 6mm",
            }}
          >
            {pkg.placements.map((pl) => (
              <p key={pl} style={{ fontSize: "2.8mm", color: "#3C4F68", lineHeight: 1.45 }}>
                {pl}
              </p>
            ))}
          </div>
        </div>
      </div>
    </Sheet>
  );
}

function PairSheet({
  pkgs,
  startIndex,
}: {
  pkgs: (typeof SPONSOR_PACKAGES)[number][];
  startIndex: number;
}) {
  return (
    <Sheet pad="0">
      <div style={{ display: "flex", height: "6mm" }}>
        {pkgs.map((p) => (
          <div key={p.id} style={{ flex: 1, background: TIER_LOOK[p.id].rail }} />
        ))}
      </div>

      {/* One band, split between the two tiers sharing this sheet. */}
      <div style={{ display: "flex", height: "46mm" }}>
        {pkgs.map((p) => (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={p.id}
            src={p.image}
            alt=""
            style={{ flex: 1, width: "50%", height: "46mm", objectFit: "cover", display: "block" }}
          />
        ))}
      </div>

      <div style={{ padding: "10mm 16mm 16mm", display: "flex", flexDirection: "column", flex: 1, gap: "10mm" }}>
        {pkgs.map((pkg, i) => {
          const look = TIER_LOOK[pkg.id];
          return (
            <div key={pkg.id} style={{ flex: 1, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "6mm" }}>
                <div>
                  <p style={{ fontSize: "2.7mm", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase", color: MUTED }}>
                    Package {String(startIndex + i + 1).padStart(2, "0")}
                  </p>
                  <h2 style={{ marginTop: "2mm", fontSize: "11mm", fontWeight: 800, lineHeight: 1, letterSpacing: "-0.02em", color: RULE }}>
                    {pkg.name}
                  </h2>
                </div>
                <div
                  style={{
                    background: look.fill,
                    color: look.text,
                    borderRadius: "2mm",
                    padding: "3mm 5mm",
                    textAlign: "center",
                    minWidth: "30mm",
                  }}
                >
                  <p style={{ fontSize: "2.2mm", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", opacity: 0.75 }}>
                    Amount
                  </p>
                  <p style={{ marginTop: "0.8mm", fontSize: "6mm", fontWeight: 800, lineHeight: 1 }}>
                    {pkg.amount}
                  </p>
                </div>
              </div>

              <p style={{ marginTop: "3.5mm", fontSize: "3.4mm", color: MUTED, maxWidth: "140mm" }}>
                {pkg.summary}
              </p>

              <div style={{ marginTop: "6mm", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8mm" }}>
                <div>
                  <h3 style={{ fontSize: "2.8mm", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: MUTED }}>
                    What it includes
                  </h3>
                  <ul style={{ marginTop: "3mm", display: "flex", flexDirection: "column", gap: "2.2mm" }}>
                    {pkg.benefits.map((b) => (
                      <li key={b} style={{ display: "flex", gap: "3mm", fontSize: "3mm" }}>
                        <span style={{ marginTop: "1.3mm", width: "1.6mm", height: "1.6mm", borderRadius: "50%", background: look.edge, flexShrink: 0 }} />
                        <span style={{ color: "#3C4F68", lineHeight: 1.5 }}>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 style={{ fontSize: "2.8mm", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: MUTED }}>
                    Your logo appears on
                  </h3>
                  <ul style={{ marginTop: "3mm", display: "flex", flexDirection: "column", gap: "1.6mm" }}>
                    {pkg.placements.map((pl) => (
                      <li key={pl} style={{ fontSize: "2.8mm", color: "#3C4F68", lineHeight: 1.45 }}>
                        {pl}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {i === 0 ? (
                <div style={{ marginTop: "auto", paddingTop: "10mm" }}>
                  <div style={{ height: "0.3mm", background: HAIR }} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

function CompareSheet() {
  return (
    <Sheet>
      <RunningHead n="02" title="Compare side by side" />
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "2.4mm",
          tableLayout: "fixed",
        }}
      >
        <thead>
          <tr>
            <th style={{ padding: "0 2mm 3mm", textAlign: "left", width: "30%" }} />
            {SPONSOR_PACKAGES.map((p) => (
              <th key={p.id} style={{ padding: "0 1.5mm 3mm", textAlign: "center" }}>
                <span
                  style={{
                    display: "block",
                    background: TIER_LOOK[p.id].fill,
                    color: TIER_LOOK[p.id].text,
                    borderRadius: "1.2mm",
                    padding: "1.8mm 1mm",
                    fontSize: "2.5mm",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  {p.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map((row, i) => (
            <tr key={row.label} style={{ background: i % 2 ? WASH : "#fff" }}>
              <th
                style={{
                  padding: "2.2mm",
                  textAlign: "left",
                  fontWeight: 700,
                  color: INK,
                  verticalAlign: "top",
                  borderBottom: `0.15mm solid ${HAIR}`,
                }}
              >
                {row.label}
              </th>
              {SPONSOR_PACKAGES.map((p) => (
                <td
                  key={p.id}
                  style={{
                    padding: "2.2mm 1.5mm",
                    verticalAlign: "top",
                    textAlign: "center",
                    color: row.values[p.id] === "—" ? "#B6C3D2" : "#3C4F68",
                    borderBottom: `0.15mm solid ${HAIR}`,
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
  );
}

function ItemisedSheet({
  groups,
  first,
}: {
  groups: (typeof ITEMISED)[number][];
  first: boolean;
}) {
  return (
    <Sheet>
      <RunningHead n="03" title="Itemised sponsorship" />
      {first ? (
        <p
          style={{
            marginTop: "-5mm",
            marginBottom: "7mm",
            fontSize: "3.2mm",
            color: MUTED,
            maxWidth: "150mm",
            lineHeight: 1.6,
          }}
        >
          Sponsor one part of the conference. Each item can be taken on its own
          or added to a package, and every amount is being set by the
          committee.
        </p>
      ) : null}

      <div style={{ display: "flex", flexDirection: "column", gap: "6mm" }}>
        {groups.map((g) => (
          <div key={g.id} style={{ breakInside: "avoid" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "3mm" }}>
              <span
                style={{
                  width: "2.5mm",
                  height: "2.5mm",
                  borderRadius: "0.5mm",
                  background: BLUE,
                }}
              />
              <h3 style={{ fontSize: "4.2mm", fontWeight: 800, color: RULE }}>
                {g.name}
              </h3>
            </div>
            <p style={{ marginTop: "1mm", marginLeft: "5.5mm", fontSize: "2.8mm", color: MUTED }}>
              {g.blurb}
            </p>
            <table
              style={{
                width: "100%",
                marginTop: "2.5mm",
                borderCollapse: "collapse",
                fontSize: "2.8mm",
              }}
            >
              <tbody>
                {g.items.map((item) => (
                  <tr key={item.name} style={{ borderTop: `0.15mm solid ${HAIR}` }}>
                    <td style={{ padding: "1.6mm 0", width: "30%", verticalAlign: "top" }}>
                      <span style={{ fontWeight: 700, color: INK }}>{item.name}</span>
                    </td>
                    <td
                      style={{
                        padding: "1.6mm 2mm",
                        color: MUTED,
                        verticalAlign: "top",
                        lineHeight: 1.45,
                      }}
                    >
                      {item.detail}
                    </td>
                    <td
                      style={{
                        padding: "1.6mm 0",
                        width: "13mm",
                        textAlign: "right",
                        fontWeight: 800,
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
  );
}

function BackCover() {
  return (
    <Sheet dark pad="0">
      <div
        aria-hidden
        style={{
          position: "absolute",
          left: "-50mm",
          bottom: "-70mm",
          width: "180mm",
          height: "180mm",
          borderRadius: "50%",
          background:
            "radial-gradient(circle at 60% 40%, rgba(18,154,201,.32), rgba(18,154,201,0) 68%)",
        }}
      />
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "20mm 18mm",
        }}
      >
        <p
          style={{
            fontSize: "3mm",
            fontWeight: 700,
            letterSpacing: "0.26em",
            textTransform: "uppercase",
            color: "#7ec7e6",
          }}
        >
          Conditions
        </p>
        <ol style={{ marginTop: "6mm", display: "flex", flexDirection: "column", gap: "3.5mm" }}>
          {SPONSOR_TERMS.map((t, i) => (
            <li key={t} style={{ display: "flex", gap: "4mm", fontSize: "3.1mm" }}>
              <span style={{ fontWeight: 800, color: "#7ec7e6", minWidth: "6mm" }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span style={{ color: "#c3d3e6", lineHeight: 1.6 }}>{t}</span>
            </li>
          ))}
        </ol>

        <div
          style={{
            marginTop: "14mm",
            borderRadius: "3mm",
            background: "rgba(255,255,255,.07)",
            border: "0.3mm solid rgba(255,255,255,.16)",
            padding: "8mm",
          }}
        >
          <h3 style={{ fontSize: "6mm", fontWeight: 800 }}>To sponsor, or to ask</h3>
          <p style={{ marginTop: "3mm", fontSize: "3.2mm", lineHeight: 1.7, color: "#c3d3e6" }}>
            Complete the enquiry form at{" "}
            <strong style={{ color: "#fff" }}>
              rci-couplesconference2027.com/sponsor
            </strong>
            , or write to <strong style={{ color: "#fff" }}>{ENQUIRY_EMAIL}</strong>. A
            member of the executive will contact you.
          </p>
          <p style={{ marginTop: "4mm", fontSize: "3mm", color: "#9fb4cd" }}>
            Sponsorship is handled by our Secretary Couple
            {SECRETARY_COUPLE[0]?.name ? `, ${SECRETARY_COUPLE[0].name}` : ""}.
          </p>
        </div>

        <div style={{ marginTop: "auto", textAlign: "center" }}>
          <Seal size={46} />
          <p style={{ marginTop: "4mm", fontSize: "3.4mm", fontWeight: 700 }}>
            {CONFERENCE.name} {CONFERENCE.edition}
          </p>
          <p style={{ marginTop: "1.5mm", fontSize: "2.8mm", color: "#9fb4cd" }}>
            {CONFERENCE.dateLabel} · {CONFERENCE.venue}, {CONFERENCE.venueRegion}
          </p>
          <p style={{ marginTop: "3mm", fontSize: "2.6mm", color: "#7f93ac" }}>
            &ldquo;{CONFERENCE.theme}&rdquo;
          </p>
        </div>
      </div>
    </Sheet>
  );
}

function RunningHead({ n, title }: { n: string; title: string }) {
  return (
    <div style={{ marginBottom: "9mm" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "4mm" }}>
          <span style={{ fontSize: "3.4mm", fontWeight: 800, color: BLUE }}>{n}</span>
          <h2
            style={{
              fontSize: "7mm",
              fontWeight: 800,
              color: RULE,
              letterSpacing: "-0.01em",
            }}
          >
            {title}
          </h2>
        </div>
        <span style={{ fontSize: "2.6mm", color: MUTED }}>
          Couples Conference {CONFERENCE.edition}
        </span>
      </div>
      <div style={{ marginTop: "3mm", height: "0.5mm", background: RULE }} />
    </div>
  );
}

function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
