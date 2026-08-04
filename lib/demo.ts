/**
 * Deterministic demo data for the authenticated app (attendee + admin).
 * Hard-coded (no randomness) so server and client render identically.
 */

export const DEMO_COUPLE = {
  coupleId: "RCZ-2027-0428",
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
  total: 700,
  paid: 490,
  currency: "USD",
  schedule: [
    { id: "DEP-01", label: "Registration deposit", amount: 210, date: "2026-07-18", status: "Paid" },
    { id: "INS-02", label: "Instalment 2", amount: 280, date: "2026-11-01", status: "Paid" },
    { id: "INS-03", label: "Instalment 3", amount: 210, date: "2027-04-01", status: "Due" },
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
