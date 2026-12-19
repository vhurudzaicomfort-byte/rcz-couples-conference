/**
 * The training guides, and who each one is for.
 *
 * One list, read by both Resources pages, so a guide cannot appear in the
 * console and go missing from the portal. Chapter marks are produced by
 * the recorder (tutorial/produce.py) and copied here, because the player
 * needs them before the video has loaded.
 */

export type Guide = {
  slug: string;
  title: string;
  blurb: string;
  /** Who sees it: the console, the couple portal, or both. */
  audience: ("admin" | "attendee")[];
  video: string;
  captions: string;
  deck: string | null;
  durationLabel: string;
  chapters: { title: string; startMs: number }[];
};

export const GUIDES: Guide[] = [
  {
    slug: "treasurer",
    title: "Treasurer guide",
    blurb:
      "Getting into the console, reading a proof of payment, approving and rejecting, and pulling figures for a committee meeting.",
    audience: ["admin"],
    video: "/tutorial/treasurer.mp4",
    captions: "/tutorial/treasurer.vtt",
    deck: "/tutorial/treasurer-guide.pptx",
    durationLabel: "3 min 24 sec",
    chapters: [
      { title: "Getting into the console", startMs: 272 },
      { title: "Installing it as an app", startMs: 48_816 },
      { title: "Checking a proof of payment", startMs: 71_583 },
      { title: "Approving and rejecting", startMs: 113_484 },
      { title: "Figures for a meeting", startMs: 147_990 },
    ],
  },
  {
    slug: "registrant",
    title: "Guide for couples",
    blurb:
      "Registering, sending proof of payment, inviting another couple, and using your account — written for anyone opening an online portal for the first time.",
    audience: ["attendee", "admin"],
    video: "/tutorial/registrant.mp4",
    captions: "/tutorial/registrant.vtt",
    deck: "/tutorial/registrant-guide.pptx",
    durationLabel: "3 min 43 sec",
    chapters: [
      { title: "Starting your registration", startMs: 271 },
      { title: "Filling in your details", startMs: 35826 },
      { title: "Paying and sending your slip", startMs: 79891 },
      { title: "Inviting another couple", startMs: 124099 },
      { title: "Your account, and installing it", startMs: 163156 },
    ],
  },
];

export function guidesFor(audience: "admin" | "attendee"): Guide[] {
  return GUIDES.filter((g) => g.audience.includes(audience));
}
