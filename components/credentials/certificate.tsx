"use client";

import { Seal } from "@/components/brand/logo";
import { OfficialStamp } from "@/components/credentials/official-stamp";
import { CONFERENCE, LEADERSHIP } from "@/lib/conference";

/**
 * A printable certificate of attendance, one per person.
 *
 * Sized as landscape A4 (297 × 210 mm) so it prints at true scale on the
 * paper most churches have. The border and stamp are drawn in CSS and SVG
 * rather than placed as images, so they stay crisp at any print DPI.
 *
 * It certifies attendance and nothing more. A conference cannot vouch for
 * what anyone learned or became, so the wording does not pretend to — it
 * records that they were present, and prays over what follows.
 *
 * The stamp is printed. The signature rules are left blank: the chair and
 * secretary couples sign by hand, which is what makes a certificate theirs
 * rather than ours.
 */
export const CERTIFICATE_MM = { w: 297, h: 210 } as const;

const NAVY = "#14203A";
const RULE = "#1A3459";
const BLUE = "#0F87B2";
const GOLD = "#B2912F";
const MUTED = "#55677F";

const signatories = (() => {
  const find = (role: string) => LEADERSHIP.find((l) => l.role === role);
  return [find("Chair Couple"), find("Secretary Couple")].filter(
    (l): l is NonNullable<typeof l> => Boolean(l),
  );
})();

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
      className="certificate credential-item theme-fixed relative bg-white"
      style={{
        width: `${CERTIFICATE_MM.w}mm`,
        height: `${CERTIFICATE_MM.h}mm`,
        padding: "12mm",
        color: NAVY,
      }}
      aria-label={`Certificate of attendance for ${recipient}`}
    >
      {/* Outer rule */}
      <div
        style={{
          position: "absolute",
          inset: "7mm",
          border: `0.8mm solid ${RULE}`,
          borderRadius: "2mm",
        }}
      />
      {/* Inner hairline */}
      <div
        style={{
          position: "absolute",
          inset: "9.5mm",
          border: `0.25mm solid ${BLUE}`,
          borderRadius: "1.2mm",
        }}
      />

      {/* Corner flourishes */}
      {[
        { top: "11.5mm", left: "11.5mm", rotate: "0deg" },
        { top: "11.5mm", right: "11.5mm", rotate: "90deg" },
        { bottom: "11.5mm", right: "11.5mm", rotate: "180deg" },
        { bottom: "11.5mm", left: "11.5mm", rotate: "270deg" },
      ].map((pos, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          aria-hidden
          style={{
            position: "absolute",
            width: "12mm",
            height: "12mm",
            ...pos,
            transform: `rotate(${pos.rotate})`,
            transformOrigin: "center",
          }}
        >
          <path
            d="M2 2 L2 18 M2 2 L18 2 M6 6 L6 13 M6 6 L13 6"
            stroke={GOLD}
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
          textAlign: "center",
          padding: "2mm 16mm 0",
        }}
      >
        <Seal size={46} />

        <p
          style={{
            marginTop: "2mm",
            fontSize: "3.2mm",
            fontWeight: 800,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: RULE,
          }}
        >
          Reformed Church International
        </p>
        <p
          style={{
            marginTop: "0.8mm",
            fontSize: "2.4mm",
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: BLUE,
          }}
        >
          Annual Couples Conference {CONFERENCE.edition}
        </p>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
          }}
        >
        <h1
          style={{
            marginTop: "0",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "12mm",
            fontWeight: 600,
            letterSpacing: "0.01em",
            lineHeight: 1,
            color: RULE,
          }}
        >
          Certificate of Attendance
        </h1>

        <div
          style={{
            marginTop: "2.5mm",
            width: "46mm",
            height: "0.4mm",
            background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
          }}
        />

        <p
          style={{
            marginTop: "7mm",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "3.8mm",
            fontStyle: "italic",
            color: MUTED,
          }}
        >
          This is to certify that
        </p>

        <p
          style={{
            marginTop: "2.5mm",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "14mm",
            fontWeight: 600,
            lineHeight: 1.05,
            color: NAVY,
            paddingBottom: "2mm",
            minWidth: "150mm",
            borderBottom: `0.3mm solid #D8E2EE`,
          }}
        >
          {recipient}
        </p>

        {partner ? (
          <p
            style={{
              marginTop: "1.6mm",
              fontSize: "2.9mm",
              color: MUTED,
              fontStyle: "italic",
            }}
          >
            who attended together with {partner}
          </p>
        ) : null}

        <p
          style={{
            marginTop: "6mm",
            fontSize: "3.5mm",
            lineHeight: 1.7,
            maxWidth: "200mm",
            color: "#3C4F68",
          }}
        >
          of <strong style={{ color: RULE }}>{congregation}</strong> congregation
          was present at the {CONFERENCE.dayCount}-day Annual Couples
          Conference held at {CONFERENCE.venue}, {CONFERENCE.venueRegion}, from{" "}
          {CONFERENCE.dateLabel}, under the theme
        </p>

        <p
          style={{
            marginTop: "4mm",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "6mm",
            fontWeight: 600,
            fontStyle: "italic",
            color: BLUE,
          }}
        >
          &ldquo;{CONFERENCE.theme}&rdquo;
        </p>

        {/* The certificate records attendance; this line carries the intent
            behind it, which is the part the church actually cares about. */}
        <p
          style={{
            marginTop: "6mm",
            fontFamily: "var(--font-serif), Georgia, serif",
            fontSize: "3.2mm",
            fontStyle: "italic",
            lineHeight: 1.6,
            maxWidth: "185mm",
            color: MUTED,
          }}
        >
          Given with thanksgiving for their fellowship, and with the prayer
          that what was received here will be lived out at home.
        </p>

        </div>

        {/* ---- Signatures, with the stamp between them ---- */}
        <div
          style={{
            paddingTop: "2mm",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            gap: "14mm",
            width: "100%",
          }}
        >
          {signatories.map((person, i) => (
            <div key={person.role} style={{ flex: "0 0 78mm", order: i === 0 ? 0 : 2 }}>
              {/* Deliberately empty above the rule — signed by hand. */}
              <div style={{ height: "11mm" }} />
              <div
                style={{
                  borderTop: `0.3mm solid ${RULE}`,
                  paddingTop: "1.4mm",
                }}
              >
                <p style={{ fontSize: "2.9mm", fontWeight: 700, color: NAVY }}>
                  {person.name}
                </p>
                <p
                  style={{
                    marginTop: "0.6mm",
                    fontSize: "2.3mm",
                    fontWeight: 600,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: MUTED,
                  }}
                >
                  {person.role}
                </p>
              </div>
            </div>
          ))}

          <div style={{ order: 1, flex: "0 0 auto", paddingBottom: "2mm" }}>
            <OfficialStamp size={32} color={RULE} opacity={0.88} />
          </div>
        </div>

        <p
          style={{
            marginTop: "2.5mm",
            marginBottom: "1mm",
            fontSize: "2.2mm",
            color: "#8698AC",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          }}
        >
          {reference} &nbsp;·&nbsp; Issued {issuedOn} &nbsp;·&nbsp; Thy Will Be Done
        </p>
      </div>
    </article>
  );
}
