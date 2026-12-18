/**
 * Central source of truth for public-facing conference content.
 * Keeping this in one module makes copy edits trivial and keeps every
 * section of the marketing site consistent.
 */

export const CONFERENCE = {
  name: "Reformed Church International Annual Couples Conference",
  shortName: "Reformed Church International",
  year: 2027,
  edition: "2027",
  theme: "Loving, Leaving and Cleaving",
  tagline:
    "Three days of worship, teaching, and fellowship for couples, hosted on the shores of Lake Mutirikwi at Clevers Lakeside Resort.",
  startDate: "2027-07-09T09:00:00+02:00",
  endDate: "2027-07-11T16:00:00+02:00",
  dateLabel: "9 – 11 July 2027",
  dayCount: 3,
  nightCount: 2,
  venue: "Clevers Lakeside Resort",
  venueRegion: "Masvingo, Zimbabwe",
  /**
   * The camping fee is the conference fee and EXCLUDES accommodation —
   * couples choose and pay for lodging separately (see ACCOMMODATION_OPTIONS).
   */
  priceUSD: 200,
  priceLabel: "USD $200",
  priceUnit: "per couple, excluding accommodation",
  depositPercent: 50,
  depositUSD: 100,
  depositLabel: "USD $100",
  registrationCloses: "2027-06-15",
  seatsTotal: 600,
  host: "Reformed Church International",
} as const;

/**
 * Official enquiry contacts. `tel` is E.164 (for tel: links); `wa` is the
 * digits-only form for wa.me WhatsApp links; `display` is the human format.
 */
export type Contact = {
  name: string;
  role: string;
  /** Omit the phone fields until a number is officially confirmed. */
  display?: string;
  tel?: string;
  wa?: string;
};

/**
 * Conference sponsors and partners.
 *
 * Empty until an organisation has actually confirmed. The sponsors section
 * reads this list: while it is empty it shows a "coming soon" panel and an
 * invitation to enquire, and it switches to real logos the moment entries
 * are added. Never add a name here that has not agreed to appear.
 */
export type Sponsor = {
  name: string;
  /**
   * Path under /public, e.g. /images/sponsors/acme.svg
   *
   * Optional on purpose. A partner is often confirmed before their artwork
   * arrives, and the section renders their name as a wordmark until it does.
   * Drawing a stand-in logo would be inventing someone else's brand mark, so
   * the name is set in our own type instead and swapped for the real file
   * when they send it.
   */
  logo?: string;
  /** Light-on-dark version, shown when the card's contrast inverts. */
  logoDark?: string;
  url?: string;
  tier?: "principal" | "supporting" | "partner";
  /** How they are credited, e.g. "Digital Partner". */
  role?: string;
  /** One short line on what they gave. */
  contribution?: string;
};

/**
 * Sponsorship tiers.
 *
 * Every amount is TBA, and that is the honest state: the committee has not
 * set figures. Publishing invented prices would commit the church to terms
 * it has not agreed, and a sponsor who later saw different numbers would
 * rightly feel misled. The benefits below describe what the conference can
 * actually deliver — a website, a delegate pack, a platform, a programme —
 * and nothing that depends on a venue or print run not yet booked.
 *
 * Order is deliberate: highest tier first, because that is how the public
 * page and the admin summary both group them.
 */
export type SponsorTierId = "platinum" | "gold" | "silver" | "bronze";

export type SponsorTier = {
  id: SponsorTierId;
  name: string;
  /** Kept as a string: there is no figure yet, and 0 would be a lie. */
  amount: string;
  summary: string;
  benefits: string[];
};

export const SPONSOR_TIERS: SponsorTier[] = [
  {
    id: "platinum",
    name: "Platinum",
    amount: "TBA",
    summary: "Principal partner of the conference.",
    benefits: [
      "Top billing on this website, the programme and the delegate pack",
      "Acknowledgement from the platform at every main session",
      "Your logo on conference banners and backdrops",
      "A speaking moment during the opening or closing session",
      "Sponsored places for couples who cannot meet the fee",
    ],
  },
  {
    id: "gold",
    name: "Gold",
    amount: "TBA",
    summary: "Major partner, prominently credited throughout.",
    benefits: [
      "Prominent placement on this website and in the delegate pack",
      "Acknowledgement from the platform at main sessions",
      "Your logo on conference banners",
      "Sponsored places for couples who cannot meet the fee",
    ],
  },
  {
    id: "silver",
    name: "Silver",
    amount: "TBA",
    summary: "Supporting partner of the 2027 gathering.",
    benefits: [
      "Your name and logo on this website",
      "Listing in the conference programme",
      "Acknowledgement from the platform",
    ],
  },
  {
    id: "bronze",
    name: "Bronze",
    amount: "TBA",
    summary: "Friend of the conference.",
    benefits: [
      "Your name and logo on this website",
      "Listing in the conference programme",
    ],
  },
];

export const SPONSORS: Sponsor[] = [
  {
    name: "Mono Digital",
    role: "Digital Partner",
    contribution: "Donated the conference platform",
    tier: "principal",
    logo: "/images/sponsors/mono-digital.png",
    logoDark: "/images/sponsors/mono-digital-white.png",
  },
];

/**
 * The previous conference, used as social proof for 2027.
 *
 * The photographs are the church's own, taken at the 2026 gathering, which
 * is why nothing here is described in terms the church has not confirmed:
 * no attendance figures, no quotes attributed to anyone, no claims about
 * what the weekend achieved. Captions say only what the picture shows.
 */
export const PAST_EDITION = {
  year: 2026,
  venue: "Montclair Resort & Conference",
  region: "Nyanga, Zimbabwe",
  invitation:
    "The couples in these photographs were strangers to one another on the Friday. Come and see what three days together can do.",
  gallery: [
    {
      src: "/images/highlights-2026/couple-banner.webp",
      alt: "A couple at the 2026 Couples Conference at Montclair Resort, Nyanga",
      caption: "Arrivals — Montclair Resort, Nyanga",
    },
    {
      src: "/images/highlights-2026/group-six.webp",
      alt: "Six delegates together at the 2026 Couples Conference",
      caption: "Friendships that outlasted the weekend",
    },
    {
      src: "/images/highlights-2026/group-four.webp",
      alt: "Two couples together at the 2026 Couples Conference",
      caption: "Two couples, one table, three days",
    },
  ],
} as const;

/**
 * Official Reformed Church International social accounts.
 *
 * A link is published only when its `href` is set. An entry left empty is
 * hidden rather than rendered as a dead "#" link, and a guessed URL is
 * worse than none: sending a congregation to an account that is not the
 * church's own is a real harm, so these are filled in only from addresses
 * the church has confirmed.
 */
export type SocialLink = {
  key: "facebook" | "instagram" | "youtube" | "tiktok" | "x";
  label: string;
  /** The full https:// URL of the official account. Empty = not published. */
  href: string;
};

export const SOCIAL_LINKS: SocialLink[] = [
  // The RCISA Pretoria congregation's page. It is not the denomination's
  // own page and not the conference's, so the label says whose it is —
  // a bare "Facebook" icon would imply couples were being sent to an
  // official conference account that does not exist.
  {
    key: "facebook",
    label: "Facebook — Reformed Church International South Africa, Pretoria Congregation",
    href: "https://www.facebook.com/RCISAPTACongregation",
  },
  { key: "instagram", label: "Instagram", href: "" },
  { key: "youtube", label: "YouTube", href: "" },
  { key: "tiktok", label: "TikTok", href: "" },
  { key: "x", label: "X", href: "" },
];

/** Only the accounts that have actually been published. */
export const PUBLISHED_SOCIAL_LINKS = SOCIAL_LINKS.filter((s) =>
  s.href.trim().startsWith("https://"),
);

/**
 * General enquiry contacts.
 *
 * Empty until a number is officially published. Everything that renders
 * this list hides itself when it is empty rather than showing an empty
 * "Enquiries" heading, so the site stays tidy with no contacts set.
 */
export const CONTACTS: Contact[] = [];

/**
 * Mr Rex & Mrs Yvonne Garatidye serve as the Treasurer Couple — they
 * verify every proof of payment before a registration is confirmed.
 */
export const TREASURER_COUPLE: Contact[] = [
  {
    name: "Mr Rex Garatidye",
    role: "Treasurer Couple",
    display: "+263 77 285 7096",
    tel: "+263772857096",
    wa: "263772857096",
  },
  {
    name: "Mrs Yvonne Garatidye",
    role: "Treasurer Couple",
    display: "+263 77 271 7757",
    tel: "+263772717757",
    wa: "263772717757",
  },
];

/** How the Treasurer Couple is referred to in prose. */
export const TREASURER_COUPLE_LABEL = "Mr Rex & Mrs Yvonne Garatidye";

/**
 * Mr & Mrs Mutswakatira serve as the Secretary Couple.
 *
 * Only one contact number has been supplied for the couple, so they
 * publish as a single entry rather than inventing a second line.
 */
export const SECRETARY_COUPLE: Contact[] = [
  {
    name: "Mr & Mrs Mutswakatira",
    role: "Secretary Couple",
    display: "+263 77 288 2908",
    tel: "+263772882908",
    wa: "263772882908",
  },
];

/** How the Secretary Couple is referred to in prose. */
export const SECRETARY_COUPLE_LABEL = "Mr & Mrs Mutswakatira";

export type Highlight = {
  title: string;
  description: string;
  icon: string; // lucide icon name
};

export const HIGHLIGHTS: Highlight[] = [
  {
    title: "Inspiring Speakers",
    description:
      "Seasoned pastors and marriage mentors sharing wisdom drawn from decades of ministry.",
    icon: "Mic",
  },
  {
    title: "Marriage Enrichment",
    description:
      "Practical, grace-filled sessions on communication, intimacy, finances, and purpose.",
    icon: "HeartHandshake",
  },
  {
    title: "Worship Experience",
    description:
      "Spirit-led corporate worship each morning and evening with a live conference choir.",
    icon: "Music4",
  },
  {
    title: "Workshops",
    description:
      "Choose your track — parenting, blended families, ministry couples, and newlyweds.",
    icon: "Presentation",
  },
  {
    title: "Networking",
    description:
      "Build lasting friendships with couples from across the region over shared meals.",
    icon: "Users",
  },
  {
    title: "Outdoor Activities",
    description:
      "Guided heritage walks through the Great Zimbabwe monument and sunset gatherings.",
    icon: "Mountain",
  },
  {
    title: "Prayer Sessions",
    description:
      "Dedicated altar and couple-to-couple prayer moments to renew your covenant.",
    icon: "HandHeart",
  },
  {
    title: "Certificate",
    description:
      "Every couple receives a signed certificate of participation and a digital keepsake.",
    icon: "Award",
  },
];

export type Speaker = {
  name: string;
  role: string;
  topic: string;
  image: string;
};

// Royalty-free portraits (Pexels) of Black African subjects, chosen to reflect
// the Zimbabwean congregation the conference serves. Stored locally in /public.
/**
 * Speaker line-up — not yet announced.
 *
 * The committee has not confirmed names, so this is deliberately empty and
 * the Speakers page shows a "coming soon" treatment instead. Populate it
 * once names are signed off and the page picks them up automatically.
 */
export const SPEAKERS: Speaker[] = [];

export type PackageFeature = { label: string; icon: string };

/**
 * What the USD $200 camping fee covers. Accommodation is deliberately
 * NOT in this list — couples book and pay for lodging separately.
 */
export const PACKAGE_FEATURES: PackageFeature[] = [
  { label: "Full conference access", icon: "Ticket" },
  { label: "All conference sessions & workshops", icon: "Presentation" },
  { label: "Conference kit & materials", icon: "Briefcase" },
  { label: "Conference meals", icon: "UtensilsCrossed" },
  { label: "Digital resource library", icon: "Library" },
  { label: "QR entry ticket & lanyard", icon: "QrCode" },
  { label: "Certificate of participation", icon: "Award" },
  { label: "Accommodation booked separately", icon: "BedDouble" },
];

export type FaqItem = { q: string; a: string };

export const FAQS: FaqItem[] = [
  {
    q: "Who can attend the conference?",
    a: "The conference is open to married couples and couples in serious preparation for marriage. Registration is per couple and includes both spouses.",
  },
  {
    q: "What does the USD $200 camping fee cover?",
    a: "The camping fee covers full access to every session and workshop, conference meals, your conference kit, digital resources, a QR entry ticket and lanyard, and a certificate of participation. Accommodation is not included — you choose and pay for your lodging separately when you register.",
  },
  {
    q: "Can we pay a deposit?",
    a: "Yes. A 50% deposit of USD $100 secures your place, with the balance payable up to 15 June 2027. Whichever method you use, attach your proof of payment when you register and the Treasurer Couple will confirm it.",
  },
  {
    q: "How do we pay?",
    a: "You can pay by bank transfer or EcoCash. After paying, attach your proof of payment to your registration. Your place is held as Pending Verification until the Treasurer Couple has checked the payment, after which your registration is confirmed and your ticket is issued.",
  },
  {
    q: "Where do we stay?",
    a: "Accommodation is booked separately from the camping fee. During registration you choose from Clevers Lakeside Resort and other confirmed Masvingo options, or indicate that you are arranging your own.",
  },
  {
    q: "How do we get to Clevers Lakeside Resort?",
    a: "The resort is on the shores of Lake Mutirikwi, a short drive from Masvingo. During registration you can indicate your own transport or request a coach transfer from Harare, Bulawayo, Mutare, or Gweru, as well as local transfers.",
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  detail: string;
  image: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We arrived tired and drifting. We left with a renewed covenant and tools we still use every week. It was the best investment we have made in our marriage.",
    name: "Farai & Nyasha M.",
    detail: "Attended 2025",
    image: "/images/testimonials/farai-nyasha.webp",
  },
  {
    quote:
      "The worship was heavenly and the teaching was practical. Great Zimbabwe as a backdrop made it unforgettable. We are already saving for 2027.",
    name: "Peter & Chiedza K.",
    detail: "Attended 2026",
    image: "/images/testimonials/peter-chiedza.webp",
  },
  {
    quote:
      "As newlyweds we felt welcomed and equipped. The couple-to-couple prayer sessions were a turning point for us. Highly recommended.",
    name: "Blessing & Ropafadzo T.",
    detail: "Attended 2026",
    image: "/images/testimonials/blessing-ropafadzo.webp",
  },
];

export type ScheduleDay = {
  day: string;
  date: string;
  theme: string;
  sessions: { time: string; title: string; track?: string; speaker?: string }[];
};

export const SCHEDULE: ScheduleDay[] = [
  {
    day: "Day 1",
    date: "Fri, 9 July",
    theme: "Loving — Arrival & Covenant",
    sessions: [
      {
        time: "12:00",
        title: "Arrival, Registration & Check-in",
        track: "General",
      },
      { time: "16:00", title: "Camp Orientation", track: "General" },
      { time: "18:00", title: "Welcome Dinner", track: "Fellowship" },
      {
        time: "19:30",
        title: "Opening Worship: Loving",
        track: "Plenary",
      },
    ],
  },
  {
    day: "Day 2",
    date: "Sat, 10 July",
    theme: "Leaving — Communication & Trust",
    sessions: [
      { time: "07:00", title: "Morning Devotion", track: "Worship" },
      {
        time: "09:00",
        title: "Speaking So Your Spouse Can Hear",
        track: "Plenary",
      },
      { time: "11:00", title: "Breakout Workshops", track: "Workshops" },
      { time: "14:00", title: "Lakeside Recreation", track: "Outdoor" },
      {
        time: "16:00",
        title: "One Purse, One Purpose",
        track: "Plenary",
      },
      { time: "19:30", title: "Couple-to-Couple Prayer", track: "Prayer" },
    ],
  },
  {
    day: "Day 3",
    date: "Sun, 11 July",
    theme: "Cleaving — Covenant & Sending",
    sessions: [
      { time: "07:00", title: "Morning Devotion", track: "Worship" },
      {
        time: "09:00",
        title: "Conference Worship Service",
        track: "Plenary",
      },
      { time: "11:30", title: "Renewal of Vows", track: "Celebration" },
      {
        time: "13:00",
        title: "Certificates & Farewell Lunch",
        track: "General",
      },
    ],
  },
];

// The sponsor list that stood here named organisations that had not agreed
// to appear — invented placeholders. Sponsors are declared once, above, in
// the typed SPONSORS array, which starts empty.

/**
 * Venue gallery. Images are stored locally (see scripts/fetch-photos.mjs).
 *
 * Every image here is Pexels-licensed, which is free for commercial use and
 * requires no attribution, so no credit line is rendered. The `credit` field
 * remains because it is a licence condition for any image that does require
 * one: set it, and the credit appears automatically. Do not add an image
 * that needs attribution without filling it in.
 */
export const GALLERY: {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
}[] = [
  {
    src: "/images/gallery/great-zimbabwe.webp",
    alt: "The stone walls of the Great Zimbabwe hill complex",
    caption: "Great Zimbabwe",
    // CC BY-SA 2.0 requires attribution. It is rendered on /credits rather
    // than beneath the photo, which the licence permits.
    credit:
      "Great Zimbabwe photo by Andrew Moore, CC BY-SA 2.0, via Wikimedia Commons",
  },
  {
    src: "/images/lodge.webp",
    alt: "Lakeside lodge accommodation near Lake Mutirikwi",
    caption: "Lakeside lodges",
  },
];

/**
 * Primary navigation. The landing page is a single, non-scrolling
 * viewport, so every supporting topic lives on its own route and is
 * reached from the navigation bar rather than by scrolling.
 */
export const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Highlights", href: "/highlights" },
  { label: "Speakers", href: "/speakers" },
  { label: "How it works", href: "/tutorial" },
  { label: "Leadership", href: "/leadership" },
  { label: "Venue", href: "/venue" },
  { label: "Packages", href: "/packages" },
  { label: "FAQ", href: "/faq" },
] as const;

/* ============================================================
   Registration option sets

   These drive the registration wizard's dropdowns and, later, the
   admin-managed Service Providers module. Each option carries a stable
   `value` so stored registrations keep their meaning even if the
   display label is reworded.
   ============================================================ */

export type AccommodationOption = {
  value: string;
  label: string;
  /** Short note shown under the option in the dropdown. */
  note?: string;
  /** Accommodation is arranged by the couple themselves. */
  selfArranged?: boolean;
  /**
   * Quoted rate, where the venue has confirmed one. Shown next to the
   * option so a couple can budget before they choose, rather than
   * discovering the cost after registering.
   */
  rateLabel?: string;
  /** What the rate covers, in the venue's own terms. */
  rateIncludes?: string;
};

/**
 * Confirmed Masvingo lodging. Rates are deliberately not published here —
 * couples settle accommodation directly with the provider, and the
 * conference camping fee excludes it.
 */
export const ACCOMMODATION_OPTIONS: AccommodationOption[] = [
  {
    value: "clevers-lakeside",
    label: "Clevers Lakeside Resort",
    note: "On site — the conference venue",
    rateLabel: "USD $230 per couple",
    rateIncludes: "2 nights, bed and breakfast",
  },
  { value: "great-zimbabwe", label: "Great Zimbabwe Hotel" },
  { value: "ancient-city", label: "Ancient City Lodge" },
  { value: "urban-lifestyle", label: "Urban Lifestyle Lodge" },
  {
    value: "own",
    label: "I am arranging my own accommodation",
    note: "Camping fee only",
    selfArranged: true,
  },
];

export type TransportOption = {
  value: string;
  label: string;
  /** Prompt for the extra detail this option needs, if any. */
  detailPrompt?: string;
};

export const TRANSPORT_OPTIONS: TransportOption[] = [
  { value: "own", label: "Own transport" },
  {
    value: "harare",
    label: "Coach from Harare",
    detailPrompt: "Preferred pick-up point in Harare",
  },
  {
    value: "bulawayo",
    label: "Coach from Bulawayo",
    detailPrompt: "Preferred pick-up point in Bulawayo",
  },
  {
    value: "mutare",
    label: "Coach from Mutare",
    detailPrompt: "Preferred pick-up point in Mutare",
  },
  {
    value: "gweru",
    label: "Coach from Gweru",
    detailPrompt: "Preferred pick-up point in Gweru",
  },
  {
    value: "local",
    label: "Local transfer (within Masvingo)",
    detailPrompt: "Where should we collect you in Masvingo?",
  },
  {
    value: "other",
    label: "Other",
    detailPrompt: "Tell us how you plan to travel",
  },
];

/**
 * Payment rails. Every method requires a proof of payment (POP) upload —
 * the Treasurer Couple verifies it before a registration is confirmed.
 *
 * TODO(payments): `details` must be filled in with the officially
 * confirmed bank account and treasurer EcoCash number before the
 * payment step is enabled. They are intentionally empty so that no
 * couple can send money to an unverified destination.
 */
export type PaymentMethod = {
  value: string;
  label: string;
  description: string;
  /** Label/value pairs shown to the payer, e.g. account number. */
  details: { label: string; value: string }[];
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    value: "bank-transfer",
    label: "Bank transfer",
    description:
      "Transfer the amount to the conference account, then attach your bank confirmation.",
    /*
      Transcribed from the official banking slip supplied by the conference
      team. The account name is held by the bank as "RCZ NATIONAL COUPLES" —
      it reads RCZ, not RCI, and is deliberately left exactly as the bank has
      it, because a transfer to a name that does not match the account can be
      rejected or delayed.
    */
    details: [
      { label: "Bank", value: "ZB Bank" },
      { label: "Account name", value: "RCZ NATIONAL COUPLES" },
      { label: "Branch", value: "Masvingo" },
      { label: "Account number", value: "4564 788246 405" },
    ],
  },
  {
    value: "ecocash",
    label: "EcoCash",
    description:
      "Send the amount to the Treasurer's EcoCash number, then attach your confirmation SMS.",
    details: [],
  },
];

/**
 * Stated on the church's official banking slip. Shown at the moment of
 * payment rather than only in the terms page — someone about to transfer
 * $200 should not have to go looking for it.
 */
export const PAYMENT_NOTE = "All payments are non-refundable.";

/** The published address for questions, and where enquiry alerts are sent. */
export const ENQUIRY_EMAIL = "info@rci-couplesconference2027.com";

/**
 * Enquiry subjects. Kept short on purpose: a long list makes someone think
 * before they can ask, and a question filed under the wrong heading is worse
 * than one filed under "something else".
 */
export const ENQUIRY_TOPICS = [
  { value: "registration", label: "Registering" },
  { value: "payment", label: "Payment or proof of payment" },
  { value: "accommodation", label: "Accommodation" },
  { value: "programme", label: "Programme and sessions" },
  { value: "general", label: "Something else" },
] as const;

/** True once real payment destinations have been configured. */
export const PAYMENT_DETAILS_CONFIRMED = PAYMENT_METHODS.some(
  (m) => m.details.length > 0,
);

/* ============================================================
   Conference leadership
   ============================================================ */

export type Leader = {
  name: string;
  role: string;
  /** Short note on what this person or couple carries. */
  blurb: string;
  /** Home congregation, where the church has supplied it. */
  congregation?: string;
  /**
   * Portrait, served from /public/images/leadership. Optional: a card falls
   * back to initials, so a committee is never held up waiting on photographs.
   */
  photo?: string;
  /** Optional contact, where it is already published elsewhere. */
  contact?: Contact;
  /**
   * The office is filled but the names are not yet released. The card shows
   * the role with the names withheld rather than inventing them, and rather
   * than leaving a committee seat looking vacant.
   */
  namesPending?: boolean;
};

/**
 * The committee serving the 2027 conference. Only roles the church has
 * confirmed appear here — add portraits and further members as they are
 * signed off.
 */
export const LEADERSHIP: Leader[] = [
  {
    name: "Rev. Excellent Jimmy & Dr. Thembiso Mandima-Jiri",
    role: "Chair Couple",
    congregation: "Highfield",
    /* Blurbs describe the office, not the people: nothing here claims
       anything about them that the church has not stated. */
    blurb:
      "Lead the conference committee and carry oversight of the gathering, from the programme to the welcome couples receive.",
  },
  {
    name: "Mr. Tapiwa & Mrs. Lovejoy Jecheche",
    role: "Vice Chair Couple",
    congregation: "Mufakose",
    blurb:
      "Support the Chair Couple in leading the committee and stand in where needed.",
  },
  {
    name: "Mr. Freeman & Mrs. Flowrence Mutswakatira",
    role: "Secretary Couple",
    congregation: "Budiriro",
    blurb:
      "Keep the registration records and conference correspondence, and answer enquiries from congregations.",
  },
  {
    name: "Mr. Rex & Mrs. Yvonne Garatidye",
    role: "Treasurer Couple",
    blurb:
      "Receive and verify every proof of payment before a registration is confirmed, and keep the conference accounts.",
  },
  {
    /* Titles are set down exactly as the conference team supplied them. */
    name: "Mr. George & Mrs. Elizabeth Manyuchi",
    role: "Organising Secretary Couple",
    congregation: "Bulawayo City Centre",
    blurb:
      "Coordinate the practical arrangements — venue, programme logistics and the running order of the weekend.",
  },
  {
    name: "Mr. Haruzivishe & Mrs. Cynthia Zivambiso",
    role: "Committee Member",
    congregation: "Victoria Falls",
    blurb: "Serve on the conference organising committee.",
  },
  {
    name: "Mr. Unesu & Mrs. Tendai Jane Bingudza",
    role: "Committee Member",
    congregation: "Pretoria",
    photo: "/images/leadership/bingudza.jpg",
    blurb: "Serve on the conference organising committee.",
  },
];
