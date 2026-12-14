"use client";

import { Seal } from "@/components/brand/logo";
import { CONFERENCE } from "@/lib/conference";

/**
 * A printable certificate of participation, one per person.
 *
 * Sized as landscape A4 (297 × 210 mm) so it prints at true scale on the
 * paper most churches have. The guilloche-style border is drawn in CSS and
 * SVG rather than placed as an image, so it stays crisp at any print DPI.
 */
export const CERTIFICATE_MM = { w: 297, h: 210 } as const;

export type CertificateProps = {
  recipient: string;
  /** Shown under the name, e.g. the couple they attended with. */
  partner?: string;
  congregation: string;
  /** Verification code tying the certificate back to a registration. */
  reference: string;
  issuedOn: string;
};

export function Certificate({
  recipient,
  partner,
  congregation,
  reference,
  issuedOn,
}: CertificateProps) {
  return (
    <article
      className="certificate credential-item relative bg-white"
      style={{
        width: `${CERTIFICATE_MM.w}mm`,
        height: `${CERTIFICATE_MM.h}mm`,
        padding: "12mm",
        color: "#14203A",
      }}
      aria-label={`Certificate of participation for ${recipient}`}
    >
      {/* Outer rule */}
      <div
        style={{
          position: "absolute",
          inset: "7mm",
          border: "0.8mm solid #1A3459",
          borderRadius: "2mm",
        }}
      />
      {/* Inner hairline */}
      <div
        style={{
          position: "absolute",
          inset: "9.5mm",
          border: "0.25mm solid #2FA0D0",
          borderRadius: "1.2mm",
        }}
      />

      {/* Corner flourishes */}
      {[
        { top: "7mm", left: "7mm", rotate: "0deg" },
        { top: "7mm", right: "7mm", rotate: "90deg" },
        { bottom: "7mm", right: "7mm", rotate: "180deg" },
        { bottom: "7mm", left: "7mm", rotate: "270deg" },
      ].map((pos, i) => (
        <svg
          key={i}
          viewBox="0 0 40 40"
          aria-hidden
          style={{
            position: "absolute",
            width: "16mm",
            height: "16mm",
            ...pos,
            transform: `rotate(${pos.rotate})`,
          }}
        >
          <path
            d="M2 2 L2 18 M2 2 L18 2 M6 6 L6 13 M6 6 L13 6"
            stroke="#F2A20C"
            strokeWidth="1.1"
            fill="none"
          />
        </svg>
      ))}

      <div
        style={{
          position: "relative",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "0 14mm",
        }}
      >
        <Seal size={58} />

        <p
          style={{
            marginTop: "3mm",
            fontSize: "3.4mm",
            fontWeight: 800,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#1A3459",
          }}
        >
          Reformed Church International
        </p>
        <p
          style={{
            marginTop: "1mm",
            fontSize: "2.6mm",
            fontWeight: 600,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#6B7A90",
          }}
        >
          Annual Couples Conference {CONFERENCE.year}
        </p>

        <h1
          style={{
            marginTop: "6mm",
            fontSize: "8.5mm",
            fontWeight: 800,
            letterSpacing: "0.04em",
            lineHeight: 1,
          }}
        >
          Certificate of Participation
        </h1>

        <p style={{ marginTop: "5mm", fontSize: "3.2mm", color: "#6B7A90" }}>
          This is to certify that
        </p>

        <p
          style={{
            marginTop: "2mm",
            fontSize: "11mm",
            fontWeight: 800,
            lineHeight: 1.05,
            color: "#1A3459",
            borderBottom: "0.4mm solid #E2E9F2",
            paddingBottom: "2.5mm",
            minWidth: "120mm",
          }}
        >
          {recipient}
        </p>

        {partner && (
          <p style={{ marginTop: "2mm", fontSize: "3mm", color: "#6B7A90" }}>
            attending with {partner}
          </p>
        )}

        <p
          style={{
            marginTop: "4mm",
            fontSize: "3.3mm",
            lineHeight: 1.6,
            maxWidth: "190mm",
            color: "#44546B",
          }}
        >
          of <strong style={{ color: "#1A3459" }}>{congregation}</strong> took
          full part in the {CONFERENCE.dayCount}-day conference held at{" "}
          {CONFERENCE.venue}, {CONFERENCE.venueRegion}, on{" "}
          {CONFERENCE.dateLabel}, under the theme
        </p>

        <p
          style={{
            marginTop: "2.5mm",
            fontSize: "4.6mm",
            fontWeight: 800,
            fontStyle: "italic",
            color: "#00803F",
          }}
        >
          &ldquo;{CONFERENCE.theme}&rdquo;
        </p>

        {/* Signatures */}
        <div
          style={{
            marginTop: "auto",
            paddingTop: "8mm",
            display: "flex",
            gap: "20mm",
            width: "100%",
            justifyContent: "center",
          }}
        >
          {["Conference Convener", "Treasurer Couple"].map((role) => (
            <div key={role} style={{ minWidth: "58mm" }}>
              <div
                style={{
                  borderTop: "0.3mm solid #1A3459",
                  paddingTop: "1.5mm",
                  fontSize: "2.6mm",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#44546B",
                }}
              >
                {role}
              </div>
            </div>
          ))}
        </div>

        <p
          style={{
            marginTop: "3mm",
            fontSize: "2.3mm",
            color: "#9AA7B8",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          {reference} &nbsp;·&nbsp; Issued {issuedOn} &nbsp;·&nbsp; Thy Will Be Done
        </p>
      </div>
    </article>
  );
}
