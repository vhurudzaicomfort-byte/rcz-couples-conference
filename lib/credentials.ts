/**
 * Conference credentials — tickets, lanyards and wristbands.
 *
 * ---------------------------------------------------------------------------
 * Design notes
 * ---------------------------------------------------------------------------
 * A *credential* is the physical/digital pass a single PERSON presents at a
 * scan point. A couple registration produces two credentials, one per spouse,
 * because meals, sessions and the fire register are all counted per head.
 *
 * Issuance is DETERMINISTIC: the credential code is derived from the stable
 * identifiers (conference + registration + person), never from a counter or a
 * random value. That buys idempotency for free — re-running issuance after a
 * retried payment confirmation, a webhook replay, or an admin re-print yields
 * exactly the same code, so a couple can never end up with two different live
 * tickets for the same person. `issueCredential` is therefore safe to call
 * repeatedly.
 *
 * The QR payload is versioned and carries a checksum so a damaged or
 * mistyped code fails closed at the gate rather than matching the wrong
 * person. When the backend lands it will append an Ed25519 signature as the
 * final payload segment; `parseCredentialPayload` already tolerates and
 * returns that extra segment so old and new scanners interoperate.
 */

import { CONFERENCE } from "@/lib/conference";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

/** Which physical artefact a credential is rendered as. */
export type CredentialFormat = "lanyard" | "wristband";

/**
 * Access class. Drives the colour band on the wristband and the accent on
 * the lanyard, so stewards can read entitlement across a room at a glance.
 */
export type CredentialRole =
  | "attendee"
  | "speaker"
  | "volunteer"
  | "provider"
  | "admin"
  | "medical";

export type CredentialPerson = {
  /** Stable per-person id within the registration, e.g. "s1" / "s2". */
  personRef: string;
  fullName: string;
  role: CredentialRole;
  /** Shown to catering staff at the meal scan point. */
  dietary?: string;
};

export type CredentialRegistration = {
  /** Stable registration id, e.g. "RCI-2027-0428". */
  registrationRef: string;
  congregation: string;
  city?: string;
  accommodation?: string;
  people: CredentialPerson[];
};

export type Credential = {
  /** Human-readable, typo-resistant code printed under the QR. */
  code: string;
  /** Opaque string encoded into the QR. */
  payload: string;
  registrationRef: string;
  personRef: string;
  fullName: string;
  role: CredentialRole;
  dietary?: string;
  congregation: string;
  /** Conference edition the credential is valid for. */
  edition: string;
};

/* ------------------------------------------------------------------ */
/* Role presentation                                                   */
/* ------------------------------------------------------------------ */

export const ROLE_STYLES: Record<
  CredentialRole,
  { label: string; band: string; ink: string; chip: string }
> = {
  attendee: {
    label: "Attendee",
    band: "#2563A8",
    ink: "#FFFFFF",
    chip: "bg-brand-50 text-brand-700 ring-brand-100",
  },
  speaker: {
    label: "Speaker",
    band: "#7A1FA2",
    ink: "#FFFFFF",
    chip: "bg-purple-50 text-purple-700 ring-purple-100",
  },
  volunteer: {
    label: "Volunteer",
    band: "#00803F",
    ink: "#FFFFFF",
    chip: "bg-green-50 text-green-700 ring-green-100",
  },
  provider: {
    label: "Service Provider",
    band: "#F48526",
    ink: "#2A1500",
    chip: "bg-orange-50 text-orange-700 ring-orange-100",
  },
  admin: {
    label: "Organiser",
    band: "#1A3459",
    ink: "#FFFFFF",
    chip: "bg-navy-100 text-navy-800 ring-navy-200",
  },
  medical: {
    label: "Medical",
    band: "#C4142E",
    ink: "#FFFFFF",
    chip: "bg-red-50 text-red-700 ring-red-100",
  },
};

/* ------------------------------------------------------------------ */
/* Code derivation                                                     */
/* ------------------------------------------------------------------ */

/**
 * Crockford base32 — no I, L, O or U, so the printed code can't be misread
 * as 1/0 and can't accidentally spell anything unfortunate.
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * FNV-1a, 32-bit. Chosen for being tiny, dependency-free and identical on
 * server and client — this must never disagree between a prerender and a
 * hydration, or the QR would change under the user.
 *
 * This is a *distribution* function, not a security boundary. Authenticity
 * comes from the signature the backend will add, never from this hash.
 */
function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    // hash * 16777619, kept in 32-bit range without BigInt.
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function toBase32(value: number, length: number): string {
  let out = "";
  let n = value >>> 0;
  for (let i = 0; i < length; i++) {
    out = ALPHABET[n % 32] + out;
    n = Math.floor(n / 32);
  }
  return out;
}

/**
 * Check character over the body, mod 32. Catches the overwhelming majority
 * of single-character and transposition errors when a steward keys a code
 * in by hand because a QR won't scan.
 */
function checkChar(body: string): string {
  let sum = 0;
  for (let i = 0; i < body.length; i++) {
    const v = ALPHABET.indexOf(body[i]);
    // Weight alternating positions so transpositions change the sum.
    sum += v * (i % 2 === 0 ? 3 : 1);
  }
  return ALPHABET[sum % 32];
}

/**
 * The printed code, e.g. `RCI27-7F3KQ-B`.
 *
 * Deterministic in its inputs — same person, same code, every time.
 */
export function deriveCredentialCode(
  registrationRef: string,
  personRef: string,
  edition: string = CONFERENCE.edition,
): string {
  const seed = `${edition}:${registrationRef}:${personRef}`;
  const body = toBase32(fnv1a(seed), 5);
  return `RCI${edition.slice(-2)}-${body}-${checkChar(body)}`;
}

/** Validates the check character of a scanned or keyed-in code. */
export function isValidCredentialCode(code: string): boolean {
  const parts = code.trim().toUpperCase().split("-");
  if (parts.length !== 3) return false;
  const [prefix, body, check] = parts;
  if (!/^RCI\d{2}$/.test(prefix)) return false;
  if (body.length !== 5) return false;
  if (![...body].every((c) => ALPHABET.includes(c))) return false;
  return checkChar(body) === check;
}

/* ------------------------------------------------------------------ */
/* QR payload                                                          */
/* ------------------------------------------------------------------ */

/** Payload format version — bump if the segment layout ever changes. */
export const PAYLOAD_VERSION = "1";

/**
 * Pipe-delimited and deliberately compact: a short payload scans faster and
 * at a lower camera resolution than JSON, which matters on a queue of
 * several hundred couples arriving at once.
 *
 * Layout: `RCI|<v>|<edition>|<registrationRef>|<personRef>|<code>[|<sig>]`
 */
export function buildCredentialPayload(c: Credential): string {
  return [
    "RCI",
    PAYLOAD_VERSION,
    c.edition,
    c.registrationRef,
    c.personRef,
    c.code,
  ].join("|");
}

export type ParsedPayload = {
  version: string;
  edition: string;
  registrationRef: string;
  personRef: string;
  code: string;
  /** Present once the backend signs payloads; ignored by this version. */
  signature?: string;
};

export function parseCredentialPayload(raw: string): ParsedPayload | null {
  const parts = raw.trim().split("|");
  if (parts.length < 6 || parts[0] !== "RCI") return null;
  const [, version, edition, registrationRef, personRef, code, signature] =
    parts;
  if (!isValidCredentialCode(code)) return null;
  return {
    version,
    edition,
    registrationRef,
    personRef,
    code,
    signature: signature || undefined,
  };
}

/* ------------------------------------------------------------------ */
/* Issuance                                                            */
/* ------------------------------------------------------------------ */

/**
 * Issue one credential per person on a registration.
 *
 * Idempotent by construction — calling it twice returns identical codes and
 * payloads, so a retried payment confirmation cannot mint a second ticket.
 */
export function issueCredentials(
  registration: CredentialRegistration,
  edition: string = CONFERENCE.edition,
): Credential[] {
  return registration.people.map((person) => {
    const code = deriveCredentialCode(
      registration.registrationRef,
      person.personRef,
      edition,
    );
    const credential: Credential = {
      code,
      payload: "",
      registrationRef: registration.registrationRef,
      personRef: person.personRef,
      fullName: person.fullName,
      role: person.role,
      dietary: person.dietary,
      congregation: registration.congregation,
      edition,
    };
    credential.payload = buildCredentialPayload(credential);
    return credential;
  });
}

/**
 * Only verified registrations may hold a live credential. Issuance is
 * cheap and deterministic, so the gate is a policy decision here rather
 * than something baked into the code derivation.
 */
export type IssuanceStatus =
  | "pending_verification"
  | "verified"
  | "rejected"
  | "cancelled";

export function mayIssueCredential(status: IssuanceStatus): boolean {
  return status === "verified";
}
