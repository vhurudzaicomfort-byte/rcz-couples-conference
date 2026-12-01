"use client";

import { QRCodeSVG } from "qrcode.react";
import { CONFERENCE } from "@/lib/conference";
import { ROLE_STYLES, type Credential } from "@/lib/credentials";

/**
 * A single lanyard insert, sized in millimetres so that what comes out of
 * the printer is physically correct rather than "roughly right".
 *
 * 95 × 135 mm fits the common A6-ish lanyard pouch with a little bleed, and
 * four tile onto one A4 sheet (see `.credential-sheet` in globals.css).
 */
export const LANYARD_MM = { w: 95, h: 135 } as const;

export function Lanyard({ credential }: { credential: Credential }) {
  const role = ROLE_STYLES[credential.role];
  const [firstName, ...rest] = credential.fullName.split(" ");
  const surname = rest.join(" ");

  return (
    <article
      className="credential-item relative flex flex-col overflow-hidden bg-white text-navy-900"
      style={{
        width: `${LANYARD_MM.w}mm`,
        height: `${LANYARD_MM.h}mm`,
        border: "0.3mm solid #D9E0EA",
        borderRadius: "3mm",
      }}
      aria-label={`Lanyard for ${credential.fullName}`}
    >
      {/* Punch hole for the lanyard clip */}
      <span
        aria-hidden
        style={{
          position: "absolute",
          top: "3.5mm",
          left: "50%",
          transform: "translateX(-50%)",
          width: "12mm",
          height: "3mm",
          borderRadius: "1.5mm",
          border: "0.3mm solid #C6D0DC",
          background: "#fff",
          zIndex: 2,
        }}
      />

      {/* Header */}
      <header
        style={{
          background: "#1A3459",
          color: "#fff",
          padding: "9mm 5mm 4mm",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontSize: "3.1mm",
            fontWeight: 800,
            letterSpacing: "0.02em",
            lineHeight: 1.2,
          }}
        >
          Reformed Church International
        </p>
        <p
          style={{
            marginTop: "1mm",
            fontSize: "2.3mm",
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.18em",
            color: "#9FD4EC",
          }}
        >
          Couples Conference {CONFERENCE.year}
        </p>
      </header>

      {/* Role band — readable across a room */}
      <div
        style={{
          background: role.band,
          color: role.ink,
          padding: "1.6mm 4mm",
          textAlign: "center",
          fontSize: "2.6mm",
          fontWeight: 800,
          textTransform: "uppercase",
          letterSpacing: "0.16em",
        }}
      >
        {role.label}
      </div>

      {/* Name */}
      <div style={{ padding: "4.5mm 5mm 0", textAlign: "center" }}>
        <p style={{ fontSize: "5.4mm", fontWeight: 800, lineHeight: 1.1 }}>
          {firstName}
        </p>
        {surname && (
          <p
            style={{
              fontSize: "4.1mm",
              fontWeight: 700,
              lineHeight: 1.15,
              color: "#44546B",
            }}
          >
            {surname}
          </p>
        )}
        <p
          style={{
            marginTop: "1.5mm",
            fontSize: "2.7mm",
            fontWeight: 600,
            color: "#6B7A90",
          }}
        >
          {credential.congregation}
        </p>
      </div>

      {/* QR */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "2mm",
        }}
      >
        <QRCodeSVG
          value={credential.payload}
          size={150}
          fgColor="#14203A"
          bgColor="#FFFFFF"
          level="M"
          marginSize={0}
          style={{ width: "38mm", height: "38mm" }}
        />
        <p
          style={{
            marginTop: "2mm",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "3.1mm",
            fontWeight: 700,
            letterSpacing: "0.12em",
            color: "#1A3459",
          }}
        >
          {credential.code}
        </p>
        {credential.dietary && credential.dietary !== "No restrictions" && (
          <p
            style={{
              marginTop: "1.5mm",
              fontSize: "2.4mm",
              fontWeight: 700,
              color: "#8A5A00",
              background: "#FFF4E2",
              borderRadius: "1mm",
              padding: "0.8mm 2mm",
            }}
          >
            {credential.dietary}
          </p>
        )}
      </div>

      {/* Footer */}
      <footer
        style={{
          borderTop: "0.3mm dashed #D9E0EA",
          padding: "2.6mm 4mm 3.4mm",
          textAlign: "center",
        }}
      >
        <p style={{ fontSize: "2.5mm", fontWeight: 700, color: "#1A3459" }}>
          {CONFERENCE.dateLabel}
        </p>
        <p style={{ fontSize: "2.3mm", color: "#6B7A90", marginTop: "0.6mm" }}>
          {CONFERENCE.venue}
        </p>
        <p
          style={{
            fontSize: "2.1mm",
            color: "#9AA7B8",
            marginTop: "1.2mm",
            fontStyle: "italic",
          }}
        >
          {CONFERENCE.theme}
        </p>
      </footer>
    </article>
  );
}
