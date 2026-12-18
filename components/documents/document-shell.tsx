import { Fragment } from "react";

import { Seal } from "@/components/brand/logo";
import { CONFERENCE, PAYMENT_METHODS, PAYMENT_NOTE } from "@/lib/conference";

/**
 * The shared frame for printed documents — invoices and receipts.
 *
 * The header matches the one on the Excel reports: church on the left,
 * document name on the right, on one line. It is composed from type rather
 * than placed as an image, so it prints as vector text at the printer's own
 * resolution instead of a raster at ours.
 *
 * A4 portrait at true scale, because these get printed on the paper a church
 * office actually has.
 */
export const DOC_MM = { w: 210, h: 297 } as const;

const NAVY = "#14203A";
const RULE = "#1A3459";
const BLUE = "#0F87B2";
const MUTED = "#55677F";
const HAIR = "#D8E2EE";

export function DocumentHeader({ title }: { title: string }) {
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "8mm",
        borderBottom: `0.5mm solid ${RULE}`,
        paddingBottom: "4mm",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "4mm" }}>
        <Seal size={48} />
        <div>
          <p
            style={{
              fontSize: "4.6mm",
              fontWeight: 800,
              lineHeight: 1.1,
              color: NAVY,
              letterSpacing: "-0.01em",
            }}
          >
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
      </div>

      <p
        style={{
          fontSize: "7mm",
          fontWeight: 800,
          letterSpacing: "0.02em",
          color: RULE,
          textAlign: "right",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </p>
    </header>
  );
}

export function DocumentFooter({
  reference,
  paymentReference,
  showBanking = false,
}: {
  /** The document's own number, printed in the footer. */
  reference: string;
  /**
   * What the payer should quote at the bank. This is the registration or
   * sponsor reference, never the invoice number — a treasurer reconciles
   * bank lines against the registration, and quoting the invoice number
   * would strand the payment against nothing.
   */
  paymentReference?: string;
  showBanking?: boolean;
}) {
  const bank = PAYMENT_METHODS.find((m) => m.value === "bank-transfer");

  return (
    <footer style={{ marginTop: "auto", paddingTop: "6mm" }}>
      {showBanking && bank && bank.details.length > 0 ? (
        <div
          style={{
            border: `0.25mm solid ${HAIR}`,
            borderRadius: "1.5mm",
            padding: "4mm",
            marginBottom: "5mm",
          }}
        >
          <p
            style={{
              fontSize: "2.6mm",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: MUTED,
            }}
          >
            How to pay
          </p>
          <div
            style={{
              marginTop: "2.5mm",
              display: "grid",
              gridTemplateColumns: "auto 1fr",
              gap: "1.5mm 5mm",
              fontSize: "3mm",
              color: NAVY,
            }}
          >
            {bank.details.map((f) => (
              <Fragment key={f.label}>
                <span style={{ color: MUTED }}>{f.label}</span>
                <span style={{ fontWeight: 700 }}>{f.value}</span>
              </Fragment>
            ))}
          </div>
          <p style={{ marginTop: "3mm", fontSize: "2.7mm", color: MUTED }}>
            Please quote{" "}
            <strong style={{ color: NAVY }}>{paymentReference ?? reference}</strong> as
            the payment reference, and send your proof of payment through the
            couple portal. {PAYMENT_NOTE}
          </p>
        </div>
      ) : null}

      <div
        style={{
          borderTop: `0.25mm solid ${HAIR}`,
          paddingTop: "3mm",
          display: "flex",
          justifyContent: "space-between",
          fontSize: "2.5mm",
          color: "#8698AC",
        }}
      >
        <span>
          {CONFERENCE.name} {CONFERENCE.edition} · {CONFERENCE.dateLabel} ·{" "}
          {CONFERENCE.venue}, {CONFERENCE.venueRegion}
        </span>
        <span style={{ fontFamily: "ui-monospace, Menlo, monospace", whiteSpace: "nowrap" }}>
          {reference}
        </span>
      </div>
    </footer>
  );
}

export function DocumentPage({
  title,
  reference,
  paymentReference,
  showBanking,
  children,
}: {
  title: string;
  reference: string;
  paymentReference?: string;
  showBanking?: boolean;
  children: React.ReactNode;
}) {
  return (
    <article
      className="document-page credential-item theme-fixed bg-white"
      style={{
        width: `${DOC_MM.w}mm`,
        minHeight: `${DOC_MM.h}mm`,
        padding: "14mm",
        color: NAVY,
        display: "flex",
        flexDirection: "column",
        fontSize: "3.2mm",
      }}
    >
      <DocumentHeader title={title} />
      <div style={{ paddingTop: "7mm", flex: 1 }}>{children}</div>
      <DocumentFooter
        reference={reference}
        paymentReference={paymentReference}
        showBanking={showBanking}
      />
    </article>
  );
}

/** A labelled block of detail — who the document is for, and when. */
export function PartyBlock({
  heading,
  lines,
  align = "left",
}: {
  heading: string;
  lines: (string | null | undefined)[];
  align?: "left" | "right";
}) {
  return (
    <div style={{ textAlign: align }}>
      <p
        style={{
          fontSize: "2.5mm",
          fontWeight: 700,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: MUTED,
        }}
      >
        {heading}
      </p>
      {lines
        .filter((l): l is string => Boolean(l && l.trim()))
        .map((line, i) => (
          <p
            key={i}
            style={{
              marginTop: i === 0 ? "1.8mm" : "0.8mm",
              fontSize: i === 0 ? "3.6mm" : "3mm",
              fontWeight: i === 0 ? 700 : 400,
              color: i === 0 ? NAVY : MUTED,
            }}
          >
            {line}
          </p>
        ))}
    </div>
  );
}

export const DOC_COLORS = { NAVY, RULE, BLUE, MUTED, HAIR } as const;
