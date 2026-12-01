/**
 * Service-provider portal data.
 *
 * The portal is scoped: a provider only ever sees their own work orders,
 * invoices, schedule and messages, and only the attendee fields their
 * category actually needs. The demo signs in as the accommodation
 * partner, which is why the work orders below are lodging-shaped.
 */

import { CONFERENCE } from "@/lib/conference";
import { occupancyByVenue } from "@/lib/data/operations";

export type WorkOrderStatus =
  | "Assigned"
  | "Accepted"
  | "In progress"
  | "Submitted"
  | "Approved";

export type WorkOrderPriority = "Routine" | "Important" | "Urgent";

export type WorkOrder = {
  id: string;
  title: string;
  description: string;
  priority: WorkOrderPriority;
  due: string;
  status: WorkOrderStatus;
  /** Evidence must be attached before it can be submitted for approval. */
  requiresEvidence: boolean;
  evidenceAttached?: string;
  checklist: { label: string; done: boolean }[];
};

export const WORK_ORDERS: WorkOrder[] = [
  {
    id: "WO-1041",
    title: "Confirm room block for arrival day",
    description:
      "Hold and confirm the allocated rooms for couples arriving Friday 9 July, and return the final rooming list.",
    priority: "Urgent",
    due: "2027-07-02",
    status: "In progress",
    requiresEvidence: true,
    checklist: [
      { label: "Receive rooming list from conference office", done: true },
      { label: "Confirm room numbers against allocation", done: true },
      { label: "Return signed confirmation", done: false },
    ],
  },
  {
    id: "WO-1042",
    title: "Prepare early check-in for 12:00",
    description:
      "Registration opens at midday on Day 1. Rooms must be serviced and keys ready before couples arrive.",
    priority: "Important",
    due: "2027-07-09",
    status: "Accepted",
    requiresEvidence: false,
    checklist: [
      { label: "Service all allocated rooms", done: false },
      { label: "Prepare key envelopes by couple ID", done: false },
      { label: "Brief front desk on conference arrivals", done: false },
    ],
  },
  {
    id: "WO-1043",
    title: "Accessible room for mobility requirement",
    description:
      "One couple has a ground-floor requirement. Confirm which room is allocated and that access is step-free.",
    priority: "Urgent",
    due: "2027-06-20",
    status: "Assigned",
    requiresEvidence: true,
    checklist: [
      { label: "Identify suitable ground-floor room", done: false },
      { label: "Verify step-free route from car park", done: false },
      { label: "Photograph access route as evidence", done: false },
    ],
  },
  {
    id: "WO-1038",
    title: "Submit rate confirmation for 2027",
    description:
      "Provide written confirmation of the agreed per-night rate for the conference block.",
    priority: "Routine",
    due: "2027-05-30",
    status: "Approved",
    requiresEvidence: true,
    evidenceAttached: "rate-confirmation-2027.pdf",
    checklist: [
      { label: "Prepare rate letter", done: true },
      { label: "Sign and submit", done: true },
    ],
  },
  {
    id: "WO-1039",
    title: "Housekeeping schedule for conference days",
    description:
      "Share the servicing schedule so it does not clash with plenary sessions.",
    priority: "Routine",
    due: "2027-06-28",
    status: "Submitted",
    requiresEvidence: true,
    evidenceAttached: "housekeeping-schedule.pdf",
    checklist: [
      { label: "Draft schedule around session times", done: true },
      { label: "Submit for approval", done: true },
    ],
  },
];

export const STATUS_FLOW: WorkOrderStatus[] = [
  "Assigned",
  "Accepted",
  "In progress",
  "Submitted",
  "Approved",
];

/** The provider may advance an order one step at a time. */
export function nextStatus(s: WorkOrderStatus): WorkOrderStatus | null {
  const i = STATUS_FLOW.indexOf(s);
  // Approval is the conference office's decision, never the provider's.
  if (i < 0 || i >= STATUS_FLOW.length - 2) return null;
  return STATUS_FLOW[i + 1];
}

export type Invoice = {
  id: string;
  reference: string;
  description: string;
  amountUSD: number;
  issued: string;
  due: string;
  status: "Draft" | "Submitted" | "Approved" | "Paid" | "Query";
  purchaseOrder?: string;
  queryNote?: string;
};

export const INVOICES: Invoice[] = [
  { id: "INV-204", reference: "CLR/2027/04", description: "Deposit — conference room block", amountUSD: 1800, issued: "2027-05-02", due: "2027-05-16", status: "Paid", purchaseOrder: "PO-0091" },
  { id: "INV-211", reference: "CLR/2027/07", description: "Accommodation — Day 1 to Day 3 (confirmed rooms)", amountUSD: 4260, issued: "2027-06-18", due: "2027-07-18", status: "Approved", purchaseOrder: "PO-0104" },
  { id: "INV-217", reference: "CLR/2027/09", description: "Additional rooms — late confirmations", amountUSD: 720, issued: "2027-06-28", due: "2027-07-28", status: "Submitted", purchaseOrder: "PO-0104" },
  { id: "INV-219", reference: "CLR/2027/10", description: "Conference hall hire — Day 2 evening", amountUSD: 350, issued: "2027-06-30", due: "2027-07-30", status: "Query", queryNote: "Hall hire was included in the room block rate. Please confirm or withdraw." },
  { id: "INV-222", reference: "CLR/2027/11", description: "Housekeeping — extended service hours", amountUSD: 180, issued: "2027-07-01", due: "2027-08-01", status: "Draft" },
];

export type ScheduleEntry = {
  id: string;
  day: string;
  date: string;
  time: string;
  title: string;
  detail: string;
  kind: "Arrival" | "Service" | "Session" | "Departure";
};

export const PROVIDER_SCHEDULE: ScheduleEntry[] = [
  { id: "S1", day: "Day 1", date: "Fri, 9 July", time: "12:00", title: "Couples arrive & check in", detail: "Registration desk opens in the main hall. Keys issued by couple ID.", kind: "Arrival" },
  { id: "S2", day: "Day 1", date: "Fri, 9 July", time: "18:00", title: "Welcome dinner", detail: "Dining hall. Head count confirmed two days prior.", kind: "Service" },
  { id: "S3", day: "Day 1", date: "Fri, 9 July", time: "19:30", title: "Opening worship", detail: "Main hall — no servicing during this window.", kind: "Session" },
  { id: "S4", day: "Day 2", date: "Sat, 10 July", time: "07:00", title: "Breakfast service", detail: "Dining hall.", kind: "Service" },
  { id: "S5", day: "Day 2", date: "Sat, 10 July", time: "09:00", title: "Morning plenary", detail: "Housekeeping window opens once rooms are vacated.", kind: "Session" },
  { id: "S6", day: "Day 2", date: "Sat, 10 July", time: "13:00", title: "Lunch service", detail: "Dining hall.", kind: "Service" },
  { id: "S7", day: "Day 3", date: "Sun, 11 July", time: "07:00", title: "Breakfast service", detail: "Dining hall.", kind: "Service" },
  { id: "S8", day: "Day 3", date: "Sun, 11 July", time: "13:00", title: "Farewell lunch & departure", detail: "Rooms vacated by 11:00. Late checkout by arrangement only.", kind: "Departure" },
];

export type ProviderMessage = {
  id: string;
  from: string;
  role: string;
  sentAt: string;
  body: string;
  fromProvider: boolean;
};

export const PROVIDER_MESSAGES: ProviderMessage[] = [
  { id: "MSG-1", from: "Unesu N. Bingudza", role: "Conference Administrator", sentAt: "2027-06-18 09:12", body: "Good morning. The confirmed rooming list for the conference block is attached to WO-1041. Please check the room numbers against your own system and confirm.", fromProvider: false },
  { id: "MSG-2", from: "Clevers Lakeside Resort", role: "Accommodation partner", sentAt: "2027-06-18 11:40", body: "Received, thank you. We have matched all but two allocations — rooms 114 and 118 are being serviced that week. We will propose alternatives today.", fromProvider: true },
  { id: "MSG-3", from: "Unesu N. Bingudza", role: "Conference Administrator", sentAt: "2027-06-18 14:02", body: "Understood. Please keep the two couples on the same floor if you can — they are travelling together from Bulawayo.", fromProvider: false },
  { id: "MSG-4", from: "Clevers Lakeside Resort", role: "Accommodation partner", sentAt: "2027-06-19 08:05", body: "Done — both moved to 121 and 122, same floor, lake side. Updated confirmation uploaded to the work order.", fromProvider: true },
  { id: "MSG-5", from: "Mr Rex Garatidye", role: "Treasurer", sentAt: "2027-06-30 16:20", body: "Invoice CLR/2027/10 has been queried. Our record shows hall hire was included in the agreed room-block rate. Please confirm or withdraw that line.", fromProvider: false },
];

/** Headline numbers for the provider dashboard. */
export function providerSummary() {
  const venue = occupancyByVenue().find(
    (v) => v.venue === "Clevers Lakeside Resort",
  );
  return {
    venue: venue?.venue ?? CONFERENCE.venue,
    roomsAllocated: venue?.occupied ?? 0,
    roomsTotal: venue?.total ?? 0,
    openWorkOrders: WORK_ORDERS.filter((w) => w.status !== "Approved").length,
    awaitingApproval: WORK_ORDERS.filter((w) => w.status === "Submitted").length,
    invoicesOutstanding: INVOICES.filter(
      (i) => i.status === "Approved" || i.status === "Submitted",
    ).reduce((s, i) => s + i.amountUSD, 0),
    queries: INVOICES.filter((i) => i.status === "Query").length,
  };
}
