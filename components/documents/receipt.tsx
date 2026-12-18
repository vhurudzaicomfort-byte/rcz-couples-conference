"use client";

import {
  DocumentPage,
  PartyBlock,
  DOC_COLORS as C,
} from "@/components/documents/document-shell";
import { OfficialStamp } from "@/components/credentials/official-stamp";
import { CONFERENCE, PAYMENT_NOTE } from "@/lib/conference";

/**
 * A receipt for money actually received.
 *
 * Only ever issued against a payment the treasurer has verified — a receipt
 * for a payment still under review would be the church acknowledging money
 * it does not yet have.
 *
 * It carries the official stamp, because a receipt is the document people
 * keep and later produce as evidence.
 */

export type ReceiptProps = {
  number: string;
  receivedOn: string;
  receivedFrom: { name: string; lines: (string | null | undefined)[] };
  amountCents: number;
  method: string;
  /** What the payment was for. */
  towards: string;
  /** Registration or sponsor reference. */
  reference: string;
  /** Balance still outstanding after this payment, if any. */
  balanceCents?: number;
  receivedBy?: string;
};

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );

export function Receipt({
  number,
  receivedOn,
  receivedFrom,
  amountCents,
  method,
  towards,
  reference,
  balanceCents,
  receivedBy,
}: ReceiptProps) {
  const cleared = balanceCents !== undefined && balanceCents <= 0;

  return (
    <DocumentPage title="Receipt" reference={number}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "10mm" }}>
        <PartyBlock
          heading="Received from"
          lines={[receivedFrom.name, ...receivedFrom.lines]}
        />
        <div style={{ textAlign: "right", minWidth: "58mm" }}>
          <p style={{ marginTop: "1.2mm", fontSize: "3mm" }}>
            <span style={{ color: C.MUTED }}>Receipt number </span>
            <span style={{ fontWeight: 800 }}>{number}</span>
          </p>
          <p style={{ marginTop: "1.2mm", fontSize: "3mm" }}>
            <span style={{ color: C.MUTED }}>Received on </span>
            <span style={{ fontWeight: 600 }}>{receivedOn}</span>
          </p>
          <p style={{ marginTop: "1.2mm", fontSize: "3mm" }}>
            <span style={{ color: C.MUTED }}>Reference </span>
            <span
              style={{
                fontWeight: 600,
                fontFamily: "ui-monospace, Menlo, monospace",
              }}
            >
              {reference}
            </span>
          </p>
        </div>
      </div>

      {/* ---- The amount, stated once and large ---- */}
      <div
        style={{
          marginTop: "9mm",
          border: `0.5mm solid ${C.RULE}`,
          borderRadius: "2mm",
          padding: "6mm",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "6mm",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "2.5mm",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: C.MUTED,
            }}
          >
            Amount received
          </p>
          <p
            style={{
              marginTop: "1.5mm",
              fontSize: "11mm",
              fontWeight: 800,
              lineHeight: 1,
              color: C.RULE,
            }}
          >
            {money(amountCents)}
          </p>
          <p style={{ marginTop: "2mm", fontSize: "3mm", color: C.MUTED }}>
            by {method}
          </p>
        </div>
        <OfficialStamp size={30} color={C.RULE} opacity={0.85} />
      </div>

      <div style={{ marginTop: "8mm" }}>
        <p
          style={{
            fontSize: "2.5mm",
            fontWeight: 700,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: C.MUTED,
          }}
        >
          Towards
        </p>
        <p style={{ marginTop: "1.5mm", fontSize: "3.6mm", fontWeight: 600 }}>
          {towards}
        </p>
      </div>

      {balanceCents !== undefined ? (
        <div
          style={{
            marginTop: "7mm",
            padding: "4mm 5mm",
            borderRadius: "1.5mm",
            background: cleared ? "#EDF8F1" : "#FFF7E8",
            border: `0.2mm solid ${cleared ? "#BFE3CD" : "#F0DCB4"}`,
          }}
        >
          <p style={{ fontSize: "3.1mm", color: C.NAVY }}>
            {cleared ? (
              <>
                <strong>Paid in full.</strong> There is nothing further
                outstanding on this reference.
              </>
            ) : (
              <>
                <strong>Balance outstanding: {money(balanceCents)}.</strong>{" "}
                Please quote {reference} when you pay the remainder.
              </>
            )}
          </p>
        </div>
      ) : null}

      <p style={{ marginTop: "8mm", fontSize: "2.9mm", color: C.MUTED, lineHeight: 1.6 }}>
        Received with thanks for the {CONFERENCE.name} {CONFERENCE.edition},{" "}
        {CONFERENCE.dateLabel}, at {CONFERENCE.venue}, {CONFERENCE.venueRegion}.
        {" "}{PAYMENT_NOTE}
      </p>

      {receivedBy ? (
        <div style={{ marginTop: "12mm", maxWidth: "76mm" }}>
          {/* Blank above the rule: signed by hand, like the certificate. */}
          <div style={{ height: "10mm" }} />
          <div style={{ borderTop: `0.3mm solid ${C.RULE}`, paddingTop: "1.4mm" }}>
            <p style={{ fontSize: "2.9mm", fontWeight: 700 }}>{receivedBy}</p>
            <p
              style={{
                marginTop: "0.6mm",
                fontSize: "2.3mm",
                fontWeight: 600,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: C.MUTED,
              }}
            >
              For the conference treasury
            </p>
          </div>
        </div>
      ) : null}
    </DocumentPage>
  );
}
