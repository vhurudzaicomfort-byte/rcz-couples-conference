/**
 * Builds the two guide decks.
 *
 * Each deck follows its video step for step, using frames lifted from that
 * video — so the slides cannot drift away from the recording, and a
 * re-record regenerates both together.
 *
 * Written to stand on its own: someone who never watches the video should
 * be able to work from the deck alone, which is why each slide carries the
 * instruction in words and not just a picture.
 */

const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/23bab5b0-96ca-4241-9085-0e69712817a3_a1623242-34fe-4828-9f3f-02033ce638ae/pptx/scripts/apply_theme.js");

const THEME = {
  name: "RCI Couples Conference",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0F1F36", // conference navy
    lt1: "FFFFFF",
    dk2: "14324F",
    lt2: "EEF3F8",
    accent1: "129AC9", // conference blue
    accent2: "0F1F36",
    accent3: "1C7F43",
    accent4: "C0392B",
    accent5: "4A6B91",
    accent6: "8FB6D6",
    hlink: "129AC9",
    folHlink: "4A6B91",
  },
};

const NAVY = "0F1F36";
const BLUE = "129AC9";
const INK = "14324F";
const MUTE = "4A6B91";
const PAPER = "EEF3F8";

function deck({ file, title, subtitle, audience, slides }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.author = "Reformed Church International";
  pres.company = "Reformed Church International";
  pres.title = title;

  const C = pres.SchemeColor;

  // --- layouts ---------------------------------------------------------
  // The cover carries no placeholders. Filling one on a dark master went
  // out as text the renderer never drew — plain text boxes are one less
  // thing between the words and the slide.
  pres.defineSlideMaster({
    title: "COVER",
    background: { color: NAVY },
  });

  pres.defineSlideMaster({
    title: "STEP",
    background: { color: "FFFFFF" },
    slideNumber: { x: 12.6, y: 7.0, fontSize: 10, color: MUTE },
    objects: [
      { text: { text: "", options: { placeholder: "title", x: 0.6, y: 0.45, w: 12.1, h: 0.75, fontSize: 30, bold: true, color: NAVY, fontFace: THEME.headFontFace } } },
      { text: { text: "", options: { placeholder: "body", x: 0.6, y: 1.3, w: 4.5, h: 5.2, fontSize: 15, color: INK, valign: "top" } } },
      { text: { text: title, options: { x: 0.6, y: 7.0, w: 7, h: 0.3, fontSize: 10, color: MUTE } } },
    ],
  });

  pres.defineSlideMaster({
    title: "DIVIDER",
    background: { color: PAPER },
    objects: [
      { text: { text: "", options: { placeholder: "title", x: 0.9, y: 3.0, w: 11.5, h: 1.2, fontSize: 36, bold: true, color: NAVY, fontFace: THEME.headFontFace } } },
      { text: { text: "", options: { placeholder: "body", x: 0.9, y: 4.2, w: 9.5, h: 1.2, fontSize: 16, color: MUTE } } },
    ],
  });

  // --- cover -----------------------------------------------------------
  pres.addSection({ title: "Cover" });
  const cover = pres.addSlide({ masterName: "COVER", sectionTitle: "Cover" });
  cover.addText("Reformed Church International", {
    x: 0.9, y: 1.7, w: 11, h: 0.4, fontSize: 14, bold: true,
    color: BLUE, charSpacing: 3, isTextBox: true,
  });
  cover.addText(title, {
    x: 0.9, y: 2.4, w: 11.5, h: 1.5, fontSize: 44, bold: true,
    color: "FFFFFF", fontFace: THEME.headFontFace, isTextBox: true, margin: 0,
  });
  cover.addText(subtitle, {
    x: 0.9, y: 3.95, w: 10.5, h: 1.1, fontSize: 18,
    color: "8FB6D6", isTextBox: true, margin: 0,
  });
  cover.addText("Annual Couples Conference 2027  ·  9 – 11 July  ·  Clevers Lakeside Resort, Masvingo", {
    x: 0.9, y: 5.6, w: 11.5, h: 0.4, fontSize: 13, color: "8FB6D6", isTextBox: true,
  });
  cover.addNotes(`${title}. ${audience}`);

  // --- steps -----------------------------------------------------------
  let section = null;
  for (const s of slides) {
    if (s.divider) {
      pres.addSection({ title: s.divider });
      section = s.divider;
      const d = pres.addSlide({ masterName: "DIVIDER", sectionTitle: section });
      d.addText(s.divider, { placeholder: "title" });
      if (s.blurb) d.addText(s.blurb, { placeholder: "body" });
      continue;
    }

    const sl = pres.addSlide({ masterName: "STEP", sectionTitle: section ?? "Cover" });
    sl.addText(s.title, { placeholder: "title" });
    sl.addText(
      s.points.map((p, i) => ({
        text: p,
        options: { bullet: true, breakLine: i < s.points.length - 1, paraSpaceAfter: 10 },
      })),
      { placeholder: "body" },
    );

    if (s.image) {
      // The shot sits in a soft plate so a white screenshot has an edge.
      sl.addShape(pres.ShapeType.roundRect, {
        x: 5.32, y: 1.22, w: 7.46, h: 4.36, rectRadius: 0.08,
        fill: { color: PAPER }, line: { color: "D8E2EC", width: 1 },
        objectName: "shot plate",
      });
      sl.addImage({ path: s.image, x: 5.4, y: 1.3, w: 7.3, h: 4.2, objectName: "screen" });
    }

    if (s.callout) {
      sl.addShape(pres.ShapeType.roundRect, {
        x: 5.4, y: 5.75, w: 7.3, h: 0.9, rectRadius: 0.08,
        fill: { color: NAVY }, objectName: "callout",
      });
      sl.addText(s.callout, {
        x: 5.6, y: 5.82, w: 6.9, h: 0.76, fontSize: 13, color: "FFFFFF",
        valign: "middle", isTextBox: true, margin: 0,
      });
    }

    sl.addNotes(s.notes ?? s.points.join(" "));
  }

  return pres.writeFile({ fileName: file }).then(() => applyTheme(file, THEME));
}

const T = "/tmp/deck/treasurer";
const R = "/tmp/deck/registrant";

(async () => {
  await deck({
    file: "public/tutorial/treasurer-guide.pptx",
    title: "Treasurer guide",
    subtitle: "Reviewing proof of payment, approving and rejecting, and pulling figures for a meeting",
    audience: "For the conference treasurer.",
    slides: [
      { divider: "Getting in", blurb: "You do not create your own account — the office creates it and sends you a link." },
      {
        title: "Set your password",
        points: [
          "The conference office creates your account and sends you a single-use link.",
          "Check your own name and email at the top. If they are not yours, stop and tell the office.",
          "Choose at least twelve characters. A short phrase beats a tangle of symbols.",
          "Nobody else ever sees it — not the office, not whoever created the account.",
        ],
        image: `${T}/02.jpg`,
        callout: "The link works once and expires after 72 hours. If it lapses, ask for a new one.",
      },
      {
        title: "Signing in afterwards",
        points: [
          "From then on you sign in with your email address and that password.",
          "This is the page to return to each time.",
          "Forgotten it? Ask the office to send a new link — it doubles as the reset.",
        ],
        image: `${T}/04.jpg`,
      },
      { divider: "Installing the console", blurb: "So it opens from your home screen like any other application." },
      {
        title: "Install it as an app",
        points: [
          "Once signed in, the console offers to install itself.",
          "Choose Install. It then opens full screen, with no browser around it.",
          "On an iPhone there is no button: open Share in Safari, then Add to Home Screen.",
          "On a computer, look for the install icon at the right of the address bar.",
        ],
        image: `${T}/05.jpg`,
      },
      { divider: "Proof of payment", blurb: "The work the treasurer account exists to do." },
      {
        title: "Your overview",
        points: [
          "Registrations, money collected, and money still outstanding.",
          "These figures are read from the conference database as you open the page.",
          "Your menu shows only what your role can reach — seven items, not seventeen.",
        ],
        image: `${T}/07.jpg`,
      },
      {
        title: "The finance queue",
        points: [
          "Everything waiting for you sits under Finance.",
          "Each entry shows the couple, what they say they paid, and how.",
          "The amount shown is the couple's claim, not a verified fact — that is your job.",
        ],
        image: `${T}/08.jpg`,
      },
      {
        title: "Read the slip before deciding",
        points: [
          "Open the attachment and check three things.",
          "The amount.",
          "The date it was paid.",
          "The reference number — this is how you find it on the bank statement.",
        ],
        image: `${T}/10.jpg`,
        callout: "Never approve from the figure typed into the form. Approve from the slip.",
      },
      {
        title: "Approving",
        points: [
          "If the slip matches the bank statement, choose Verify.",
          "The couple's balance updates immediately.",
          "They see it in their own portal — nobody has to telephone them.",
        ],
        image: `${T}/11.jpg`,
      },
      {
        title: "Rejecting, with a reason",
        points: [
          "Wrong amount, or a photograph too blurred to read? Choose Reject.",
          "Say why in one plain sentence.",
          "The couple is told, and can send a clearer slip from their own account.",
        ],
        image: `${T}/13.jpg`,
        callout: "Never reject without a reason. The reason is the only thing the couple sees.",
      },
      { divider: "Figures for a meeting", blurb: "A worked example you can repeat before any committee." },
      {
        title: "Open the report",
        points: [
          "Go to Reports. Every report is read live from the database.",
          "Choose Registrations by congregation, then Preview.",
          "The report opens underneath the cards — scroll down to it.",
        ],
        image: `${T}/15.jpg`,
      },
      {
        title: "A worked example",
        points: [
          "Six couples across five congregations.",
          "Eight hundred dollars collected in total.",
          "Highfield: two couples, two hundred dollars.",
          "Those two figures together are what a treasurer is usually asked for.",
        ],
        image: `${T}/16.jpg`,
        callout: "Excel downloads the same figures as a spreadsheet. PDF prints it for the meeting folder.",
      },
      {
        title: "If something looks wrong",
        points: [
          "Your account can approve and reject proof of payment, and read reports.",
          "It cannot edit registrations, allocate rooms or send messages — those are other roles.",
          "If a screen asks for something you do not recognise, stop and ask the conference office rather than guessing.",
        ],
        image: `${T}/19.jpg`,
      },
    ],
  });
  console.log("treasurer deck written");

  await deck({
    file: "public/tutorial/registrant-guide.pptx",
    title: "Guide for couples",
    subtitle: "Registering, paying, inviting another couple, and using your account",
    audience: "For couples attending the conference.",
    slides: [
      { divider: "Starting your registration", blurb: "Everything begins on the conference website." },
      {
        title: "Open the website and choose Register",
        points: [
          "On a phone it looks the same, only narrower. The buttons are in the same order.",
          "There is no separate sign-up step — registering creates your account at the same time.",
          "You will need an email address you actually open.",
        ],
        image: `${R}/01.jpg`,
      },
      {
        title: "Five short steps",
        points: [
          "The steps are listed down the left so you always know where you are.",
          "Account, first spouse, second spouse, preferences, payment.",
          "You can go Back at any point without losing what you typed.",
        ],
        image: `${R}/02.jpg`,
      },
      { divider: "Filling in your details", blurb: "Take your time. There are no wrong answers." },
      {
        title: "Your account",
        points: [
          "Say whether you are registering yourselves or another couple.",
          "Give an email address you open — reference number, ticket and notices all go there.",
          "Choose a password of twelve characters or more.",
        ],
        image: `${R}/03.jpg`,
        callout: "A short phrase you will remember is safer than a tangle of symbols you will write down.",
      },
      {
        title: "Both spouses, then preferences",
        points: [
          "Each spouse in turn: full name, email and phone.",
          "Add a dietary note if either of you needs one.",
          "Then congregation, city, accommodation and how you are travelling.",
        ],
        image: `${R}/06.jpg`,
        callout: "The kitchen works from exactly what you type. If there is an allergy, write it.",
      },
      { divider: "Paying and sending your slip", blurb: "Two hundred dollars for the couple, or a hundred now." },
      {
        title: "Pay, then attach the proof",
        points: [
          "Two hundred United States dollars for the couple.",
          "Pay in full, or a one hundred dollar deposit now and the rest later.",
          "Pay by bank transfer or EcoCash using the details shown, then attach your slip.",
        ],
        image: `${R}/08.jpg`,
        callout: "A photograph of the slip taken on your phone is fine — if the amount, date and reference are readable.",
      },
      {
        title: "Your reference number",
        points: [
          "Submit, and you are given a reference beginning RCI.",
          "Write it down.",
          "That number identifies you in every conversation with the conference office.",
        ],
        image: `${R}/09.jpg`,
      },
      {
        title: "Paying the balance later",
        points: [
          "Go to Payments in your account and send the second slip from there.",
          "The same page is where you respond if the treasurer asks for a clearer one.",
          "You do not need to register again, and you do not need to telephone anyone.",
        ],
        image: `${R}/10.jpg`,
      },
      { divider: "Inviting another couple", blurb: "Most couples come because another couple asked them." },
      {
        title: "Create an invitation",
        points: [
          "Your account has a page for this: Invite a couple.",
          "Add their names and email and we will send it for you.",
          "Or leave both blank, create the link, and send it yourself on WhatsApp.",
        ],
        image: `${R}/12.jpg`,
      },
      {
        title: "What they see, and what you see",
        points: [
          "When they open your link, your names appear at the top of the registration page.",
          "They register in the ordinary way — the invitation reserves nothing and changes no price.",
          "Your page then shows each invitation as not opened, opened, or registered.",
        ],
        image: `${R}/14.jpg`,
      },
      { divider: "Your account", blurb: "What each page is for, and getting it onto your phone." },
      {
        title: "The pages in your account",
        points: [
          "Dashboard — where your registration stands.",
          "Payments — what you have paid and what the treasurer has verified.",
          "QR Ticket — one ticket per spouse, once payment is verified in full.",
          "Couple Profile — where you correct anything typed wrongly.",
        ],
        image: `${R}/15.jpg`,
      },
      {
        title: "Your tickets work without signal",
        points: [
          "Show the code at the registration desk.",
          "Your ticket is kept on your own phone, so it opens with no signal at all.",
          "That matters at Clevers Lakeside.",
        ],
        image: `${R}/16.jpg`,
      },
      {
        title: "Install it on your phone",
        points: [
          "Choose Install, and the portal sits on your home screen like any other app.",
          "On an iPhone: open Share in Safari, then Add to Home Screen.",
          "After that it opens straight from the icon, with nothing to search for.",
        ],
        image: `${R}/18.jpg`,
        callout: "Confused by anything? Use Ask us at the bottom of any page. We would rather answer than have you guess.",
      },
    ],
  });
  console.log("registrant deck written");
})();
