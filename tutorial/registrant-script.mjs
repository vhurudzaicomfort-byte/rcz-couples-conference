/**
 * The registrant tutorial.
 *
 * Written for someone using an online portal for the first time: what to
 * click, what happens next, and how to know it worked. Every screen shown
 * is one that exists — nothing here demonstrates a button that is not
 * there.
 */

export const CHAPTERS = [
  { id: "r1", title: "Starting your registration" },
  { id: "r2", title: "Filling in your details" },
  { id: "r3", title: "Paying and sending your slip" },
  { id: "r4", title: "Inviting another couple" },
  { id: "r5", title: "Your account, and installing it" },
];

export const BEATS = [
  /* ------------------------------------------------- chapter 1 */
  {
    chapter: "r1",
    say: "Welcome. This guide shows you how to register for the Reformed Church International Annual Couples Conference, and how to use your account afterwards. You do not need to be good with computers. Take your time, and pause whenever you need to.",
    do: async (s, ctx) => {
      await ctx.goto("/");
      await s.hold(900);
    },
  },
  {
    chapter: "r1",
    say: "Everything starts on the conference website. On a phone it looks the same, just narrower — the buttons are in the same order. Choose Register.",
    do: async (s) => {
      await s.hold(1400);
      await s.clickOn('a[href="/register"]', { ms: 1000, hold: 1600 });
    },
  },
  {
    chapter: "r1",
    say: "There is no separate sign-up step. Registering creates your account at the same time, using the email address you already have. There are five short steps, listed down the left, and you can see where you are at any moment.",
    do: async (s) => {
      await s.spotlight("aside ol", 2600);
    },
  },

  /* ------------------------------------------------- chapter 2 */
  {
    chapter: "r2",
    say: "First, say whether you are registering yourselves or another couple, then give an email address you actually open. Your reference number, your ticket and every notice go there.",
    do: async (s) => {
      await s.clickOn('button:has-text("Ourselves")', { ms: 900, hold: 700 });
      await s.typeInto("#email", "munyaradzi.dube@example.org");
    },
  },
  {
    chapter: "r2",
    say: "Add a phone number, then choose a password for coming back later. Twelve characters or more — a short phrase is both safer and easier to remember than a tangle of symbols.",
    do: async (s, ctx) => {
      await s.typeInto("#phone", "+263 77 000 0042");
      await s.typeInto("#password", "Masvingo July 2027");
      await s.hold(500);
      await ctx.nextStep();
    },
  },
  {
    chapter: "r2",
    say: "Now each spouse in turn. Full name, and a dietary note if either of you needs one. The kitchen at Clevers works from exactly what you type here, so if there is an allergy, write it.",
    do: async (s, ctx) => {
      await s.typeInto("#s1Name", "Munyaradzi Dube");
      await ctx.quickFill({
        s1Email: "munyaradzi.dube@example.org",
        s1Phone: "+263 77 000 0042",
      });
      await s.hold(400);
      await ctx.nextStep();
      await s.typeInto("#s2Name", "Shamiso Dube");
      await ctx.quickFill({
        s2Email: "shamiso.dube@example.org",
        s2Phone: "+263 77 000 0043",
      });
      await s.hold(400);
      await ctx.nextStep();
    },
  },
  {
    chapter: "r2",
    say: "Then your preferences — your congregation, your city, whether you need accommodation, and how you are travelling. Answer them as they apply to you. There are no wrong answers here.",
    do: async (s, ctx) => {
      await s.typeInto("#congregation", "Gweru");
      await s.typeInto("#city", "Gweru");
      await ctx.quickFill({ accommodation: "", transport: "", workshop: "" });
      // Choosing how you travel reveals one more question.
      // The field asks for a pick-up point, so answer with one.
      await ctx.quickFill({ transportDetail: "Harare — Mbare Musika" });
      await s.hold(700);
    },
  },

  /* ------------------------------------------------- chapter 3 */
  {
    chapter: "r3",
    say: "The last step is payment. Two hundred United States dollars for the couple, and you may pay the full amount now or a one hundred dollar deposit with the rest later.",
    do: async (s, ctx) => {
      await ctx.nextStep();
      await ctx.redactNow();
      await s.hold(1600);
    },
  },
  {
    chapter: "r3",
    say: "Pay by bank transfer or EcoCash using the details shown, then attach your proof of payment. A photograph of the slip taken on your phone is perfectly acceptable, as long as the amount, the date and the reference are readable.",
    do: async (s, ctx) => {
      await s.typeInto("#paymentReference", "FBC 4471920");
      await ctx.attachSlip();
      await ctx.redactNow();
      await s.hold(1200);
    },
  },
  {
    chapter: "r3",
    say: "Submit, and you are given a reference number beginning R C I. Write it down. That number identifies you in every conversation with the conference office.",
    do: async (s, ctx) => {
      await ctx.submit();
      await s.hold(2000);
    },
  },
  {
    chapter: "r3",
    say: "If you pay the balance later, or if the treasurer asks for a clearer slip, go to Payments in your account and send it from there. You do not need to register again, and you do not need to telephone anyone.",
    do: async (s, ctx) => {
      await ctx.goto("/dashboard/payments");
      await s.hold(1600);
      await s.scrollTo("main form", 900);
      await s.hold(1400);
    },
  },

  /* ------------------------------------------------- chapter 4 */
  {
    chapter: "r4",
    say: "Most couples come to this conference because another couple asked them. Your account has a page for exactly that: Invite a couple.",
    do: async (s) => {
      await s.clickOn('a[href="/dashboard/invite"]', { ms: 900, hold: 1600 });
    },
  },
  {
    chapter: "r4",
    say: "Add their names and email address and we will send the invitation for you. Or leave both blank, create the link, and send it yourself on WhatsApp — which is how most of these actually travel.",
    do: async (s) => {
      await s.typeInto('input[placeholder^="e.g. Tendai"]', "Tendai & Rufaro");
      await s.hold(900);
    },
  },
  {
    chapter: "r4",
    say: "When they open your link they see your names at the top of the registration page, so they know who asked them. They register in the ordinary way — the invitation reserves nothing and changes no price.",
    do: async (s, ctx) => {
      await ctx.goto("/register?invite=K7MP-3QDT");
      await s.hold(2200);
    },
  },
  {
    chapter: "r4",
    say: "Back on your own page you can see what became of each invitation: not opened yet, opened, or registered — with the names of the couple who joined you.",
    do: async (s, ctx) => {
      await ctx.goto("/dashboard/invite");
      await s.hold(1400);
      await s.spotlight("main .space-y-3", 2400);
    },
  },

  /* ------------------------------------------------- chapter 5 */
  {
    chapter: "r5",
    say: "That is your account. Your dashboard shows where your registration stands. Payments shows what you have paid and what the treasurer has verified.",
    do: async (s, ctx) => {
      await ctx.goto("/dashboard");
      await s.hold(2200);
    },
  },
  {
    chapter: "r5",
    say: "Q R Ticket holds your two tickets, one for each spouse, once your payment is verified in full. Show the code at the registration desk. It also works with no signal at all, which matters at Clevers Lakeside.",
    do: async (s, ctx) => {
      await ctx.markSettled();
      await ctx.goto("/dashboard/ticket");
      await s.hold(2400);
    },
  },
  {
    chapter: "r5",
    say: "Couple Profile is where you correct anything you typed wrongly. Bookings, Meals, Schedule and Couples Awards fill in as the conference draws nearer.",
    do: async (s, ctx) => {
      await ctx.goto("/dashboard/profile");
      await s.hold(2200);
    },
  },
  {
    chapter: "r5",
    say: "Finally, install the portal so it sits on your home screen like any other app. Choose Install. On an iPhone, open the share menu in Safari and choose Add to Home Screen instead.",
    do: async (s, ctx) => {
      await ctx.goto("/dashboard");
      await s.page.evaluate(() => {
        const e = new Event("beforeinstallprompt");
        e.prompt = async () => {};
        e.userChoice = Promise.resolve({ outcome: "accepted" });
        window.dispatchEvent(e);
      });
      await s.hold(1000);
      await s.spotlight("main .rounded-xl", 2200);
    },
  },
  {
    chapter: "r5",
    say: "After that it opens straight from the icon, full screen, with no browser and nothing to search for. If anything on these screens confuses you, use Ask us at the bottom of any page. We would rather answer a question than have you guess. We look forward to seeing you in Masvingo.",
    do: async (s) => {
      await s.hold(3000);
    },
  },
];
