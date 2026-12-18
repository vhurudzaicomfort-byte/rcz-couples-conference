"use client";

import {
  DocumentPage,
  PartyBlock,
  DOC_COLORS as C,
} from "@/components/documents/document-shell";
import { CONFERENCE } from "@/lib/conference";

/**
 * An invoice, for a couple's registration or for a sponsorship.
 *
 * Both bill for the same thing structurally — a named party owes an agreed
 * amount against a reference — so they share one component rather than
 * drifting apart into two that look almost the same.
 *
 * Amounts are passed in cents and formatted here, so no caller can round
 * money on the way in.
 */

export type InvoiceLine = {
  description: string;
  detail?: string;
  quantity?: number;
  unitCents: number;
};

export type InvoiceProps = {
  /** Invoice number, e.g. INV-RCI-2027-0004. */
  number: string;
  issuedOn: string;
  dueOn?: string;
  billTo: { name: string; lines: (string | null | undefined)[] };
  lines: InvoiceLine[];
  /** Already received against this invoice. */
  paidCents?: number;
  /** The reference the payer should quote. */
  reference: string;
  note?: string;
};

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );

export function Invoice({
  number,
  issuedOn,
  dueOn,
  billTo,
  lines,
  paidCents = 0,
  reference,
  note,
}: InvoiceProps) {
  const subtotal = lines.reduce(
    (sum, l) => sum + l.unitCents * (l.quantity ?? 1),
    0,
  );
  const due = Math.max(0, subtotal - paidCents);
  const settled = due === 0 && subtotal > 0;

  return (
    <DocumentPage
      title="Invoice"
      reference={number}
      paymentReference={reference}
      // Nothing left to pay means nothing to tell them about paying it.
      showBanking={!settled}
    >
      {/* ---- Parties ---- */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "10mm",
        }}
      >
        <PartyBlock heading="Billed to" lines={[billTo.name, ...billTo.lines]} />
        <div style={{ textAlign: "right", minWidth: "60mm" }}>
          <Row label="Invoice number" value={number} strong />
          <Row label="Issued" value={issuedOn} />
          {dueOn ? <Row label="Due" value={dueOn} /> : null}
          <Row label="Reference" value={reference} mono />
        </div>
      </div>

      {/* ---- Lines ---- */}
      <table
        style={{
          width: "100%",
          marginTop: "9mm",
          borderCollapse: "collapse",
          fontSize: "3.1mm",
        }}
      >
        <thead>
          <tr style={{ background: C.RULE, color: "#fff" }}>
            <Th align="left">Description</Th>
            <Th align="right" width="18mm">Qty</Th>
            <Th align="right" width="28mm">Unit</Th>
            <Th align="right" width="30mm">Amount</Th>
          </tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i} style={{ borderBottom: `0.2mm solid ${C.HAIR}` }}>
              <td style={{ padding: "3mm 2.5mm" }}>
                <span style={{ fontWeight: 600 }}>{l.description}</span>
                {l.detail ? (
                  <span
                    style={{
                      display: "block",
                      marginTop: "0.8mm",
                      fontSize: "2.7mm",
                      color: C.MUTED,
                    }}
                  >
                    {l.detail}
                  </span>
                ) : null}
              </td>
              <td style={{ padding: "3mm 2.5mm", textAlign: "right" }}>
                {l.quantity ?? 1}
              </td>
              <td style={{ padding: "3mm 2.5mm", textAlign: "right" }}>
                {money(l.unitCents)}
              </td>
              <td
                style={{
                  padding: "3mm 2.5mm",
                  textAlign: "right",
                  fontWeight: 600,
                }}
              >
                {money(l.unitCents * (l.quantity ?? 1))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ---- Totals ---- */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "5mm" }}>
        <div style={{ minWidth: "78mm" }}>
          <Total label="Subtotal" value={money(subtotal)} />
          {paidCents > 0 ? (
            <Total label="Received" value={`− ${money(paidCents)}`} />
          ) : null}
          <div
            style={{
              marginTop: "2mm",
              paddingTop: "2.5mm",
              borderTop: `0.5mm solid ${C.RULE}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
            }}
          >
            <span style={{ fontSize: "3.4mm", fontWeight: 800 }}>
              {settled ? "Paid in full" : "Amount due"}
            </span>
            <span
              style={{
                fontSize: "5.2mm",
                fontWeight: 800,
                color: settled ? "#1C7F43" : C.RULE,
              }}
            >
              {settled ? money(0) : money(due)}
            </span>
          </div>
        </div>
      </div>

      {note ? (
        <p style={{ marginTop: "7mm", fontSize: "2.9mm", color: C.MUTED, lineHeight: 1.6 }}>
          {note}
        </p>
      ) : null}

      <p style={{ marginTop: "5mm", fontSize: "2.9mm", color: C.MUTED, lineHeight: 1.6 }}>
        Issued for the {CONFERENCE.name} {CONFERENCE.edition}, {CONFERENCE.dateLabel},
        at {CONFERENCE.venue}, {CONFERENCE.venueRegion}.
      </p>
    </DocumentPage>
  );
}

function Th({
  children,
  align,
  width,
}: {
  children: React.ReactNode;
  align: "left" | "right";
  width?: string;
}) {
  return (
    <th
      style={{
        padding: "2.5mm",
        textAlign: align,
        width,
        fontSize: "2.5mm",
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      {children}
    </th>
  );
}

function Row({
  label,
  value,
  strong,
  mono,
}: {
  label: string;
  value: string;
  strong?: boolean;
  mono?: boolean;
}) {
  return (
    <p style={{ marginTop: "1.2mm", fontSize: "3mm" }}>
      <span style={{ color: C.MUTED }}>{label} </span>
      <span
        style={{
          fontWeight: strong ? 800 : 600,
          color: C.NAVY,
          fontFamily: mono ? "ui-monospace, Menlo, monospace" : undefined,
        }}
      >
        {value}
      </span>
    </p>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "1.2mm 0",
        fontSize: "3.1mm",
      }}
    >
      <span style={{ color: C.MUTED }}>{label}</span>
      <span style={{ fontWeight: 600 }}>{value}</span>
    </div>
  );
}
