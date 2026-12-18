import { CONFERENCE } from "./conference";

/**
 * The Couples Awards.
 *
 * Honours given at the conference, nominated and voted for by the couples
 * themselves. The point is engagement: a couple who nominates someone is a
 * couple paying attention to the people around them.
 *
 * Categories are defined here rather than in the database because they are
 * the church's own list and should change by decision, not by accident. The
 * nominations and votes cast against them are data, and live in Postgres.
 *
 * Two deliberate omissions. There is no category that ranks a marriage's
 * quality — "best marriage" is not a thing a conference can judge, and the
 * couples who most need the weekend would lose it. And nothing here depends
 * on money spent, dress or appearance beyond one light-hearted evening
 * award, so no couple is scored on what they could afford.
 */

export type AwardCategory = {
  id: string;
  name: string;
  blurb: string;
  /** Who may be nominated. Shown on the nomination form. */
  eligibility: string;
  /** Light-hearted categories are grouped apart from the weighty ones. */
  tone: "honour" | "fun";
};

export const AWARD_CATEGORIES: AwardCategory[] = [
  {
    id: "newly-wed",
    name: "Newly-wed Couple of the Year",
    blurb:
      "For a couple at the start of the road, who have begun it well.",
    eligibility: "Married within the last two years.",
    tone: "honour",
  },
  {
    id: "golden",
    name: "The Golden Couple",
    blurb:
      "For the couple who have walked together longest, and are still walking.",
    eligibility: "The longest-married couple present at the conference.",
    tone: "honour",
  },
  {
    id: "faithful-attendance",
    name: "Faithful Attendance",
    blurb:
      "For the couple who keep coming back, year after year, and bring others with them.",
    eligibility: "Any couple who has attended previous conferences.",
    tone: "honour",
  },
  {
    id: "servant-hearted",
    name: "The Servant-Hearted Couple",
    blurb:
      "For a couple whose congregation is stronger because of what they quietly carry.",
    eligibility: "Any couple serving in their congregation.",
    tone: "honour",
  },
  {
    id: "mentor",
    name: "Mentor Couple of the Year",
    blurb:
      "For a couple who have walked alongside another couple and helped them hold on.",
    eligibility: "Any couple at the conference.",
    tone: "honour",
  },
  {
    id: "hospitality",
    name: "The Open Home",
    blurb:
      "For a couple whose door, table and spare room are always open.",
    eligibility: "Any couple at the conference.",
    tone: "honour",
  },
  {
    id: "distance",
    name: "The Distance Award",
    blurb:
      "For the couple who travelled furthest to be here.",
    eligibility: "Decided from the congregations registered.",
    tone: "honour",
  },
  {
    id: "couple-of-the-year",
    name: "Couple of the Year",
    blurb:
      "The conference's highest honour, for a couple whose life together has been a witness to others.",
    eligibility: "Any couple at the conference.",
    tone: "honour",
  },
  {
    id: "best-dressed",
    name: "Best Dressed at the Awards Evening",
    blurb: "For the couple who turned up and turned heads.",
    eligibility: "Any couple attending the awards evening.",
    tone: "fun",
  },
  {
    id: "most-spirited",
    name: "Most Spirited Couple",
    blurb:
      "For the couple who threw themselves into every game, every session and every song.",
    eligibility: "Any couple at the conference.",
    tone: "fun",
  },
];

export function awardCategory(id: string): AwardCategory | undefined {
  return AWARD_CATEGORIES.find((c) => c.id === id);
}

/**
 * Default windows, used to seed the award_window row.
 *
 * Nominations open when the conference does and close at the end of day two,
 * so the awards evening on day three has a settled field. Voting opens once
 * there is something to vote on.
 *
 * These are defaults only. The committee moves them from the admin console,
 * because a programme always shifts on the day.
 */
const day = (offset: number, time: string) => {
  // CONFERENCE.startDate is a full timestamp; take its calendar date and
  // walk forward, so these stay correct if the conference dates move.
  const d = new Date(CONFERENCE.startDate);
  d.setDate(d.getDate() + offset);
  const iso = d.toISOString().slice(0, 10);
  return `${iso}T${time}+02:00`;
};

export const AWARD_WINDOW_DEFAULTS = {
  /** Day one, from the opening session. */
  nominationsOpen: day(0, "09:00:00"),
  /** End of day two, so day three opens with a settled field. */
  nominationsClose: day(1, "20:00:00"),
  votingOpen: day(1, "20:00:00"),
  /** Closes before the awards evening, to leave time to count. */
  votingClose: day(2, "12:00:00"),
};

export type AwardPhase =
  | "BEFORE"
  | "NOMINATING"
  | "BETWEEN"
  | "VOTING"
  | "CLOSED";

/** What couples can do right now, from the window and the clock. */
export function awardPhase(
  w: {
    nominations_open_at: string | Date | null;
    nominations_close_at: string | Date | null;
    voting_open_at: string | Date | null;
    voting_close_at: string | Date | null;
  },
  now: Date = new Date(),
): AwardPhase {
  const t = (v: string | Date | null) => (v ? new Date(v).getTime() : null);
  const n = now.getTime();

  const no = t(w.nominations_open_at);
  const nc = t(w.nominations_close_at);
  const vo = t(w.voting_open_at);
  const vc = t(w.voting_close_at);

  if (no !== null && n < no) return "BEFORE";
  if (no !== null && nc !== null && n >= no && n < nc) return "NOMINATING";
  if (vo !== null && vc !== null && n >= vo && n < vc) return "VOTING";
  if (vc !== null && n >= vc) return "CLOSED";
  if (nc !== null && vo !== null && n >= nc && n < vo) return "BETWEEN";
  return "BEFORE";
}
