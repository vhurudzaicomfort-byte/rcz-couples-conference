/**
 * Deterministic demo data for the authenticated app (attendee + admin).
 * Hard-coded (no randomness) so server and client render identically.
 */

export const DEMO_COUPLE = {
  coupleId: "RCI-2027-0428",
  displayName: "Farai & Nyasha Mutasa",
  email: "mutasa.family@example.com",
  phone: "+263 77 000 4428",
  church: "RCZ Avondale",
  city: "Harare, Zimbabwe",
  anniversary: "2014-04-12",
  registeredOn: "2026-07-18",
  status: "Confirmed" as const,
  spouses: [
    {
      name: "Farai Mutasa",
      role: "Husband",
      dietary: "No restrictions",
      email: "farai@example.com",
      phone: "+263 77 000 4428",
    },
    {
      name: "Nyasha Mutasa",
      role: "Wife",
      dietary: "Vegetarian",
      email: "nyasha@example.com",
      phone: "+263 77 000 9012",
    },
  ],
};

export const DEMO_PAYMENTS = {
  total: 200,
  paid: 100,
  currency: "USD",
  schedule: [
    { id: "DEP-01", label: "Registration deposit (50%)", amount: 100, date: "2026-07-18", status: "Paid" },
    { id: "BAL-02", label: "Balance", amount: 100, date: "2027-06-15", status: "Due" },
  ] as { id: string; label: string; amount: number; date: string; status: "Paid" | "Due" }[],
};

export const DEMO_BOOKINGS = [
  {
    id: "ACC-14",
    type: "Accommodation",
    title: "Great Zimbabwe Lodge — Twin Suite",
    detail: "5 nights · 1–6 July",
    status: "Confirmed",
    icon: "BedDouble",
  },
  {
    id: "MEAL-08",
    type: "Meals",
    title: "Full Board Meal Plan",
    detail: "Breakfast, lunch & dinner",
    status: "Confirmed",
    icon: "UtensilsCrossed",
  },
  {
    id: "TRN-03",
    type: "Transport",
    title: "Coach Transfer — Harare",
    detail: "Return · departs 07:00",
    status: "Pending",
    icon: "Bus",
  },
  {
    id: "WRK-21",
    type: "Workshop",
    title: "Track: Ministry Couples",
    detail: "Fri & Mon · Room B",
    status: "Confirmed",
    icon: "Presentation",
  },
];

export const DEMO_NOTIFICATIONS = [
  {
    id: 1,
    title: "Final instalment reminder",
    body: "Your balance of USD $210 is due by 1 April 2027.",
    time: "2h ago",
    type: "billing",
    unread: true,
  },
  {
    id: 2,
    title: "Workshop confirmed",
    body: "You are registered for the Ministry Couples track.",
    time: "1d ago",
    type: "booking",
    unread: true,
  },
  {
    id: 3,
    title: "Coach transfer pending",
    body: "Complete your Harare transfer booking to reserve seats.",
    time: "3d ago",
    type: "transport",
    unread: false,
  },
  {
    id: 4,
    title: "Welcome to the conference portal",
    body: "Your registration is confirmed. Explore your dashboard.",
    time: "2w ago",
    type: "system",
    unread: false,
  },
];

/* ----------------------------- Admin ----------------------------- */

export const ADMIN_KPIS = [
  { key: "registrations", label: "Registrations", value: 386, unit: "couples", delta: 12.4, icon: "Users" },
  { key: "revenue", label: "Revenue collected", value: 210420, unit: "USD", delta: 8.1, icon: "Wallet", currency: true },
  { key: "outstanding", label: "Outstanding", value: 59780, unit: "USD", delta: -3.2, icon: "CircleDollarSign", currency: true },
  { key: "checkins", label: "Today's check-ins", value: 48, unit: "arrivals", delta: 5.0, icon: "UserCheck" },
];

export const REGISTRATION_TREND = [
  { month: "Feb", couples: 24 },
  { month: "Mar", couples: 51 },
  { month: "Apr", couples: 88 },
  { month: "May", couples: 142 },
  { month: "Jun", couples: 205 },
  { month: "Jul", couples: 268 },
  { month: "Aug", couples: 331 },
  { month: "Sep", couples: 386 },
];

export const REVENUE_TREND = [
  { month: "Feb", collected: 12000, target: 20000 },
  { month: "Mar", collected: 31000, target: 40000 },
  { month: "Apr", collected: 58000, target: 70000 },
  { month: "May", collected: 96000, target: 110000 },
  { month: "Jun", collected: 138000, target: 150000 },
  { month: "Jul", collected: 176000, target: 190000 },
  { month: "Aug", collected: 210420, target: 230000 },
];

export const ACCOMMODATION_OCCUPANCY = [
  { name: "Occupied", value: 312 },
  { name: "Reserved", value: 74 },
  { name: "Available", value: 114 },
];

export const MEAL_STATS = [
  { plan: "Full board", value: 348 },
  { plan: "Vegetarian", value: 96 },
  { plan: "Halaal", value: 22 },
  { plan: "Gluten-free", value: 18 },
];

export const ADMIN_ACTIVITY = [
  { who: "Peter & Chiedza K.", action: "completed final payment", amount: "USD $700", time: "6 min ago", tone: "green" },
  { who: "Blessing & Ropafadzo T.", action: "registered for the conference", amount: "New", time: "24 min ago", tone: "brand" },
  { who: "Great Zimbabwe Lodges", action: "updated room availability", amount: "+12 rooms", time: "1h ago", tone: "navy" },
  { who: "Tafara & Memory S.", action: "requested a transport transfer", amount: "Harare", time: "2h ago", tone: "orange" },
  { who: "Catering Team", action: "submitted daily meal count", amount: "484 meals", time: "3h ago", tone: "green" },
];

export const CAPACITY = { registered: 386, capacity: 600 };

/* ------------------------------------------------------------------ */
/* Registrations (shared by the attendee table and credential printing) */
/* ------------------------------------------------------------------ */

import { CONFERENCE } from "@/lib/conference";
import type { CredentialRegistration, CredentialRole } from "@/lib/credentials";

/**
 * Verification state of a registration's payment. Only `Verified`
 * registrations may have credentials issued — see `mayIssueCredential`.
 */
export type RegistrationStatus =
  | "Verified"
  | "Pending verification"
  | "Deposit verified"
  | "Rejected";

export type DemoRegistration = {
  coupleId: string;
  /** Display form, e.g. "Farai & Nyasha Mutasa". */
  name: string;
  congregation: string;
  city: string;
  paid: number;
  total: number;
  status: RegistrationStatus;
  accommodation: string;
  role?: CredentialRole;
};

export const DEMO_REGISTRATIONS: DemoRegistration[] = [
  { coupleId: "RCI-2027-0431", name: "Farai & Nyasha Mutasa", congregation: "RCZ Harare Central", city: "Harare", paid: 200, total: 200, status: "Verified", accommodation: "Clevers Lakeside Resort" },
  { coupleId: "RCI-2027-0432", name: "Peter & Chiedza Kembo", congregation: "RCZ Highfield", city: "Harare", paid: 100, total: 200, status: "Deposit verified", accommodation: "Great Zimbabwe Hotel" },
  { coupleId: "RCI-2027-0433", name: "Blessing & Ropafadzo Tavaziva", congregation: "RCZ Bulawayo", city: "Bulawayo", paid: 200, total: 200, status: "Verified", accommodation: "Ancient City Lodge" },
  { coupleId: "RCI-2027-0434", name: "Simba & Vimbai Chirwa", congregation: "RCZ Mutare Central", city: "Mutare", paid: 100, total: 200, status: "Pending verification", accommodation: "Own arrangement" },
  { coupleId: "RCI-2027-0435", name: "Tapiwa & Rutendo Ncube", congregation: "RCZ Gweru", city: "Gweru", paid: 100, total: 200, status: "Deposit verified", accommodation: "Urban Lifestyle Lodge" },
  { coupleId: "RCI-2027-0436", name: "Kudakwashe & Anesu Moyo", congregation: "RCZ Masvingo", city: "Masvingo", paid: 200, total: 200, status: "Verified", accommodation: "Clevers Lakeside Resort" },
  { coupleId: "RCI-2027-0437", name: "Tafara & Shamiso Dube", congregation: "RCZ Chitungwiza", city: "Chitungwiza", paid: 0, total: 200, status: "Pending verification", accommodation: "Own arrangement" },
  { coupleId: "RCI-2027-0438", name: "Munashe & Tariro Chikwava", congregation: "RCZ Kwekwe", city: "Kwekwe", paid: 100, total: 200, status: "Deposit verified", accommodation: "Great Zimbabwe Hotel" },
  { coupleId: "RCI-2027-0439", name: "Takudzwa & Fadzai Sibanda", congregation: "RCZ Kadoma", city: "Kadoma", paid: 200, total: 200, status: "Verified", accommodation: "Clevers Lakeside Resort" },
  { coupleId: "RCI-2027-0440", name: "Garikai & Chipo Marufu", congregation: "RCZ Marondera", city: "Marondera", paid: 200, total: 200, status: "Verified", accommodation: "Ancient City Lodge" },
];

/**
 * Split a couple display name into two full names.
 * "Farai & Nyasha Mutasa" -> ["Farai Mutasa", "Nyasha Mutasa"]
 * A shared surname is applied to both; if each spouse already carries
 * their own surname ("Farai Moyo & Nyasha Dube") both are left intact.
 */
export function splitCoupleName(display: string): [string, string] {
  const [left, right] = display.split("&").map((s) => s.trim());
  if (!right) return [display, display];
  // If the left side is a single word it is a bare first name, so it
  // inherits the surname carried on the right.
  const leftWords = left.split(/\s+/);
  if (leftWords.length === 1) {
    const rightWords = right.split(/\s+/);
    const surname = rightWords.slice(1).join(" ");
    return [surname ? `${left} ${surname}` : left, right];
  }
  return [left, right];
}

/** Adapt a demo registration into the shape the credential layer expects. */
export function toCredentialRegistration(
  reg: DemoRegistration,
): CredentialRegistration {
  const [first, second] = splitCoupleName(reg.name);
  const role: CredentialRole = reg.role ?? "attendee";
  return {
    registrationRef: reg.coupleId,
    congregation: reg.congregation,
    city: reg.city,
    accommodation: reg.accommodation,
    people: [
      { personRef: "s1", fullName: first, role },
      { personRef: "s2", fullName: second, role },
    ],
  };
}

/** A registration is credential-eligible once its payment is verified. */
export function isCredentialEligible(reg: DemoRegistration): boolean {
  return reg.status === "Verified" || reg.status === "Deposit verified";
}

export const DEMO_CONFERENCE_EDITION = CONFERENCE.edition;
