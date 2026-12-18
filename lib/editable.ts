import { CONFERENCE, ENQUIRY_EMAIL } from "./conference";

/**
 * Text the committee can change without a deploy.
 *
 * This is a deliberately small content system, not a page builder. The thing
 * the committee actually needs is to fix a sentence on a Sunday afternoon —
 * a date that moved, a line that reads wrong, a notice while registration is
 * paused. A drag-and-drop builder would take weeks, and then the first time
 * someone dragged a block into the wrong place on a live site we would be
 * fixing that instead.
 *
 * So: a fixed set of named fields with sane defaults. Nothing here can break
 * a layout, because nothing here controls one. Anything structural stays in
 * code, where it is reviewed and reversible.
 *
 * Every field falls back to its default, so an empty database renders
 * exactly what the code says today, and clearing a field restores it.
 */

export type EditableField = {
  key: string;
  label: string;
  /** What it is for, in the committee's terms, not the developer's. */
  help: string;
  group: string;
  kind: "line" | "paragraph";
  /** Used when nothing has been saved, and when a field is cleared. */
  fallback: string;
  /** Roughly what will still look right in the layout. */
  max: number;
};

export const EDITABLE: EditableField[] = [
  // ---- Home page ----
  {
    key: "home.eyebrow",
    label: "Small line above the title",
    help: "The short line that sits above the conference name on the home page.",
    group: "Home page",
    kind: "line",
    fallback: `${CONFERENCE.host} · ${CONFERENCE.edition}`,
    max: 80,
  },
  {
    key: "home.tagline",
    label: "Tagline",
    help: "The sentence under the main heading on the home page.",
    group: "Home page",
    kind: "paragraph",
    fallback: CONFERENCE.tagline,
    max: 220,
  },
  {
    key: "home.cta",
    label: "Main button",
    help: "The wording on the main button couples click to register.",
    group: "Home page",
    kind: "line",
    fallback: "Register now",
    max: 32,
  },

  // ---- Notices ----
  {
    key: "notice.banner",
    label: "Site-wide notice",
    help: "Leave empty for no notice. When filled in, this appears at the top of every page — use it for a change of date, a deadline, or anything couples must see.",
    group: "Notices",
    kind: "paragraph",
    fallback: "",
    max: 200,
  },
  {
    key: "notice.registrationClosed",
    label: "When registration is closed",
    help: "Shown on the registration page when bookings are not open.",
    group: "Notices",
    kind: "paragraph",
    fallback:
      "Online registration opens shortly — we are putting the final pieces in place. Please check back soon.",
    max: 300,
  },

  // ---- Registration ----
  {
    key: "register.intro",
    label: "Registration introduction",
    help: "The paragraph at the top of the registration form.",
    group: "Registration",
    kind: "paragraph",
    fallback:
      "Register your couple for three days of worship, teaching and fellowship. A 50% deposit secures your place.",
    max: 300,
  },
  {
    key: "register.paymentNote",
    label: "Note about paying",
    help: "Shown beside the banking details on the registration and payment pages.",
    group: "Registration",
    kind: "paragraph",
    fallback:
      "Pay by bank transfer and upload your proof of payment. The treasurer verifies every payment by hand, usually within a day or two.",
    max: 300,
  },

  // ---- Sponsorship ----
  {
    key: "sponsor.intro",
    label: "Sponsorship introduction",
    help: "The opening paragraph on the sponsorship page.",
    group: "Sponsorship",
    kind: "paragraph",
    fallback:
      "Five packages, plus itemised sponsorship of any single part of the conference. Amounts are being set by the committee; the benefits below are already fixed. Sponsorship is confirmed on a first-come, first-served basis.",
    max: 400,
  },

  // ---- Contact ----
  {
    key: "contact.email",
    label: "Enquiries email address",
    help: "Where enquiries from the website are sent, and what is shown to couples.",
    group: "Contact",
    kind: "line",
    fallback: ENQUIRY_EMAIL,
    max: 120,
  },
  {
    key: "contact.helpLine",
    label: "Help line on the contact panels",
    help: "The sentence above the contact details across the site.",
    group: "Contact",
    kind: "paragraph",
    fallback: "Any question at all — the conference office is happy to help.",
    max: 200,
  },
];

export const EDITABLE_GROUPS = [
  ...new Set(EDITABLE.map((f) => f.group)),
];

export function fallbackFor(key: string): string {
  return EDITABLE.find((f) => f.key === key)?.fallback ?? "";
}
