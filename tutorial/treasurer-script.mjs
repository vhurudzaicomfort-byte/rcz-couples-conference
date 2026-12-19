/**
 * The Treasurer tutorial, as a single timeline.
 *
 * Each beat is one spoken line and the thing happening on screen while it
 * is said. The recorder holds every shot for at least as long as the line
 * takes, so narration, captions and picture cannot drift apart.
 *
 * Only what the Treasurer can actually reach is covered. The role holds
 * payment:verify, payment:reject and report:read — so this is getting in,
 * installing the console, reading a proof of payment, approving it,
 * rejecting one with a reason, and pulling figures for a meeting. Nothing
 * here shows a screen the role would be refused.
 */

export const CHAPTERS = [
  { id: "ch1", title: "Getting into the console" },
  { id: "ch2", title: "Installing it as an app" },
  { id: "ch3", title: "Checking a proof of payment" },
  { id: "ch4", title: "Approving and rejecting" },
  { id: "ch5", title: "Figures for a meeting" },
];

/**
 * do: (stage) => Promise<void>   what happens on screen
 * say: the narration, written to be read aloud
 * caption: optional shorter caption; defaults to `say`
 */
export const BEATS = [
  /* ---------------------------------------------------- chapter 1 */
  {
    chapter: "ch1",
    say: "Welcome to the Treasurer guide for the Reformed Church International Couples Conference. In the next few minutes you will learn everything your account can do.",
    do: async (s) => {
      await s.page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
      await s.ready();
      await s.hold(600);
    },
  },
  {
    chapter: "ch1",
    say: "You do not create your own account. The conference office creates it for you and sends you a link. Open that link, and this is what you see.",
    do: async (s) => {
      await s.page.goto("http://localhost:3000/invite/demo-token-for-recording", {
        waitUntil: "networkidle",
      });
      await s.ready();
      await s.hold(1200);
    },
  },
  {
    chapter: "ch1",
    say: "Check your own name and email address at the top. If they are not yours, stop, and tell the conference office. Then choose a password. Use at least twelve characters — a short phrase you will remember is far better than a tangle of symbols you will write down.",
    do: async (s) => {
      await s.spotlight("form .rounded-2xl", 1800);
      await s.typeInto('input[autocomplete="new-password"]', "Masvingo July 2027");
      await s.hold(400);
    },
  },
  {
    chapter: "ch1",
    say: "Type it a second time to confirm it, then choose Set my password. Nobody else ever sees it — not the office, and not the person who created your account.",
    do: async (s) => {
      const fields = s.page.locator('input[autocomplete="new-password"]');
      await s.clickOn('input[autocomplete="new-password"] >> nth=1', { hold: 120 });
      await fields.nth(1).type("Masvingo July 2027", { delay: 45 });
      await s.hold(700);
    },
  },
  {
    chapter: "ch1",
    say: "From now on you sign in with your email address and that password. This is the page to come back to each time.",
    do: async (s) => {
      await s.page.goto("http://localhost:3000/login?as=staff", { waitUntil: "networkidle" });
      await s.ready();
      await s.hold(1500);
    },
  },

  /* ---------------------------------------------------- chapter 2 */
  {
    chapter: "ch2",
    say: "Once you are signed in, the console offers to install itself. Choosing Install puts it on your home screen or your desktop, where it opens full screen as an application rather than a browser tab.",
    do: async (s, ctx) => {
      await ctx.gotoAdmin("/admin");
      await s.page.evaluate(() => {
        const e = new Event("beforeinstallprompt");
        e.prompt = async () => {};
        e.userChoice = Promise.resolve({ outcome: "accepted" });
        window.dispatchEvent(e);
      });
      await s.hold(900);
      await s.spotlight("main .rounded-xl", 2000);
    },
  },
  {
    chapter: "ch2",
    say: "On an iPhone there is no install button. Open the share menu in Safari and choose Add to Home Screen instead. On a computer, look for the install icon at the right-hand end of the address bar.",
    do: async (s) => {
      await s.hold(1200);
      await s.glide(640, 300, 900);
      await s.hold(900);
    },
  },

  /* ---------------------------------------------------- chapter 3 */
  {
    chapter: "ch3",
    say: "This is your overview. Six couples have registered, eight hundred dollars has been collected, and four hundred is still outstanding. These figures come from the conference database as it stands right now.",
    do: async (s, ctx) => {
      await ctx.gotoAdmin("/admin");
      await s.hold(1400);
      await s.spotlight("main .grid > div:nth-child(2)", 1600);
    },
  },
  {
    chapter: "ch3",
    say: "Your work starts under Finance. Everything waiting for you is here: each couple who says they have paid, and the slip they sent as proof.",
    do: async (s) => {
      await s.clickOn('a[href="/admin/finance"]', { ms: 900, hold: 1600 });
    },
  },
  {
    chapter: "ch3",
    say: "Each entry shows the couple, what they say they paid, and how. Tatenda and Memory Sibanda say they transferred one hundred dollars, reference F B C four four seven one nine two zero.",
    do: async (s) => {
      await s.spotlight("main li:first-child, main .divide-y > div:first-child", 2400);
    },
  },
  {
    chapter: "ch3",
    say: "Open the slip itself. Read three things before deciding anything. The amount. The date it was paid. And the reference number, which is how you find it on the bank statement.",
    do: async (s, ctx) => {
      await ctx.showSlip();
    },
  },

  /* ---------------------------------------------------- chapter 4 */
  {
    chapter: "ch4",
    say: "One hundred dollars, the fourteenth of February, reference F B C four four seven one nine two zero. If that matches your bank statement, choose Verify.",
    do: async (s, ctx) => {
      await ctx.hideSlip();
      await s.glide(1050, 533, 800);
      await s.spotlight('button:has-text("Verify")', 1500);
    },
  },
  {
    chapter: "ch4",
    say: "The couple's balance updates straight away, and they see it in their own portal without anyone having to telephone them.",
    do: async (s) => {
      await s.hold(1600);
    },
  },
  {
    chapter: "ch4",
    say: "If something is wrong — the amount does not match, or the photograph is too blurred to read — choose Reject instead.",
    do: async (s) => {
      await s.clickOn('button:has-text("Reject")', { ms: 800, hold: 1000 });
    },
  },
  {
    chapter: "ch4",
    say: "Say why, in one plain sentence. The couple is told, and can send a clearer slip from their own account. Never reject without a reason — the reason is the only thing they see.",
    do: async (s) => {
      await s.typeInto("textarea", "The amount on the slip is fifty dollars, not one hundred.");
      await s.hold(1400);
    },
  },

  /* ---------------------------------------------------- chapter 5 */
  {
    chapter: "ch5",
    say: "Before a committee meeting you will be asked for figures. Go to Reports. Every report here is read live from the database, so it is correct at the moment you open it.",
    do: async (s) => {
      await s.clickOn('a[href="/admin/reports"]', { ms: 900, hold: 1800 });
    },
  },
  {
    chapter: "ch5",
    say: "Take a worked example. Open Registrations by congregation and choose Preview. The report opens underneath, so scroll down to it.",
    do: async (s) => {
      await s.clickOn('button:has-text("Preview") >> nth=1', { ms: 900, hold: 900 });
      // The preview renders below the catalogue; without this the camera
      // stays on the cards and the narration describes an unseen table.
      await s.scrollTo(".print-report", 1100);
    },
  },
  {
    chapter: "ch5",
    say: "Six couples across five congregations, and eight hundred dollars collected. Highfield has two couples and two hundred dollars. Those two numbers together are what a treasurer is usually asked for.",
    do: async (s) => {
      await s.spotlight(".print-report table, .print-report", 2600);
    },
  },
  {
    chapter: "ch5",
    say: "Choose Excel to download the same figures as a spreadsheet you can attach to an email, or print it straight to a PDF for the meeting folder.",
    do: async (s) => {
      await s.hold(2400);
    },
  },
  {
    chapter: "ch5",
    say: "That is the whole of your account: approve and reject proof of payment, and pull the figures. If a screen asks for something you do not recognise, stop and ask the conference office rather than guessing. Thank you for serving.",
    do: async (s) => {
      await s.hold(2200);
    },
  },
];
