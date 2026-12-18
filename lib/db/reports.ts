import "server-only";

import { query } from "./client";

/**
 * Reports, read from the conference database.
 *
 * These were built from DEMO_REGISTRATIONS, so every export — including the
 * finance reconciliation — produced invented couples and invented totals in
 * a real .xlsx file. A spreadsheet gets forwarded and quoted, which makes
 * that worse than a wrong number on a screen.
 *
 * Each report declares its own columns, so the Excel and PDF writers can
 * label headings properly and format money as money without knowing
 * anything about the subject.
 */

export type ColumnType = "text" | "money" | "number" | "date";

export type ReportColumn = {
  key: string;
  label: string;
  type?: ColumnType;
};

export type ReportResult = {
  id: string;
  name: string;
  description: string;
  category: string;
  columns: ReportColumn[];
  rows: Record<string, string | number | null>[];
  /** Set when the underlying feature has no data source yet. */
  unavailable?: string;
};

type Def = Omit<ReportResult, "rows"> & {
  run?: () => Promise<Record<string, string | number | null>[]>;
};

const money = (cents: unknown) => Number(cents ?? 0) / 100;

const DEFS: Def[] = [
  {
    id: "R01",
    name: "Registration register",
    description: "Every couple with status, congregation and contact details.",
    category: "Registrations",
    columns: [
      { key: "ref", label: "Reference" },
      { key: "couple", label: "Couple" },
      { key: "congregation", label: "Congregation" },
      { key: "city", label: "City" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "status", label: "Status" },
      { key: "paid", label: "Paid", type: "money" },
      { key: "total", label: "Fee", type: "money" },
      { key: "registered", label: "Registered", type: "date" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT ref, s1_name || ' & ' || s2_name AS couple, congregation, city,
                  email, phone, status, paid_cents, total_cents, created_at
             FROM registration WHERE status <> 'CANCELLED'
            ORDER BY created_at`,
        )
      ).map((r) => ({
        ref: r.ref as string,
        couple: r.couple as string,
        congregation: r.congregation as string,
        city: (r.city as string) ?? "",
        email: r.email as string,
        phone: (r.phone as string) ?? "",
        status: r.status as string,
        paid: money(r.paid_cents),
        total: money(r.total_cents),
        registered: (r.created_at as Date)?.toISOString().slice(0, 10) ?? "",
      })),
  },
  {
    id: "R02",
    name: "Registrations by congregation",
    description: "Couple counts grouped by congregation and city.",
    category: "Registrations",
    columns: [
      { key: "congregation", label: "Congregation" },
      { key: "city", label: "City" },
      { key: "couples", label: "Couples", type: "number" },
      { key: "collected", label: "Collected", type: "money" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT congregation, coalesce(max(city), '') AS city,
                  count(*)::int AS couples, sum(paid_cents)::bigint AS paid_cents
             FROM registration WHERE status <> 'CANCELLED'
            GROUP BY congregation ORDER BY count(*) DESC, congregation`,
        )
      ).map((r) => ({
        congregation: r.congregation as string,
        city: r.city as string,
        couples: Number(r.couples),
        collected: money(r.paid_cents),
      })),
  },
  {
    id: "R03",
    name: "Pending verification",
    description: "Proofs of payment awaiting a treasurer decision.",
    category: "Registrations",
    columns: [
      { key: "ref", label: "Reference" },
      { key: "couple", label: "Couple" },
      { key: "method", label: "Method" },
      { key: "claimed", label: "Amount claimed", type: "money" },
      { key: "reference", label: "Payment reference" },
      { key: "submitted", label: "Submitted", type: "date" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT r.ref, r.s1_name || ' & ' || r.s2_name AS couple,
                  p.method, p.amount_cents, p.reference, p.created_at
             FROM payment p JOIN registration r ON r.id = p.registration_id
            WHERE p.status = 'PENDING' ORDER BY p.created_at`,
        )
      ).map((r) => ({
        ref: r.ref as string,
        couple: r.couple as string,
        method: String(r.method).toLowerCase().replace(/_/g, " "),
        claimed: money(r.amount_cents),
        reference: (r.reference as string) ?? "",
        submitted: (r.created_at as Date)?.toISOString().slice(0, 10) ?? "",
      })),
  },
  {
    id: "R04",
    name: "Payment register",
    description: "Every payment with method, reference and verification state.",
    category: "Finance",
    columns: [
      { key: "ref", label: "Reference" },
      { key: "couple", label: "Couple" },
      { key: "method", label: "Method" },
      { key: "claimed", label: "Claimed", type: "money" },
      { key: "confirmed", label: "Confirmed", type: "money" },
      { key: "status", label: "Status" },
      { key: "reference", label: "Payment reference" },
      { key: "submitted", label: "Submitted", type: "date" },
      { key: "reviewed", label: "Reviewed", type: "date" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT r.ref, r.s1_name || ' & ' || r.s2_name AS couple, p.method,
                  p.amount_cents, p.confirmed_cents, p.status, p.reference,
                  p.created_at, p.reviewed_at
             FROM payment p JOIN registration r ON r.id = p.registration_id
            ORDER BY p.created_at`,
        )
      ).map((r) => ({
        ref: r.ref as string,
        couple: r.couple as string,
        method: String(r.method).toLowerCase().replace(/_/g, " "),
        claimed: money(r.amount_cents),
        confirmed: r.confirmed_cents === null ? null : money(r.confirmed_cents),
        status: r.status as string,
        reference: (r.reference as string) ?? "",
        submitted: (r.created_at as Date)?.toISOString().slice(0, 10) ?? "",
        reviewed: (r.reviewed_at as Date)?.toISOString().slice(0, 10) ?? "",
      })),
  },
  {
    id: "R05",
    name: "Outstanding balances",
    description: "Couples with a balance due, largest first.",
    category: "Finance",
    columns: [
      { key: "ref", label: "Reference" },
      { key: "couple", label: "Couple" },
      { key: "congregation", label: "Congregation" },
      { key: "email", label: "Email" },
      { key: "paid", label: "Paid", type: "money" },
      { key: "total", label: "Fee", type: "money" },
      { key: "balance", label: "Balance due", type: "money" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT ref, s1_name || ' & ' || s2_name AS couple, congregation, email,
                  paid_cents, total_cents, (total_cents - paid_cents) AS balance_cents
             FROM registration
            WHERE status <> 'CANCELLED' AND paid_cents < total_cents
            ORDER BY (total_cents - paid_cents) DESC`,
        )
      ).map((r) => ({
        ref: r.ref as string,
        couple: r.couple as string,
        congregation: r.congregation as string,
        email: r.email as string,
        paid: money(r.paid_cents),
        total: money(r.total_cents),
        balance: money(r.balance_cents),
      })),
  },
  {
    id: "R06",
    name: "Collections by method",
    description: "Verified totals split across each payment method.",
    category: "Finance",
    columns: [
      { key: "method", label: "Method" },
      { key: "payments", label: "Payments", type: "number" },
      { key: "collected", label: "Collected", type: "money" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT method, count(*)::int AS payments,
                  coalesce(sum(confirmed_cents), 0)::bigint AS cents
             FROM payment WHERE status = 'VERIFIED'
            GROUP BY method ORDER BY sum(confirmed_cents) DESC NULLS LAST`,
        )
      ).map((r) => ({
        method: String(r.method).toLowerCase().replace(/_/g, " "),
        payments: Number(r.payments),
        collected: money(r.cents),
      })),
  },
  {
    id: "R07",
    name: "Rooming list",
    description: "Room allocations per venue, for handover to each provider.",
    category: "Accommodation",
    columns: [
      { key: "venue", label: "Venue" },
      { key: "room", label: "Room" },
      { key: "type", label: "Room type" },
      { key: "couple", label: "Couple" },
      { key: "ref", label: "Reference" },
      { key: "phone", label: "Phone" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT a.venue, a.room_number, a.room_type,
                  r.s1_name || ' & ' || r.s2_name AS couple, r.ref, r.phone
             FROM room_allocation a JOIN registration r ON r.id = a.registration_id
            WHERE a.released_at IS NULL
            ORDER BY a.venue, a.room_number`,
        )
      ).map((r) => ({
        venue: r.venue as string,
        room: r.room_number as string,
        type: (r.room_type as string) ?? "",
        couple: r.couple as string,
        ref: r.ref as string,
        phone: (r.phone as string) ?? "",
      })),
  },
  {
    id: "R08",
    name: "Occupancy by venue",
    description: "Rooms allocated per venue.",
    category: "Accommodation",
    columns: [
      { key: "venue", label: "Venue" },
      { key: "allocated", label: "Rooms allocated", type: "number" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT venue, count(*)::int AS allocated
             FROM room_allocation WHERE released_at IS NULL
            GROUP BY venue ORDER BY venue`,
        )
      ).map((r) => ({
        venue: r.venue as string,
        allocated: Number(r.allocated),
      })),
  },
  {
    id: "R09",
    name: "Self-arranged accommodation",
    description: "Couples organising their own lodging.",
    category: "Accommodation",
    columns: [
      { key: "ref", label: "Reference" },
      { key: "couple", label: "Couple" },
      { key: "congregation", label: "Congregation" },
      { key: "accommodation", label: "Stated arrangement" },
      { key: "phone", label: "Phone" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT ref, s1_name || ' & ' || s2_name AS couple, congregation,
                  accommodation, phone
             FROM registration
            WHERE status <> 'CANCELLED'
              AND accommodation NOT ILIKE '%clevers%'
            ORDER BY congregation, ref`,
        )
      ).map((r) => ({
        ref: r.ref as string,
        couple: r.couple as string,
        congregation: r.congregation as string,
        accommodation: r.accommodation as string,
        phone: (r.phone as string) ?? "",
      })),
  },
  {
    id: "R10",
    name: "Meal head counts",
    description: "Entitled and redeemed counts per service.",
    category: "Catering",
    columns: [{ key: "service", label: "Service" }],
    // Honest about it: meal services are not modelled yet, so this returns
    // nothing rather than a plausible invention.
    unavailable:
      "Meal services are not recorded yet, so there is nothing to report. Dietary requirements are available in R11.",
  },
  {
    id: "R11",
    name: "Dietary requirements",
    description: "Requirement tallies for the kitchen — no medical detail.",
    category: "Catering",
    columns: [
      { key: "requirement", label: "Requirement" },
      { key: "people", label: "People", type: "number" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT requirement, count(*)::int AS people FROM (
             SELECT s1_dietary AS requirement FROM registration WHERE status <> 'CANCELLED'
             UNION ALL
             SELECT s2_dietary FROM registration WHERE status <> 'CANCELLED'
           ) t
           WHERE btrim(coalesce(requirement, '')) <> ''
           GROUP BY requirement ORDER BY count(*) DESC`,
        )
      ).map((r) => ({
        requirement: r.requirement as string,
        people: Number(r.people),
      })),
  },
  {
    id: "R12",
    name: "Credential issue log",
    description: "Lanyards and wristbands issued, per person.",
    category: "Attendance",
    columns: [
      { key: "code", label: "Credential code" },
      { key: "person", label: "Person" },
      { key: "couple", label: "Couple" },
      { key: "ref", label: "Reference" },
      { key: "issued", label: "Issued", type: "date" },
    ],
    run: async () =>
      (
        await query<Record<string, unknown>>(
          `SELECT c.code, c.person_ref,
                  r.s1_name || ' & ' || r.s2_name AS couple, r.ref,
                  c.issued_at, r.s1_name, r.s2_name
             FROM credential c JOIN registration r ON r.id = c.registration_id
            ORDER BY r.ref, c.person_ref`,
        )
      ).map((r) => ({
        code: r.code as string,
        person:
          r.person_ref === "S1"
            ? (r.s1_name as string)
            : r.person_ref === "S2"
              ? (r.s2_name as string)
              : (r.person_ref as string),
        couple: r.couple as string,
        ref: r.ref as string,
        issued: (r.issued_at as Date)?.toISOString().slice(0, 10) ?? "",
      })),
  },
];

export function reportDefinitions() {
  return DEFS.map(({ run: _run, ...rest }) => rest);
}

export async function runReport(id: string): Promise<ReportResult | null> {
  const def = DEFS.find((d) => d.id === id);
  if (!def) return null;
  const { run, ...rest } = def;
  if (!run) return { ...rest, rows: [] };
  return { ...rest, rows: await run() };
}
