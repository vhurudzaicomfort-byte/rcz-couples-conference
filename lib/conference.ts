/**
 * Central source of truth for public-facing conference content.
 * Keeping this in one module makes copy edits trivial and keeps every
 * section of the marketing site consistent.
 */

export const CONFERENCE = {
  name: "RCZ International Annual Couples Conference",
  year: 2027,
  edition: "2027",
  theme: "Two Becoming One — Building Marriages That Endure",
  tagline:
    "Five days of worship, teaching, and fellowship for couples, hosted among the ancient stones of Great Zimbabwe.",
  startDate: "2027-07-01T09:00:00+02:00",
  endDate: "2027-07-06T16:00:00+02:00",
  dateLabel: "1 – 6 July 2027",
  venue: "Great Zimbabwe",
  venueRegion: "Masvingo, Zimbabwe",
  priceUSD: 700,
  priceLabel: "USD $700",
  priceUnit: "per couple",
  registrationCloses: "2027-06-01",
  seatsTotal: 600,
  seatsRemaining: 214,
  host: "Reformed Church International",
} as const;

/**
 * Official enquiry contacts. `tel` is E.164 (for tel: links); `wa` is the
 * digits-only form for wa.me WhatsApp links; `display` is the human format.
 */
export type Contact = {
  name: string;
  role: string;
  display: string;
  tel: string;
  wa: string;
};

export const CONTACTS: Contact[] = [
  {
    name: "Unesu N. Bingudza",
    role: "Enquiries & Registration",
    display: "+27 71 367 3002",
    tel: "+27713673002",
    wa: "27713673002",
  },
  {
    name: "Tendai J. Bingudza",
    role: "Enquiries & Registration",
    display: "+27 73 165 5338",
    tel: "+27731655338",
    wa: "27731655338",
  },
];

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
export const SPEAKERS: Speaker[] = [
  {
    name: "Rev. Tendai & Rutendo Moyo",
    role: "Senior Pastors, RCZ Harare",
    topic: "Covenant & Communication",
    image: "/images/speakers/moyo.webp",
  },
  {
    name: "Dr. Samuel Ncube",
    role: "Marriage & Family Counsellor",
    topic: "Healing Wounds, Restoring Trust",
    image: "/images/speakers/ncube.webp",
  },
  {
    name: "Pastor Grace Dube",
    role: "Women's Ministry Lead",
    topic: "The Praying Wife",
    image: "/images/speakers/dube.webp",
  },
  {
    name: "Elder Joseph Chikwava",
    role: "Stewardship & Finance",
    topic: "One Purse, One Purpose",
    image: "/images/speakers/chikwava.webp",
  },
];

export type PackageFeature = { label: string; icon: string };

export const PACKAGE_FEATURES: PackageFeature[] = [
  { label: "Accommodation (5 nights)", icon: "BedDouble" },
  { label: "All meals included", icon: "UtensilsCrossed" },
  { label: "Full conference access", icon: "Ticket" },
  { label: "Conference kit & materials", icon: "Briefcase" },
  { label: "Digital resource library", icon: "Library" },
  { label: "QR entry ticket", icon: "QrCode" },
  { label: "Certificate of participation", icon: "Award" },
  { label: "Heritage excursion", icon: "MapPinned" },
];

export type FaqItem = { q: string; a: string };

export const FAQS: FaqItem[] = [
  {
    q: "Who can attend the conference?",
    a: "The conference is open to married couples and couples in serious preparation for marriage. Registration is per couple and includes both spouses.",
  },
  {
    q: "What does the USD $700 registration fee cover?",
    a: "The fee covers five nights of shared accommodation, all meals, full access to every session and workshop, your conference kit, digital resources, a QR entry ticket, and a certificate of participation.",
  },
  {
    q: "Can we pay in instalments?",
    a: "Yes. A 30% deposit secures your place, with the balance payable in scheduled instalments through your dashboard up to 1 June 2027.",
  },
  {
    q: "Is childcare available?",
    a: "A supervised children's programme runs alongside the main sessions for a small additional fee. You can add this during registration or later from your dashboard.",
  },
  {
    q: "What are the accommodation options?",
    a: "The standard package includes en-suite twin or double rooms at partner lodges near the venue. Premium upgrades can be requested from your dashboard, subject to availability.",
  },
  {
    q: "How do we get to Great Zimbabwe?",
    a: "The venue is a 30-minute drive from Masvingo. Optional coach transfers from Harare, Bulawayo, and Masvingo Airport can be booked through the platform.",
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
    date: "Thu, 1 July",
    theme: "Arrival & Covenant",
    sessions: [
      { time: "14:00", title: "Registration & Check-in", track: "General" },
      { time: "18:00", title: "Welcome Dinner", track: "Fellowship" },
      {
        time: "19:30",
        title: "Opening Worship: Two Becoming One",
        track: "Plenary",
        speaker: "Rev. Tendai & Rutendo Moyo",
      },
    ],
  },
  {
    day: "Day 2",
    date: "Fri, 2 July",
    theme: "Communication",
    sessions: [
      { time: "07:00", title: "Morning Devotion", track: "Worship" },
      {
        time: "09:00",
        title: "Speaking So Your Spouse Can Hear",
        track: "Plenary",
        speaker: "Dr. Samuel Ncube",
      },
      { time: "11:00", title: "Breakout Workshops", track: "Workshops" },
      { time: "14:30", title: "Heritage Walk", track: "Outdoor" },
    ],
  },
  {
    day: "Day 3",
    date: "Sat, 3 July",
    theme: "Intimacy & Trust",
    sessions: [
      { time: "07:00", title: "Morning Devotion", track: "Worship" },
      {
        time: "09:00",
        title: "Healing Wounds, Restoring Trust",
        track: "Plenary",
        speaker: "Dr. Samuel Ncube",
      },
      { time: "16:00", title: "Couple-to-Couple Prayer", track: "Prayer" },
    ],
  },
  {
    day: "Day 4",
    date: "Sun, 4 July",
    theme: "Stewardship",
    sessions: [
      { time: "09:00", title: "Conference Worship Service", track: "Plenary" },
      {
        time: "14:00",
        title: "One Purse, One Purpose",
        track: "Plenary",
        speaker: "Elder Joseph Chikwava",
      },
    ],
  },
  {
    day: "Day 5",
    date: "Mon, 5 July",
    theme: "Purpose & Legacy",
    sessions: [
      {
        time: "09:00",
        title: "The Praying Home",
        track: "Plenary",
        speaker: "Pastor Grace Dube",
      },
      { time: "11:00", title: "Legacy Workshops", track: "Workshops" },
      { time: "19:00", title: "Gala & Renewal of Vows", track: "Celebration" },
    ],
  },
  {
    day: "Day 6",
    date: "Tue, 6 July",
    theme: "Sending",
    sessions: [
      { time: "09:00", title: "Commissioning Service", track: "Plenary" },
      { time: "12:00", title: "Certificates & Farewell Lunch", track: "General" },
    ],
  },
];

export const SPONSORS = [
  "Reformed Church International",
  "RCZ Harare",
  "Great Zimbabwe Lodges",
  "Covenant Media",
  "Masvingo Hospitality",
  "Grace Publishers",
];

/**
 * Venue gallery. Images are stored locally (see scripts/fetch-photos.mjs).
 * `credit` is only set where the licence requires attribution — the Pexels
 * photos do not, the Wikimedia Commons one does.
 */
export const GALLERY: { src: string; alt: string; credit?: string }[] = [
  {
    src: "/images/gallery/couple-hands.webp",
    alt: "Couple in traditional attire holding hands",
  },
  {
    src: "/images/gallery/congregation.webp",
    alt: "A couple seated among the congregation at a church service",
  },
  {
    src: "/images/gallery/great-zimbabwe.webp",
    alt: "The stone walls of the Great Zimbabwe hill complex at golden hour",
    credit: "Great Zimbabwe photo by Andrew Moore, CC BY-SA 2.0, via Wikimedia Commons",
  },
  {
    src: "/images/gallery/worship.webp",
    alt: "A minister preaching from the pulpit during a service",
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
  { label: "Venue", href: "/venue" },
  { label: "Packages", href: "/packages" },
  { label: "FAQ", href: "/faq" },
] as const;
