/**
 * Content available to attendees: media, downloads, webinars and
 * certificates.
 *
 * Entitlement is computed, never stored on the item — what a couple may
 * open depends on their registration status and, for paid webinars, on
 * what they have bought. Keeping that rule in one place means the
 * attendee pages cannot accidentally disagree with one another.
 */

import { CONFERENCE } from "@/lib/conference";

export type Entitlement = "everyone" | "registered" | "verified" | "purchased";

export type MediaItem = {
  id: string;
  title: string;
  speaker: string;
  kind: "Video" | "Audio";
  durationMinutes: number;
  session: string;
  entitlement: Entitlement;
  /** Lower-bandwidth option, which matters on Zimbabwean mobile data. */
  audioOnlyMb?: number;
};

export const MEDIA: MediaItem[] = [
  { id: "M01", title: "Opening Worship: Loving", speaker: "Rev. Tendai & Rutendo Moyo", kind: "Video", durationMinutes: 68, session: "Day 1 · Plenary", entitlement: "verified", audioOnlyMb: 32 },
  { id: "M02", title: "Speaking So Your Spouse Can Hear", speaker: "Dr. Samuel Ncube", kind: "Video", durationMinutes: 54, session: "Day 2 · Plenary", entitlement: "verified", audioOnlyMb: 26 },
  { id: "M03", title: "One Purse, One Purpose", speaker: "Elder Joseph Chikwava", kind: "Video", durationMinutes: 47, session: "Day 2 · Plenary", entitlement: "verified", audioOnlyMb: 22 },
  { id: "M04", title: "The Praying Home", speaker: "Pastor Grace Dube", kind: "Audio", durationMinutes: 41, session: "Day 3 · Plenary", entitlement: "verified", audioOnlyMb: 20 },
  { id: "M05", title: "Couple-to-Couple Prayer — guided session", speaker: "Conference team", kind: "Audio", durationMinutes: 28, session: "Day 2 · Prayer", entitlement: "registered", audioOnlyMb: 14 },
  { id: "M06", title: "Welcome to the 2027 conference", speaker: "Reformed Church International", kind: "Video", durationMinutes: 4, session: "Introduction", entitlement: "everyone", audioOnlyMb: 2 },
];

export type DownloadItem = {
  id: string;
  title: string;
  description: string;
  format: "PDF" | "DOCX" | "MP3" | "ZIP";
  sizeMb: number;
  entitlement: Entitlement;
  category: "Programme" | "Workbook" | "Travel" | "Music";
};

export const DOWNLOADS: DownloadItem[] = [
  { id: "D01", title: "Conference programme", description: `The full ${CONFERENCE.dayCount}-day schedule with session times, speakers and venues.`, format: "PDF", sizeMb: 1.2, entitlement: "everyone", category: "Programme" },
  { id: "D02", title: "Couples workbook", description: "Exercises for each plenary, designed to be worked through together.", format: "PDF", sizeMb: 4.8, entitlement: "verified", category: "Workbook" },
  { id: "D03", title: "Directions & travel guide", description: `Getting to ${CONFERENCE.venue}, including coach pick-up points and times.`, format: "PDF", sizeMb: 2.1, entitlement: "registered", category: "Travel" },
  { id: "D04", title: "What to pack", description: "A short checklist for a winter lakeside camp.", format: "PDF", sizeMb: 0.4, entitlement: "registered", category: "Travel" },
  { id: "D05", title: "Conference songbook", description: "Lyrics and running order for the worship sessions.", format: "PDF", sizeMb: 3.3, entitlement: "verified", category: "Music" },
  { id: "D06", title: "Workshop notes bundle", description: "Notes from all four workshop tracks, zipped together.", format: "ZIP", sizeMb: 11.6, entitlement: "verified", category: "Workbook" },
];

export type Webinar = {
  id: string;
  title: string;
  presenter: string;
  date: string;
  time: string;
  durationMinutes: number;
  priceUSD: number;
  status: "Upcoming" | "Live" | "Replay available";
  purchased: boolean;
  seatsLeft?: number;
};

export const WEBINARS: Webinar[] = [
  { id: "W01", title: "Preparing your heart for the conference", presenter: "Rev. Tendai & Rutendo Moyo", date: "2027-06-12", time: "19:00", durationMinutes: 75, priceUSD: 0, status: "Upcoming", purchased: true, seatsLeft: 180 },
  { id: "W02", title: "Money conversations that don't end in a fight", presenter: "Elder Joseph Chikwava", date: "2027-05-22", time: "19:00", durationMinutes: 90, priceUSD: 15, status: "Upcoming", purchased: false, seatsLeft: 42 },
  { id: "W03", title: "Rebuilding trust after a hard season", presenter: "Dr. Samuel Ncube", date: "2027-04-17", time: "18:30", durationMinutes: 90, priceUSD: 15, status: "Replay available", purchased: true },
  { id: "W04", title: "Praying together as a couple", presenter: "Pastor Grace Dube", date: "2027-03-20", time: "19:00", durationMinutes: 60, priceUSD: 10, status: "Replay available", purchased: false },
];

export type Certificate = {
  id: string;
  title: string;
  issuedTo: string;
  issuedOn?: string;
  /** What must happen before it can be issued. */
  requirement: string;
  status: "Available" | "Issued after the conference" | "Locked";
};

export function certificatesFor(names: string[]): Certificate[] {
  return [
    ...names.map((n, i) => ({
      id: `CERT-ATT-${i + 1}`,
      title: "Certificate of participation",
      issuedTo: n,
      requirement: "Attend the conference and check in on site",
      status: "Issued after the conference" as const,
    })),
    {
      id: "CERT-WEB-1",
      title: "Rebuilding trust after a hard season",
      issuedTo: names[0] ?? "",
      issuedOn: "2027-04-17",
      requirement: "Watch at least 80% of the webinar",
      status: "Available",
    },
  ];
}

/** Does a registration in `status` satisfy `entitlement`? */
export function hasAccess(
  entitlement: Entitlement,
  status: string,
  purchased = false,
): boolean {
  switch (entitlement) {
    case "everyone":
      return true;
    case "registered":
      return status !== "Rejected";
    case "verified":
      return status === "Verified" || status === "Deposit verified";
    case "purchased":
      return purchased;
  }
}

export const ENTITLEMENT_LABEL: Record<Entitlement, string> = {
  everyone: "Open to all",
  registered: "Registered couples",
  verified: "Confirmed registrations",
  purchased: "Purchased separately",
};

/* ------------------------------------------------------------------ */
/* Help centre                                                         */
/* ------------------------------------------------------------------ */

export type HelpArticle = {
  id: string;
  question: string;
  answer: string;
  category: "Registration" | "Payment" | "Travel" | "On the day" | "Account";
};

export const HELP_ARTICLES: HelpArticle[] = [
  { id: "H01", category: "Payment", question: "How do I submit my proof of payment?", answer: "Pay by bank transfer or EcoCash, then attach a screenshot, photo or PDF of your confirmation during registration. If you have already registered, open Payments in your portal and attach it there. Your place is held while the Treasurer Couple verifies it." },
  { id: "H02", category: "Payment", question: "My proof of payment was rejected — what now?", answer: "You will receive the reason on WhatsApp or email. Usually the reference did not match a received payment, or the image was unreadable. Attach a clearer copy or the correct reference and it will be reviewed again." },
  { id: "H03", category: "Payment", question: "Can we pay a deposit instead of the full fee?", answer: `Yes. A ${CONFERENCE.depositPercent}% deposit of ${CONFERENCE.depositLabel} secures your place, with the balance due before ${CONFERENCE.registrationCloses}.` },
  { id: "H04", category: "Registration", question: "Can one person register both spouses?", answer: "Yes — one account covers the couple, and each spouse gets their own profile inside it. You can also register another couple entirely by choosing \"Another couple\" on the first step; they are onboarded under their own record." },
  { id: "H05", category: "Registration", question: "What does the camping fee include?", answer: `The ${CONFERENCE.priceLabel} camping fee covers every session and workshop, conference meals, your conference kit, a QR ticket and lanyard, and a certificate. Accommodation is booked and paid for separately.` },
  { id: "H06", category: "Travel", question: "How do we get to the venue?", answer: `${CONFERENCE.venue} is on Lake Mutirikwi, a short drive from Masvingo. During registration you can request a coach from Harare, Bulawayo, Mutare or Gweru, or a local transfer within Masvingo.` },
  { id: "H07", category: "Travel", question: "Where do we stay?", answer: "Accommodation is separate from the camping fee. Choose from Clevers Lakeside Resort, Great Zimbabwe Hotel, Ancient City Lodge or Urban Lifestyle Lodge during registration — or tell us you are arranging your own." },
  { id: "H08", category: "On the day", question: "What do we bring to check in?", answer: "Your QR ticket, either printed or on your phone. Each spouse has their own code — both are needed, since meals and sessions are counted per person." },
  { id: "H09", category: "On the day", question: "Can we print our own lanyards?", answer: "Yes. Open your conference credentials in the portal and print them, or share them to your phone. The organisers also print lanyards and wristbands at the registration desk." },
  { id: "H10", category: "Account", question: "How do we update our details?", answer: "Open Couple Profile in your portal. Each spouse can edit their own details; shared household details can be edited by either of you." },
];
