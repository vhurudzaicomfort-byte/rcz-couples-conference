/**
 * Demo records for the tutorial recordings.
 *
 * Invented couples, invented congregations, invented references. Nothing
 * here touches the live database, and nothing filmed shows a real couple's
 * details — which is both what was asked for and the only safe way to
 * point a screen recorder at a console that holds people's payment
 * records.
 *
 * The figures are internally consistent on purpose: the reports chapter
 * walks through a worked example, and totals that do not add up teach the
 * wrong thing.
 */

export const TREASURER = {
  name: "Tendai Marufu",
  email: "treasurer@example.org",
  role: "TREASURER",
};

export const COUPLE_SESSION = {
  ref: "RCI-2027-0042",
  email: "tapiwa.and.rudo@example.org",
};

/** Six couples: three verified, two pending, one rejected. */
export const REGISTRATIONS = [
  {
    id: "d1", ref: "RCI-2027-0038", name: "Tapiwa & Rudo Chikafu",
    congregation: "Highfield", city: "Harare",
    totalUSD: 200, paidUSD: 200, status: "CONFIRMED",
  },
  {
    id: "d2", ref: "RCI-2027-0039", name: "Farai & Nyarai Muponda",
    congregation: "Pretoria", city: "Pretoria",
    totalUSD: 200, paidUSD: 200, status: "CONFIRMED",
  },
  {
    id: "d3", ref: "RCI-2027-0040", name: "Simba & Chiedza Nyoni",
    congregation: "Bulawayo Central", city: "Bulawayo",
    totalUSD: 200, paidUSD: 100, status: "PENDING_VERIFICATION",
  },
  {
    id: "d4", ref: "RCI-2027-0041", name: "Tatenda & Memory Sibanda",
    congregation: "Highfield", city: "Harare",
    totalUSD: 200, paidUSD: 0, status: "PENDING_VERIFICATION",
  },
  {
    id: "d5", ref: "RCI-2027-0042", name: "Munyaradzi & Shamiso Dube",
    congregation: "Gweru", city: "Gweru",
    totalUSD: 200, paidUSD: 100, status: "PENDING_VERIFICATION",
  },
  {
    id: "d6", ref: "RCI-2027-0043", name: "Kudzai & Anesu Moyo",
    congregation: "Masvingo", city: "Masvingo",
    totalUSD: 200, paidUSD: 200, status: "CONFIRMED",
  },
];

/** The payment the treasurer chapter actually verifies on camera. */
export const PENDING_PAYMENT = {
  id: "p-d4",
  registrationRef: "RCI-2027-0041",
  couple: "Tatenda & Memory Sibanda",
  method: "BANK_TRANSFER",
  amountUSD: 100,
  reference: "FBC 4471920",
  status: "PENDING",
  submittedAt: "2027-02-14T09:12:00.000Z",
};

export const ADMIN_OVERVIEW = {
  kpis: {
    registrations: 6,
    collectedUSD: 800,
    outstandingUSD: 400,
    checkedIn: 0,
  },
  capacity: { registered: 6, capacity: 400 },
  status: { verified: 3, pending: 2, partPaid: 1 },
  registrationsByDay: [
    { day: "2027-02-08", count: 1 },
    { day: "2027-02-09", count: 0 },
    { day: "2027-02-10", count: 2 },
    { day: "2027-02-11", count: 1 },
    { day: "2027-02-12", count: 0 },
    { day: "2027-02-13", count: 1 },
    { day: "2027-02-14", count: 1 },
  ],
  occupancy: [
    { label: "Shared", value: 4 },
    { label: "Own arrangement", value: 2 },
  ],
  activity: [
    { kind: "payment", label: "Proof of payment received", detail: "RCI-2027-0041 · Tatenda & Memory Sibanda", at: "2027-02-14T09:12:00.000Z" },
    { kind: "registration", label: "New registration", detail: "RCI-2027-0043 · Kudzai & Anesu Moyo", at: "2027-02-14T07:40:00.000Z" },
    { kind: "payment", label: "Payment verified", detail: "RCI-2027-0039 · Farai & Nyarai Muponda", at: "2027-02-13T16:05:00.000Z" },
  ],
};

/** The worked example the reports chapter reads out loud. */
export const REPORT_ROWS = [
  { congregation: "Highfield", city: "Harare", couples: 2, collectedUSD: 200 },
  { congregation: "Pretoria", city: "Pretoria", couples: 1, collectedUSD: 200 },
  { congregation: "Bulawayo Central", city: "Bulawayo", couples: 1, collectedUSD: 100 },
  { congregation: "Gweru", city: "Gweru", couples: 1, collectedUSD: 100 },
  { congregation: "Masvingo", city: "Masvingo", couples: 1, collectedUSD: 200 },
];

/** The signed-in couple for the registrant tutorial. */
export const PORTAL_ME = {
  ref: "RCI-2027-0042",
  status: "PENDING_VERIFICATION",
  couple: {
    s1Name: "Munyaradzi Dube",
    s2Name: "Shamiso Dube",
    displayName: "Munyaradzi & Shamiso Dube",
    email: "tapiwa.and.rudo@example.org",
    phone: "+263 77 000 0000",
    congregation: "Gweru",
    city: "Gweru",
    accommodation: "SHARED",
    transport: "OWN",
    dietary: [],
    registeredAt: "2027-02-10T08:00:00.000Z",
  },
  money: { totalUSD: 200, paidUSD: 100, balanceUSD: 100, fullySettled: false },
  payments: [
    {
      id: "pm1", method: "BANK_TRANSFER", amountUSD: 100, confirmedUSD: 100,
      status: "VERIFIED", reference: "FBC 4471888",
      createdAt: "2027-02-10T08:02:00.000Z",
      reviewedAt: "2027-02-11T10:30:00.000Z",
    },
  ],
  tickets: [],
  room: null,
};

/** The same couple once they are paid in full — used for the ticket step. */
export const PORTAL_ME_SETTLED = {
  ...PORTAL_ME,
  status: "CONFIRMED",
  money: { totalUSD: 200, paidUSD: 200, balanceUSD: 0, fullySettled: true },
  payments: [
    ...PORTAL_ME.payments,
    {
      id: "pm2", method: "ECOCASH", amountUSD: 100, confirmedUSD: 100,
      status: "VERIFIED", reference: "EC 88213445",
      createdAt: "2027-02-14T09:00:00.000Z",
      reviewedAt: "2027-02-14T15:20:00.000Z",
    },
  ],
  tickets: [
    { code: "RCI27-7FQ2-K4M9", personRef: "S1" },
    { code: "RCI27-7FQ2-P8T3", personRef: "S2" },
  ],
};

/** The finance queue the treasurer chapter works through. */
export const FINANCE = {
  summary: {
    registrations: 6, verified: 3, pending: 2, partPaid: 1,
    collectedUSD: 800, expectedUSD: 1200, outstandingUSD: 400,
  },
  queue: [
    {
      paymentId: "p-d4", registrationId: "d4", ref: "RCI-2027-0041",
      couple: "Tatenda & Memory Sibanda", congregation: "Highfield",
      email: "sibanda@example.org", phone: "+263 77 000 0041",
      method: "BANK_TRANSFER", amountUSD: 100, reference: "FBC 4471920",
      submittedAt: "2027-02-14T09:12:00.000Z",
      totalUSD: 200, paidUSD: 0,
      pop: { url: "/api/admin/pop/demo", mimeType: "image/png", filename: "transfer.png" },
    },
    {
      paymentId: "p-d5", registrationId: "d5", ref: "RCI-2027-0042",
      couple: "Munyaradzi & Shamiso Dube", congregation: "Gweru",
      email: "dube@example.org", phone: "+263 77 000 0042",
      method: "ECOCASH", amountUSD: 100, reference: "EC 88213445",
      submittedAt: "2027-02-14T07:40:00.000Z",
      totalUSD: 200, paidUSD: 100,
      pop: { url: "/api/admin/pop/demo", mimeType: "image/png", filename: "ecocash.png" },
    },
  ],
};

/** Sign-ups by congregation, the worked example in the reports chapter. */
export const REPORT_SIGNUPS = {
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
  rows: REPORT_ROWS.map((r) => ({
    congregation: r.congregation, city: r.city,
    couples: r.couples, collected: r.collectedUSD,
  })),
};
