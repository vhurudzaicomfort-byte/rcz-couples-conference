/**
 * Produces the couples' tutorial recording.
 *
 * Demo records served into the real screens, as with the Treasurer guide.
 * The couple filmed here does not exist.
 */

import { record, stub, mintCookie } from "./record.mjs";
import { BEATS, CHAPTERS } from "./registrant-script.mjs";
import { PORTAL_ME, PORTAL_ME_SETTLED } from "./fixtures.mjs";

/**
 * What never reaches the picture: the conference bank account, the
 * treasurer's EcoCash number, and the committee's own telephone numbers.
 * All of it is on the register page for good reason, and none of it
 * belongs in a file that will be forwarded around for the next year.
 * The demo couple's own +263 77 000 00xx numbers are invented and stay.
 */
const REDACT = [
  "\\b\\d{4}\\s?\\d{6}\\s?\\d{3}\\b",
  "\\+263\\s?7[0-9]\\s?(?!000)[0-9]{3}\\s?[0-9]{4}",
  "account number",
];

const INVITATIONS = {
  stats: { sent: 3, opened: 2, registered: 1 },
  invitations: [
    {
      id: "i1", code: "K7MP-3QDT", invitee_name: "Tendai & Rufaro",
      invitee_email: "tendai@example.org", sent_at: "2027-02-12T10:00:00Z",
      opened_at: "2027-02-12T18:22:00Z", created_at: "2027-02-12T10:00:00Z",
      registered_ref: "RCI-2027-0046", registered_couple: "Tendai & Rufaro Zhou",
    },
    {
      id: "i2", code: "B4WN-9FHJ", invitee_name: null, invitee_email: null,
      sent_at: null, opened_at: "2027-02-13T08:00:00Z",
      created_at: "2027-02-13T07:00:00Z", registered_ref: null, registered_couple: null,
    },
    {
      id: "i3", code: "T8QR-2KMV", invitee_name: "Blessing & Mercy",
      invitee_email: null, sent_at: null, opened_at: null,
      created_at: "2027-02-14T06:00:00Z", registered_ref: null, registered_couple: null,
    },
  ],
};

// The ticket chapter needs a settled couple; everything before it shows a
// hundred dollars still outstanding, because that is the ordinary case.
let settled = false;

await record({
  name: "registrant",
  beats: BEATS,
  chapters: CHAPTERS,
  viewport: { width: 1280, height: 800 },

  // The portal probes the console to decide whether to offer the Admin
  // switch. A couple has no staff session, so being refused is correct.
  expectFail: ["/api/admin/session"],

  async setup(stage) {
    await stage.context.addCookies([
      await mintCookie(
        { sub: "reg-demo", ref: PORTAL_ME.ref, email: PORTAL_ME.couple.email },
        "couple",
        "rci_couple",
      ),
    ]);

    await stub(stage.page, {
      "**/api/portal/me": () => (settled ? PORTAL_ME_SETTLED : PORTAL_ME),
      "**/api/portal/invitations": INVITATIONS,
      "**/api/invitations/**": { invite: { inviter: "Munyaradzi & Shamiso Dube" } },
      "**/api/status": { registrationOpen: true },
      "**/api/content*": { content: {} },
    });

    return {
      async goto(path) {
        await stage.page.goto(`http://localhost:3000${path}`, { waitUntil: "networkidle" });
        await stage.ready();
        await stage.redact(REDACT);
        await stage.hold(500);
      },
      /** Move the wizard on without filming every keystroke of every field. */
      async nextStep() {
        await stage.clickOn('button:has-text("Continue"), button:has-text("Next")', {
          ms: 700, hold: 700,
        });
      },
      /** Re-apply redaction after the page reveals new content: the bank
          block only exists once the wizard reaches the payment step. */
      async redactNow() {
        await stage.redact(REDACT);
      },

      /** The balance is paid from here, so the tickets exist. Called at
          the ticket chapter, not at submission: the payments chapter needs
          an outstanding balance for the upload form to be there at all. */
      async markSettled() {
        settled = true;
      },

      /** Fill the supporting fields without filming every keystroke.
          A viewer needs to see the important ones typed, not all twelve. */
      async quickFill(map) {
        for (const [id, value] of Object.entries(map)) {
          const el = stage.page.locator(`#${id}`);
          if ((await el.count()) === 0) continue;
          const tag = await el.first().evaluate((e) => e.tagName);
          if (tag === "SELECT") await el.first().selectOption({ index: 1 }).catch(() => {});
          else await el.first().fill(value).catch(() => {});
        }
        await stage.hold(260);
      },

      /** Attach the specimen slip the way a couple attaches a photograph. */
      async attachSlip() {
        await stage.page.setInputFiles(
          'input[type="file"]',
          "/home/claude/rcz-couples-conference/public/tutorial/demo-pop.png",
        );
        await stage.hold(700);
      },

      /** Submit for real against a stubbed server, so the genuine
          confirmation screen is what the viewer sees. */
      async submit() {
        await stage.page.route("**/api/register", async (route) => {
          await route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ ok: true, ref: "RCI-2027-0042" }),
          });
        });
        await stage.clickOn('button:has-text("Submit registration")', {
          ms: 900, hold: 1800,
        });
      },
    };
  },
});
