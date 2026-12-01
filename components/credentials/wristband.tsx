"use client";

import { QRCodeSVG } from "qrcode.react";
import { CONFERENCE } from "@/lib/conference";
import { ROLE_STYLES, type Credential } from "@/lib/credentials";

/**
 * A Tyvek-style wristband strip.
 *
 * 245 × 25 mm is the common printable wristband size and fits across a
 * landscape A4 sheet. The identity repeats along the strip so it stays
 * readable whichever way the wrist is turned, and the QR sits at the
 * clasp end where a scanner can reach it without the wearer twisting.
 *
 * The tail is intentionally blank — that is the adhesive overlap zone.
 */
export const WRISTBAND_MM = { w: 245, h: 25 } as const;

export function Wristband({ credential }: { credential: Credential }) {
  const role = ROLE_STYLES[credential.role];

  return (
    <article
      className="credential-item relative flex items-stretch overflow-hidden bg-white"
      style={{
        width: `${WRISTBAND_MM.w}mm`,
        height: `${WRISTBAND_MM.h}mm`,
        border: "0.3mm solid #D9E0EA",
        borderRadius: "1.5mm",
      }}
      aria-label={`Wristband for ${credential.fullName}`}
    >
      {/* Role colour spine */}
      <div
        style={{
          width: "4mm",
          background: role.band,
          flexShrink: 0,
        }}
      />

      {/* QR block at the scan end */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "2mm",
          padding: "1.5mm 2.5mm",
          borderRight: "0.3mm dashed #D9E0EA",
          flexShrink: 0,
        }}
      >
        <QRCodeSVG
          value={credential.payload}
          size={80}
          fgColor="#14203A"
          bgColor="#FFFFFF"
          level="M"
          marginSize={0}
          style={{ width: "20mm", height: "20mm" }}
        />
        <div style={{ lineHeight: 1.25 }}>
          <p
            style={{
              fontSize: "2.5mm",
              fontWeight: 800,
              color: "#1A3459",
              whiteSpace: "nowrap",
            }}
          >
            {credential.fullName}
          </p>
          <p
            style={{
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: "2.4mm",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#44546B",
            }}
          >
            {credential.code}
          </p>
          <p
            style={{
              fontSize: "2.1mm",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.12em",
              color: role.band,
            }}
          >
            {role.label}
          </p>
        </div>
      </div>

      {/* Repeating identity run */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-evenly",
          gap: "3mm",
          padding: "0 3mm",
          overflow: "hidden",
          whiteSpace: "nowrap",
        }}
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: "2mm",
              fontSize: "2.4mm",
              color: "#44546B",
            }}
          >
            <strong style={{ color: "#1A3459", fontWeight: 800 }}>
              {credential.fullName}
            </strong>
            <span style={{ fontWeight: 600 }}>{credential.code}</span>
            <span style={{ color: "#9AA7B8" }}>
              RCI {CONFERENCE.year} &middot; {CONFERENCE.dateLabel}
            </span>
          </span>
        ))}
      </div>

      {/* Adhesive overlap tail — deliberately blank */}
      <div
        style={{
          width: "28mm",
          flexShrink: 0,
          borderLeft: "0.3mm dashed #D9E0EA",
          background:
            "repeating-linear-gradient(45deg,#F5F8FB,#F5F8FB 2mm,#FFFFFF 2mm,#FFFFFF 4mm)",
        }}
      />
    </article>
  );
}
