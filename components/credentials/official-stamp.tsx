import { CONFERENCE } from "@/lib/conference";

/**
 * The conference's official stamp.
 *
 * Drawn as SVG rather than placed as an image so it stays crisp at any print
 * DPI and prints as true ink rather than a screenshot of ink. It is tilted a
 * few degrees and drawn in a single flat colour, which is what a real rubber
 * stamp looks like on paper — a perfectly level, perfectly opaque mark reads
 * as a sticker.
 *
 * It is prepopulated: the certificate carries the stamp, and the chair couple
 * sign by hand on the rules beside it.
 */
export function OfficialStamp({
  size = 34,
  color = "#1A3459",
  opacity = 0.9,
}: {
  /** Millimetres — this is a print component. */
  size?: number;
  color?: string;
  opacity?: number;
}) {
  const id = "stamp-ring";

  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      style={{
        width: `${size}mm`,
        height: `${size}mm`,
        transform: "rotate(-7deg)",
        opacity,
      }}
    >
      <defs>
        {/* Two arcs: the top one reads left-to-right over the crown, the
            bottom one left-to-right under the base, so neither is upside
            down the way a single full circle would make one of them. */}
        <path
          id={`${id}-top`}
          d="M 26 100 A 74 74 0 0 1 174 100"
          fill="none"
        />
        <path
          id={`${id}-bottom`}
          d="M 30 100 A 70 70 0 0 0 170 100"
          fill="none"
        />
      </defs>

      <circle cx="100" cy="100" r="92" fill="none" stroke={color} strokeWidth="4" />
      <circle cx="100" cy="100" r="84" fill="none" stroke={color} strokeWidth="1.5" />
      <circle cx="100" cy="100" r="50" fill="none" stroke={color} strokeWidth="1.5" />

      <text
        fill={color}
        fontSize="11"
        fontWeight={700}
        letterSpacing="1"
        fontFamily="var(--font-montserrat), system-ui, sans-serif"
      >
        <textPath href={`#${id}-top`} startOffset="50%" textAnchor="middle">
          REFORMED CHURCH INTERNATIONAL
        </textPath>
      </text>

      <text
        fill={color}
        fontSize="10.5"
        fontWeight={600}
        letterSpacing="0.9"
        fontFamily="var(--font-montserrat), system-ui, sans-serif"
      >
        <textPath href={`#${id}-bottom`} startOffset="50%" textAnchor="middle">
          ANNUAL COUPLES CONFERENCE
        </textPath>
      </text>

      {/* Stars separating the two arcs, where a real stamp has its break. */}
      {[0, 180].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 100 100)`}>
          <path
            d="M 14 100 l 4 -4 l 4 4 l -4 4 Z"
            fill={color}
          />
        </g>
      ))}

      <text
        x="100"
        y="96"
        textAnchor="middle"
        fill={color}
        fontSize="30"
        fontWeight={800}
        letterSpacing="3"
        fontFamily="var(--font-montserrat), system-ui, sans-serif"
      >
        {CONFERENCE.edition}
      </text>
      <line x1="66" y1="108" x2="134" y2="108" stroke={color} strokeWidth="1.5" />
      <text
        x="100"
        y="126"
        textAnchor="middle"
        fill={color}
        fontSize="12.5"
        fontWeight={700}
        letterSpacing="1.6"
        fontFamily="var(--font-montserrat), system-ui, sans-serif"
      >
        OFFICIAL
      </text>
    </svg>
  );
}
