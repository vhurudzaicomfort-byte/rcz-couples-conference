/**
 * Operational data for the admin modules.
 *
 * Everything here is derived from `DEMO_REGISTRATIONS` so the modules stay
 * consistent with one another: the finance totals, the room board, the meal
 * forecast and the reports all describe the same ten couples rather than
 * each inventing its own numbers.
 *
 * When the backend lands, each exported function becomes a query against
 * the real tables — the shapes are already what the pages consume.
 */

import { CONFERENCE, ACCOMMODATION_OPTIONS } from "@/lib/conference";
import {
  DEMO_REGISTRATIONS,
  splitCoupleName,
  type DemoRegistration,
} from "@/lib/demo";

/* ------------------------------------------------------------------ */
/* Finance                                                             */
/* ------------------------------------------------------------------ */

export type PaymentMethodKey = "bank-transfer" | "ecocash" | "cash";

export type PaymentRecord = {
  id: string;
  coupleId: string;
  coupleName: string;
  amount: number;
  method: PaymentMethodKey;
  reference: string;
  /** ISO date the payer says they paid. */
  paidOn: string;
  status: "Verified" | "Pending verification" | "Rejected";
  popFileName: string;
  /** Who verified it, once verified. */
  verifiedBy?: string;
  rejectionReason?: string;
};

const METHOD_CYCLE: PaymentMethodKey[] = ["ecocash", "bank-transfer", "cash"];

/**
 * One payment per registration that has paid anything, plus a rejected
 * example so the treasurer's "needs attention" path is visible.
 */
export const PAYMENTS: PaymentRecord[] = DEMO_REGISTRATIONS.filter(
  (r) => r.paid > 0,
).map((r, i) => ({
  id: `PAY-${String(i + 1).padStart(4, "0")}`,
  coupleId: r.coupleId,
  coupleName: r.name,
  amount: r.paid,
  method: METHOD_CYCLE[i % METHOD_CYCLE.length],
  reference: `MP2607${String(10 + i)}.${1400 + i * 7}.A${12000 + i * 131}`,
  paidOn: `2026-1${(i % 2) + 1}-${String((i % 27) + 1).padStart(2, "0")}`,
  status: r.status === "Pending verification" ? "Pending verification" : "Verified",
  popFileName: `pop-${r.coupleId.toLowerCase()}.jpg`,
  verifiedBy: r.status === "Pending verification" ? undefined : "Mrs Yvonne Garatidye",
}));

/** Registrations that have submitted nothing yet — the chase list. */
export const AWAITING_PAYMENT = DEMO_REGISTRATIONS.filter((r) => r.paid === 0);

export function financeTotals() {
  const expected = DEMO_REGISTRATIONS.reduce((s, r) => s + r.total, 0);
  const collected = DEMO_REGISTRATIONS.reduce((s, r) => s + r.paid, 0);
  const verified = PAYMENTS.filter((p) => p.status === "Verified").reduce(
    (s, p) => s + p.amount,
    0,
  );
  const pending = PAYMENTS.filter(
    (p) => p.status === "Pending verification",
  ).reduce((s, p) => s + p.amount, 0);
  return {
    expected,
    collected,
    outstanding: expected - collected,
    verified,
    pending,
    collectionRate: expected ? Math.round((collected / expected) * 100) : 0,
  };
}

export function paymentsByMethod() {
  const out: Record<PaymentMethodKey, { count: number; amount: number }> = {
    "bank-transfer": { count: 0, amount: 0 },
    ecocash: { count: 0, amount: 0 },
    cash: { count: 0, amount: 0 },
  };
  for (const p of PAYMENTS) {
    out[p.method].count += 1;
    out[p.method].amount += p.amount;
  }
  return out;
}

export const METHOD_LABELS: Record<PaymentMethodKey, string> = {
  "bank-transfer": "Bank transfer",
  ecocash: "EcoCash",
  cash: "Cash",
};

/* ------------------------------------------------------------------ */
/* Accommodation                                                       */
/* ------------------------------------------------------------------ */

export type RoomType = "Twin" | "Double" | "Family" | "Camping stand";

export type Room = {
  id: string;
  venue: string;
  number: string;
  type: RoomType;
  capacity: number;
  /** Couple ID occupying it, if any. */
  occupiedBy?: string;
  housekeeping: "Ready" | "Servicing" | "Maintenance";
};

const VENUES = ACCOMMODATION_OPTIONS.filter((o) => !o.selfArranged);

/**
 * A small, believable inventory: each venue gets a block of rooms, and
 * registrations that chose that venue are seated into them in order.
 */
export const ROOMS: Room[] = (() => {
  const rooms: Room[] = [];
  const types: RoomType[] = ["Twin", "Double", "Family", "Camping stand"];

  VENUES.forEach((venue, vi) => {
    const count = venue.value === "clevers-lakeside" ? 14 : 8;
    for (let i = 0; i < count; i++) {
      rooms.push({
        id: `${venue.value}-${i + 1}`,
        venue: venue.label,
        number: `${vi + 1}${String(i + 1).padStart(2, "0")}`,
        type: types[(vi + i) % types.length],
        capacity: 2,
        housekeeping:
          i % 11 === 0 ? "Maintenance" : i % 5 === 0 ? "Servicing" : "Ready",
      });
    }
  });

  // Seat each registration into the first free room at its chosen venue.
  for (const reg of DEMO_REGISTRATIONS) {
    if (reg.accommodation === "Own arrangement") continue;
    const room = rooms.find(
      (r) =>
        r.venue === reg.accommodation &&
        !r.occupiedBy &&
        r.housekeeping === "Ready",
    );
    if (room) room.occupiedBy = reg.coupleId;
  }

  return rooms;
})();

export function occupancyByVenue() {
  return VENUES.map((v) => {
    const rooms = ROOMS.filter((r) => r.venue === v.label);
    const occupied = rooms.filter((r) => r.occupiedBy).length;
    return {
      venue: v.label,
      total: rooms.length,
      occupied,
      available: rooms.filter((r) => !r.occupiedBy && r.housekeeping === "Ready")
        .length,
      outOfService: rooms.filter((r) => r.housekeeping === "Maintenance").length,
      rate: rooms.length ? Math.round((occupied / rooms.length) * 100) : 0,
    };
  });
}

export const SELF_ARRANGED = DEMO_REGISTRATIONS.filter(
  (r) => r.accommodation === "Own arrangement",
);

/* ------------------------------------------------------------------ */
/* Meals                                                               */
/* ------------------------------------------------------------------ */

export type MealPeriod = {
  id: string;
  day: string;
  date: string;
  service: "Breakfast" | "Lunch" | "Dinner";
  servesAt: string;
  /** Entitled head count. */
  entitled: number;
  /** Redeemed so far — 0 for future services. */
  redeemed: number;
};

/** Two heads per couple, counted across the three conference days. */
export const ATTENDING_HEADS = DEMO_REGISTRATIONS.length * 2;

export const MEAL_PERIODS: MealPeriod[] = [
  { id: "d1-dinner", day: "Day 1", date: "Fri, 9 July", service: "Dinner", servesAt: "18:00", entitled: ATTENDING_HEADS, redeemed: ATTENDING_HEADS - 2 },
  { id: "d2-breakfast", day: "Day 2", date: "Sat, 10 July", service: "Breakfast", servesAt: "07:00", entitled: ATTENDING_HEADS, redeemed: ATTENDING_HEADS - 3 },
  { id: "d2-lunch", day: "Day 2", date: "Sat, 10 July", service: "Lunch", servesAt: "13:00", entitled: ATTENDING_HEADS, redeemed: ATTENDING_HEADS - 1 },
  { id: "d2-dinner", day: "Day 2", date: "Sat, 10 July", service: "Dinner", servesAt: "18:30", entitled: ATTENDING_HEADS, redeemed: 0 },
  { id: "d3-breakfast", day: "Day 3", date: "Sun, 11 July", service: "Breakfast", servesAt: "07:00", entitled: ATTENDING_HEADS, redeemed: 0 },
  { id: "d3-lunch", day: "Day 3", date: "Sun, 11 July", service: "Lunch", servesAt: "13:00", entitled: ATTENDING_HEADS, redeemed: 0 },
];

export type DietaryTally = { requirement: string; heads: number; severity: "Preference" | "Allergy" };

/**
 * Dietary requirements are the only thing catering receives — never the
 * underlying medical reason.
 */
export const DIETARY_TALLY: DietaryTally[] = [
  { requirement: "No restrictions", heads: ATTENDING_HEADS - 7, severity: "Preference" },
  { requirement: "Vegetarian", heads: 3, severity: "Preference" },
  { requirement: "Diabetic", heads: 2, severity: "Allergy" },
  { requirement: "Gluten-free", heads: 1, severity: "Allergy" },
  { requirement: "Halaal", heads: 1, severity: "Preference" },
];

/* ------------------------------------------------------------------ */
/* Communications                                                      */
/* ------------------------------------------------------------------ */

export type Channel = "WhatsApp" | "SMS" | "Email";

export type Campaign = {
  id: string;
  name: string;
  channel: Channel;
  segment: string;
  status: "Sent" | "Scheduled" | "Draft";
  sentOn?: string;
  scheduledFor?: string;
  recipients: number;
  delivered: number;
  read: number;
};

export const CAMPAIGNS: Campaign[] = [
  { id: "CMP-001", name: "Registration open announcement", channel: "WhatsApp", segment: "All congregations", status: "Sent", sentOn: "2026-08-14", recipients: 420, delivered: 412, read: 388 },
  { id: "CMP-002", name: "Deposit reminder — balance due", channel: "SMS", segment: "Deposit verified", status: "Sent", sentOn: "2026-11-02", recipients: 3, delivered: 3, read: 3 },
  { id: "CMP-003", name: "Proof of payment outstanding", channel: "WhatsApp", segment: "Pending verification", status: "Sent", sentOn: "2026-11-20", recipients: 2, delivered: 2, read: 1 },
  { id: "CMP-004", name: "Accommodation confirmation", channel: "Email", segment: "Verified · booked lodging", status: "Scheduled", scheduledFor: "2027-06-01", recipients: 8, delivered: 0, read: 0 },
  { id: "CMP-005", name: "Pre-arrival pack & directions", channel: "WhatsApp", segment: "All verified", status: "Scheduled", scheduledFor: "2027-07-02", recipients: 10, delivered: 0, read: 0 },
  { id: "CMP-006", name: "Welcome & check-in times", channel: "WhatsApp", segment: "All verified", status: "Draft", recipients: 0, delivered: 0, read: 0 },
];

export type MessageTemplate = {
  id: string;
  name: string;
  channel: Channel;
  body: string;
};

export const TEMPLATES: MessageTemplate[] = [
  { id: "TPL-pop", name: "Proof of payment received", channel: "WhatsApp", body: "Hello {{first_name}}, we have received your proof of payment for {{couple_id}}. The Treasurer Couple will verify it and confirm your registration shortly." },
  { id: "TPL-verified", name: "Registration confirmed", channel: "WhatsApp", body: "Praise God {{first_name}}! Your registration {{couple_id}} is confirmed. Your conference ticket is now available in your portal." },
  { id: "TPL-balance", name: "Balance reminder", channel: "SMS", body: "Reminder: a balance of {{balance}} remains on {{couple_id}}. Please settle before 15 June 2027." },
  { id: "TPL-rejected", name: "Proof of payment query", channel: "WhatsApp", body: "Hello {{first_name}}, we could not match the proof of payment on {{couple_id}}. Please reply with a clearer copy or the correct reference." },
];

/* ------------------------------------------------------------------ */
/* Roles & access                                                      */
/* ------------------------------------------------------------------ */

export type RoleKey =
  | "super_admin"
  | "conference_admin"
  | "treasurer"
  | "secretary"
  | "registration"
  | "accommodation"
  | "catering"
  | "provider";

export type RoleDefinition = {
  key: RoleKey;
  name: string;
  description: string;
  permissions: string[];
};

export const ROLES: RoleDefinition[] = [
  { key: "super_admin", name: "Super Administrator", description: "Unrestricted access, including role assignment and household changes.", permissions: ["*"] },
  { key: "conference_admin", name: "Conference Administrator", description: "Runs the conference end to end, short of system-level settings.", permissions: ["registration.*", "accommodation.*", "meals.*", "comms.*", "reports.read"] },
  { key: "treasurer", name: "Treasurer", description: "Verifies proofs of payment and manages the financial record.", permissions: ["finance.*", "registration.read", "reports.finance"] },
  { key: "secretary", name: "Secretary", description: "Maintains registration records and conference correspondence.", permissions: ["registration.*", "comms.send", "reports.read"] },
  { key: "registration", name: "Registration Desk", description: "Checks couples in and prints credentials on site.", permissions: ["registration.read", "checkin.*", "credentials.print"] },
  { key: "accommodation", name: "Accommodation Team", description: "Allocates rooms and publishes rooming lists.", permissions: ["accommodation.*", "registration.read"] },
  { key: "catering", name: "Catering Team", description: "Sees head counts and dietary requirements only.", permissions: ["meals.*", "registration.count"] },
  { key: "provider", name: "Service Provider", description: "Scoped to their own work orders, invoices and allocated attendees.", permissions: ["provider.self"] },
];

export type TeamMember = {
  name: string;
  email: string;
  role: RoleKey;
  status: "Active" | "Invited";
  lastActive: string;
};

export const TEAM: TeamMember[] = [
  { name: "Mr Rex Garatidye", email: "rex.garatidye@example.org", role: "treasurer", status: "Active", lastActive: "Today" },
  { name: "Mrs Yvonne Garatidye", email: "yvonne.garatidye@example.org", role: "treasurer", status: "Active", lastActive: "Today" },
  { name: "Mr & Mrs Mutswakatira", email: "secretary@example.org", role: "secretary", status: "Active", lastActive: "Yesterday" },
  { name: "Unesu N. Bingudza", email: "unesu.bingudza@example.org", role: "conference_admin", status: "Active", lastActive: "2 hours ago" },
  { name: "Tendai J. Bingudza", email: "tendai.bingudza@example.org", role: "registration", status: "Active", lastActive: "3 days ago" },
  { name: "Chef Lloyd Manjoro", email: "catering@example.org", role: "catering", status: "Invited", lastActive: "—" },
];

/* ------------------------------------------------------------------ */
/* Reports                                                             */
/* ------------------------------------------------------------------ */

export type ReportDefinition = {
  id: string;
  name: string;
  description: string;
  category: "Registrations" | "Finance" | "Accommodation" | "Catering" | "Attendance";
  /** Rows the report would currently return. */
  rows: number;
};

export function reportCatalogue(): ReportDefinition[] {
  const occupied = ROOMS.filter((r) => r.occupiedBy).length;
  return [
    { id: "R01", name: "Registration register", description: "Every couple with status, congregation and contact details.", category: "Registrations", rows: DEMO_REGISTRATIONS.length },
    { id: "R02", name: "Registrations by congregation", description: "Couple counts grouped by congregation and city.", category: "Registrations", rows: new Set(DEMO_REGISTRATIONS.map((r) => r.congregation)).size },
    { id: "R03", name: "Pending verification", description: "Registrations awaiting a treasurer decision on their proof of payment.", category: "Registrations", rows: AWAITING_PAYMENT.length },
    { id: "R04", name: "Payment register", description: "Every payment with method, reference and verification state.", category: "Finance", rows: PAYMENTS.length },
    { id: "R05", name: "Outstanding balances", description: "Couples with a balance due, ordered by amount.", category: "Finance", rows: DEMO_REGISTRATIONS.filter((r) => r.paid < r.total).length },
    { id: "R06", name: "Collections by method", description: "Totals split across bank transfer, EcoCash and cash.", category: "Finance", rows: 3 },
    { id: "R07", name: "Rooming list", description: "Room allocations per venue for handover to each provider.", category: "Accommodation", rows: occupied },
    { id: "R08", name: "Occupancy by venue", description: "Rooms occupied, available and out of service per venue.", category: "Accommodation", rows: VENUES.length },
    { id: "R09", name: "Self-arranged accommodation", description: "Couples organising their own lodging.", category: "Accommodation", rows: SELF_ARRANGED.length },
    { id: "R10", name: "Meal head counts", description: "Entitled and redeemed counts per service.", category: "Catering", rows: MEAL_PERIODS.length },
    { id: "R11", name: "Dietary requirements", description: "Requirement tallies for the kitchen — no medical detail.", category: "Catering", rows: DIETARY_TALLY.length },
    { id: "R12", name: "Credential issue log", description: "Lanyards and wristbands issued, per person.", category: "Attendance", rows: DEMO_REGISTRATIONS.filter((r) => r.paid > 0).length * 2 },
  ];
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function registrationById(coupleId: string): DemoRegistration | undefined {
  return DEMO_REGISTRATIONS.find((r) => r.coupleId === coupleId);
}

export function peopleFor(reg: DemoRegistration) {
  const [first, second] = splitCoupleName(reg.name);
  return [first, second];
}

export const CONFERENCE_LABEL = `${CONFERENCE.name} ${CONFERENCE.edition}`;

/* ------------------------------------------------------------------ */
/* Room allocation policy                                              */
/* ------------------------------------------------------------------ */

/**
 * A room is allocated only once the registration fee is paid IN FULL.
 *
 * A deposit secures the couple's place at the conference; it does not
 * hold a room. This keeps the church from committing inventory it has
 * not been paid for, and it is what the couple is told on their
 * accommodation card.
 */
export function isRoomEligible(reg: DemoRegistration): boolean {
  return reg.paid >= reg.total && reg.status === "Verified";
}

export type AllocationState =
  | "allocated"
  | "eligible_unallocated"
  | "awaiting_balance"
  | "awaiting_verification"
  | "self_arranged";

export function allocationState(reg: DemoRegistration): AllocationState {
  if (reg.accommodation === "Own arrangement") return "self_arranged";
  if (reg.status === "Pending verification") return "awaiting_verification";
  if (!isRoomEligible(reg)) return "awaiting_balance";
  const room = ROOMS.find((r) => r.occupiedBy === reg.coupleId);
  return room ? "allocated" : "eligible_unallocated";
}

export const ALLOCATION_COPY: Record<
  AllocationState,
  { label: string; tone: "green" | "orange" | "brand" | "neutral"; detail: string }
> = {
  allocated: { label: "Room allocated", tone: "green", detail: "Your room is confirmed. Details below." },
  eligible_unallocated: { label: "Awaiting allocation", tone: "brand", detail: "Your fee is paid in full. The accommodation team is assigning your room." },
  awaiting_balance: { label: "Balance due", tone: "orange", detail: "Rooms are allocated once the registration fee is paid in full. Settle the balance to be assigned one." },
  awaiting_verification: { label: "Payment being verified", tone: "orange", detail: "Once the Treasurer Couple confirms your payment, your room can be allocated." },
  self_arranged: { label: "Own arrangement", tone: "neutral", detail: "You told us you are arranging your own accommodation, so no room is held." },
};

/** The room assigned to a registration, if any. */
export function roomFor(coupleId: string): Room | undefined {
  return ROOMS.find((r) => r.occupiedBy === coupleId);
}

/**
 * Re-seat the demo inventory so it respects the full-payment rule:
 * deposit-only couples release their room back to the pool.
 */
for (const room of ROOMS) {
  if (!room.occupiedBy) continue;
  const reg = DEMO_REGISTRATIONS.find((r) => r.coupleId === room.occupiedBy);
  if (!reg || !isRoomEligible(reg)) room.occupiedBy = undefined;
}
