import { CONFERENCE } from "./conference";

/**
 * Sponsorship packages and itemised opportunities.
 *
 * Structured after the prospectus the committee works from, adapted to what
 * this conference can actually deliver: three days, a delegate pack, a PA, a
 * programme book, a website, an awards evening, and a few hundred couples.
 *
 * Every figure reads TBA. The committee has not set prices, and publishing
 * invented ones would commit the church to terms it has not agreed. The
 * benefits are deliberately concrete anyway — a sponsor can tell exactly what
 * they would get, and the conversation is only about what it costs.
 *
 * One rule runs through all of it, and it is stated on the page: branding
 * begins from the date the sponsorship invoice is paid. A logo that goes out
 * on printed material before the money arrives cannot be taken back.
 */

export type PackageId = "diamond" | "platinum" | "gold" | "silver" | "bronze";

export type SponsorPackage = {
  id: PackageId;
  name: string;
  /** Photograph of the surface this tier is most visible on. */
  image: string;
  /** Always "TBA" for now — see the note above. */
  amount: string;
  /** Some packages are capped so the top billing stays worth having. */
  limit?: string;
  summary: string;
  benefits: string[];
  /** Where the sponsor picks one option from a list. */
  choice?: { heading: string; options: string[] };
  /** Logo placements included at this level. */
  placements: string[];
};

/**
 * Placements, from the widest to the narrowest. Each package takes a slice
 * of this list, so a higher tier always strictly contains a lower one and
 * the comparison table cannot accidentally promise Silver something Gold
 * does not get.
 */
const PLACEMENTS = {
  bronze: [
    "The conference website",
    "The printed programme book",
  ],
  silver: [
    "All conference branded marketing, from the date the invoice is paid",
    "The conference website, with a link to yours",
    "The printed programme book",
    "Continuity slides shown throughout the conference",
  ],
  gold: [
    "All conference branded marketing, from the date the invoice is paid",
    "The conference website, with a link to yours",
    "The printed programme book",
    "Continuity slides shown throughout the conference",
    "Printed name tags",
    "Conference flyers",
  ],
  platinum: [
    "All conference branded marketing, from the date the invoice is paid",
    "The conference website, with a link to yours",
    "The printed programme book",
    "Continuity slides shown throughout the conference",
    "Printed name tags",
    "Conference flyers",
    "Lanyards and wristbands",
    "Conference stationery",
  ],
  diamond: [
    "All conference branded marketing, from the date the invoice is paid",
    "The conference website, with a link to yours",
    "The printed programme book",
    "Continuity slides shown throughout the conference",
    "Printed name tags",
    "Conference flyers",
    "Lanyards and wristbands",
    "Conference stationery",
    "The main conference banner, with your sponsorship category named",
    "Certificates of attendance given to every couple",
  ],
};

/**
 * How each tier looks.
 *
 * Real metal gradients rather than palette tints: a tier called Gold that
 * renders as a pale yellow chip reads as a label, not a rank. Every value is
 * an explicit colour rather than a theme token, because these must survive
 * dark mode unchanged — a gold badge that inverts is no longer gold.
 *
 * Each gradient runs light-to-dark across the diagonal, which is what gives
 * a flat fill the look of a struck surface. Text is dark on every one, so
 * contrast holds whichever way the page around it goes.
 */
export const TIER_LOOK: Record<
  PackageId,
  { fill: string; text: string; rail: string; edge: string }
> = {
  diamond: {
    fill: "linear-gradient(135deg,#E3F6FF 0%,#9EDCF7 42%,#49AFDC 100%)",
    text: "#06293B",
    rail: "linear-gradient(90deg,#49AFDC,#9EDCF7,#E3F6FF)",
    edge: "#49AFDC",
  },
  platinum: {
    fill: "linear-gradient(135deg,#F6F8FB 0%,#D3DAE3 45%,#9DA8B6 100%)",
    text: "#19212E",
    rail: "linear-gradient(90deg,#9DA8B6,#D3DAE3,#F6F8FB)",
    edge: "#9DA8B6",
  },
  gold: {
    fill: "linear-gradient(135deg,#FCEBA8 0%,#E9C452 45%,#B8891F 100%)",
    text: "#3A2A05",
    rail: "linear-gradient(90deg,#B8891F,#E9C452,#FCEBA8)",
    edge: "#C9A227",
  },
  silver: {
    fill: "linear-gradient(135deg,#FAFBFD 0%,#DEE3EA 48%,#B4BDC9 100%)",
    text: "#19212E",
    rail: "linear-gradient(90deg,#B4BDC9,#DEE3EA,#FAFBFD)",
    edge: "#B4BDC9",
  },
  bronze: {
    fill: "linear-gradient(135deg,#F0CBA6 0%,#CE8B57 45%,#99582C 100%)",
    text: "#2E1709",
    rail: "linear-gradient(90deg,#99582C,#CE8B57,#F0CBA6)",
    edge: "#B06F3C",
  },
};

export const SPONSOR_PACKAGES: SponsorPackage[] = [
  {
    id: "diamond",
    image: "/images/sponsorship/banners.webp",
    name: "Diamond",
    amount: "TBA",
    limit: "Maximum of two Diamond sponsors",
    summary: "Principal partner of the conference, named alongside it throughout.",
    benefits: [
      "One speaking slot in the conference programme — the committee approves the topic, and it is teaching rather than direct marketing",
      "Two couples attend the conference as your guests, at no cost",
      "An exhibition table, with first choice of location",
      "A two-minute promotional video shown to all delegates on each of the three days",
      "Co-branding of the registration and welcome area, with up to four banners",
      "Your pamphlet in every couple's delegate pack",
      "A full-page advertisement in the printed programme book, artwork supplied by you",
      "A reserved table at the Couples Awards evening, to host couples of your choosing",
      "Co-branding of the delegate bags, or the notebooks and pens",
      "A sponsored prize for the daily draw, included in the package",
      "Twelve social media posts, content supplied by you",
      "Named from the platform throughout the conference, and in the messages couples receive before and after it",
    ],
    placements: PLACEMENTS.diamond,
  },
  {
    id: "platinum",
    image: "/images/sponsorship/lanyard.webp",
    name: "Platinum",
    amount: "TBA",
    summary: "Major partner, visible across the conference and in every delegate pack.",
    benefits: [
      "A two-minute promotional video shown to all delegates on one conference day",
      "One couple attends the conference as your guest at no cost, or a free exhibition table",
      "Your pamphlet in every couple's delegate pack",
      "Named from the platform throughout the conference",
      "Ten social media posts, content supplied by you",
    ],
    choice: {
      heading: "Choose one co-branding opportunity",
      options: [
        "Lanyards and wristbands, co-branded with the conference",
        "The gift given to every couple",
        "The certificates of attendance, carrying your logo on every one",
        "Branded golf shirts for the audio-visual team, ushers and parking marshals, worn for the whole conference",
      ],
    },
    placements: PLACEMENTS.platinum,
  },
  {
    id: "gold",
    image: "/images/sponsorship/print.webp",
    name: "Gold",
    amount: "TBA",
    summary: "Supporting partner, with a catering session carrying your name.",
    benefits: [
      "Half price on one delegate couple, or half price on an exhibition table",
      "Named from the platform throughout the conference",
      "Six social media posts, content supplied by you",
    ],
    choice: {
      heading: "Choose one catering session to brand",
      options: [
        "Day one — lunch and the afternoon tea break",
        "Day two — mid-morning tea break and lunch",
        "Day three — mid-morning tea break and lunch",
      ],
    },
    placements: PLACEMENTS.gold,
  },
  {
    id: "silver",
    image: "/images/sponsorship/registration.webp",
    name: "Silver",
    amount: "TBA",
    summary: "Partner of the conference, carried through its printed and on-screen material.",
    benefits: [
      "Named from the platform throughout the conference",
      "Four social media posts, content supplied by you",
    ],
    placements: PLACEMENTS.silver,
  },
  {
    id: "bronze",
    image: "/images/sponsorship/tote.webp",
    name: "Bronze",
    amount: "TBA",
    summary: "Friend of the conference — for smaller businesses and families who want to stand with it.",
    benefits: [
      "Named from the platform during the conference",
      "Two social media posts",
    ],
    placements: PLACEMENTS.bronze,
  },
];

/**
 * The comparison grid.
 *
 * Rows are written as questions a sponsor actually asks, and each cell is
 * either what they get or a dash. Derived by hand rather than from the
 * benefit lists, because a comparison table is a different document from a
 * package description: it has to line up.
 */
export type CompareRow = {
  label: string;
  values: Record<PackageId, string>;
};

const dash = "—";

export const COMPARE_ROWS: CompareRow[] = [
  {
    label: "Package amount",
    values: { diamond: "TBA", platinum: "TBA", gold: "TBA", silver: "TBA", bronze: "TBA" },
  },
  {
    label: "Speaking slot in the programme",
    values: { diamond: "One slot", platinum: dash, gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Couples attending as your guests",
    values: {
      diamond: "Two couples",
      platinum: "One couple, or a free table",
      gold: "Half price on one",
      silver: dash,
      bronze: dash,
    },
  },
  {
    label: "Exhibition table",
    values: {
      diamond: "First choice of location",
      platinum: "Free, instead of a couple",
      gold: "Half price",
      silver: dash,
      bronze: dash,
    },
  },
  {
    label: "Promotional video to delegates",
    values: { diamond: "All three days", platinum: "One day", gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Pamphlet in the delegate pack",
    values: { diamond: "Yes", platinum: "Yes", gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Co-branding choice",
    values: {
      diamond: "Foyer, bags or notebooks, main banner",
      platinum: "One of four items",
      gold: "One catering session",
      silver: dash,
      bronze: dash,
    },
  },
  {
    label: "Programme book advertisement",
    values: { diamond: "Full page", platinum: dash, gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Reserved table at the Awards evening",
    values: { diamond: "Yes", platinum: dash, gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Social media posts",
    values: { diamond: "Twelve", platinum: "Ten", gold: "Six", silver: "Four", bronze: "Two" },
  },
  {
    label: "Named from the platform",
    values: {
      diamond: "Throughout, plus before and after",
      platinum: "Throughout",
      gold: "Throughout",
      silver: "Throughout",
      bronze: "During the conference",
    },
  },
  {
    label: "Logo on lanyards and wristbands",
    values: { diamond: "Yes", platinum: "Yes", gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Logo on certificates of attendance",
    values: { diamond: "Yes", platinum: "Optional, as the chosen item", gold: dash, silver: dash, bronze: dash },
  },
  {
    label: "Logo on name tags and flyers",
    values: { diamond: "Yes", platinum: "Yes", gold: "Yes", silver: dash, bronze: dash },
  },
  {
    label: "Logo on continuity slides",
    values: { diamond: "Yes", platinum: "Yes", gold: "Yes", silver: "Yes", bronze: dash },
  },
  {
    label: "Logo on the website and in the programme",
    values: { diamond: "Yes", platinum: "Yes", gold: "Yes", silver: "Yes", bronze: "Yes" },
  },
];

/**
 * Itemised sponsorship — sponsor one part of the conference.
 *
 * Grouped by the part of the conference it pays for, because that is how a
 * sponsor decides: a borehole company wants the water, a transport company
 * wants the buses, a printer wants the programme book.
 */
export type ItemGroup = {
  id: string;
  name: string;
  blurb: string;
  image: string;
  items: { name: string; detail?: string }[];
};

export const ITEMISED: ItemGroup[] = [
  {
    id: "hospitality",
    image: "/images/sponsorship/water.webp",
    name: "Food, water and refreshments",
    blurb:
      "Three days of meals and breaks for every couple at the conference.",
    items: [
      { name: "Day one lunch", detail: "Your banner at the serving stations" },
      { name: "Day two lunch", detail: "Your banner at the serving stations" },
      { name: "Day three lunch", detail: "Your banner at the serving stations" },
      { name: "Tea and coffee breaks", detail: "Branded serviettes and cups, for one day or all three" },
      { name: "Drinking water for delegates", detail: "Branded bottles or a branded water station" },
      { name: "Soft drinks", detail: "Served at meals and at the awards evening" },
      { name: "Snacks and the welcome table", detail: "What couples are met with when they arrive" },
    ],
  },
  {
    id: "accommodation",
    image: "/images/sponsorship/registration.webp",
    name: "Accommodation and travel",
    blurb:
      "The part that decides whether some couples can come at all.",
    items: [
      {
        name: "Sponsored places for couples",
        detail: "Covers registration and accommodation for couples who cannot meet the fee. Sponsored couples are never named publicly.",
      },
      { name: "Accommodation at the venue", detail: "A block of rooms for the three nights" },
      { name: "Transport from Harare", detail: "A coach, branded for the journey" },
      { name: "Transport from Bulawayo", detail: "A coach, branded for the journey" },
      { name: "Transport from Masvingo town", detail: "Shuttle running across the three days" },
    ],
  },
  {
    id: "technical",
    image: "/images/sponsorship/hall.webp",
    name: "Venue, sound and lighting",
    blurb: "What makes the teaching audible and the worship work.",
    items: [
      { name: "Public address and sound system", detail: "Named each time the PA is used" },
      { name: "Stage lighting", detail: "For the main sessions and the awards evening" },
      { name: "Audio-visual equipment", detail: "Screens, projection and recording" },
      { name: "Venue contribution", detail: "Toward the hire of the main hall" },
      { name: "Live stream and recording", detail: "For couples who cannot travel" },
    ],
  },
  {
    id: "print",
    image: "/images/sponsorship/print.webp",
    name: "Print and conference materials",
    blurb: "Everything a couple is handed, wears or takes home.",
    items: [
      { name: "Lanyards", detail: "Co-branded, worn by every delegate for three days" },
      { name: "Wristbands", detail: "Co-branded, for session and meal access" },
      { name: "Printed name tags", detail: "Your logo on every one" },
      { name: "The programme book", detail: "Your logo on the cover and a full page inside" },
      { name: "Delegate bags", detail: "Co-branded with the conference" },
      { name: "Notebooks and pens", detail: "Used throughout the teaching sessions" },
      { name: "Banners and flyers", detail: "Across the venue and in the run-up" },
      { name: "Conference stationery", detail: "Letterheads, forms and signage" },
    ],
  },
  {
    id: "couples",
    image: "/images/sponsorship/tote.webp",
    name: "For the couples",
    blurb: "The things couples leave with and remember.",
    items: [
      { name: "Certificates of attendance", detail: "Your logo on the certificate every couple takes home" },
      { name: "The couples' gift", detail: "One gift per couple, co-branded" },
      { name: "Games and prizes", detail: "The couples' games across the three days" },
      { name: "Daily lucky draw prize", detail: "Drawn from the platform at the end of each day" },
      { name: "Photography", detail: "A couple's photograph taken and printed at the conference" },
    ],
  },
  {
    id: "awards",
    image: "/images/sponsorship/hall.webp",
    name: "The Couples Awards evening",
    blurb:
      "The closing evening, where couples are honoured in front of the whole conference.",
    items: [
      { name: "An award category", detail: "Your logo on the certificate, the trophy and the announcement" },
      { name: "Welcome drinks", detail: "Your banner at the arrival station" },
      { name: "Entertainment", detail: "Music and the programme for the evening" },
      { name: "Décor", detail: "The room as couples walk into it" },
      { name: "Gifts on the tables", detail: "Branded, one per couple" },
    ],
  },
  {
    id: "team",
    image: "/images/sponsorship/apparel.webp",
    name: "The team on the ground",
    blurb:
      "The people couples actually meet first — at the gate, at the door, at the desk.",
    items: [
      {
        name: "Branded shirts for the team",
        detail: "Golf shirts for the audio-visual team, ushers and parking marshals, worn for the whole conference",
      },
      { name: "Volunteer meals", detail: "Feeding the team across the three days" },
      { name: "Signage and wayfinding", detail: "From the gate to the hall" },
    ],
  },
];

/** Conditions, stated plainly, in the sponsor's interest as much as ours. */
export const SPONSOR_TERMS = [
  "Sponsorship is confirmed on a first-come, first-served basis.",
  "The sponsorship enquiry form must be completed in full.",
  "Branding begins from the date the sponsorship invoice is paid — material already printed cannot be recalled.",
  "Benefits take effect once payment has been received in full.",
  "The organising committee approves all promotional items and any branding inside the venue.",
  `All sponsorship is for the ${CONFERENCE.name} ${CONFERENCE.edition} only, and does not carry to future conferences.`,
];
