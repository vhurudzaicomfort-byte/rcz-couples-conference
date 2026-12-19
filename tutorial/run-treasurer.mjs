/**
 * Produces the Treasurer tutorial recording.
 *
 * Runs against a local server with a local signing secret and demo records
 * served into the real screens. Nothing touches the live database, and no
 * real couple appears on camera.
 */

import { readFileSync } from "node:fs";

import { record, stub, mintCookie } from "./record.mjs";
import { BEATS, CHAPTERS } from "./treasurer-script.mjs";
import {
  TREASURER, ADMIN_OVERVIEW, REGISTRATIONS, FINANCE, REPORT_SIGNUPS,
} from "./fixtures.mjs";

const SLIP = readFileSync("/home/claude/rcz-couples-conference/public/tutorial/demo-pop.png");

await record({
  name: "treasurer",
  beats: BEATS,
  chapters: CHAPTERS,
  viewport: { width: 1280, height: 800 },

  // The shell asks the couple portal whether to offer the Attendee switch.
  // A treasurer has no couple session, so being refused is the right
  // answer and the switch correctly stays hidden.
  expectFail: ["/api/portal/me"],

  async setup(stage) {
    await stage.context.addCookies([
      await mintCookie(
        { sub: "staff-demo", email: TREASURER.email, name: TREASURER.name, role: "TREASURER" },
        "staff",
        "rci_staff",
      ),
    ]);

    await stub(stage.page, {
      "**/api/admin/session": { name: TREASURER.name, email: TREASURER.email, role: "TREASURER" },
      "**/api/admin/overview": ADMIN_OVERVIEW,
      "**/api/admin/registrations*": { registrations: REGISTRATIONS, total: REGISTRATIONS.length },
      "**/api/admin/payments": FINANCE,
      // Any report id, not just the one the script opens: a miss here used to
      // fail silently and leave the narration describing an empty screen.
      "**/api/admin/reports/*": REPORT_SIGNUPS,
      // The invitation the first chapter opens. The real endpoint needs a
      // database; the screen it drives is the point, not the lookup.
      "**/api/invite*": {
        invite: { name: TREASURER.name, email: TREASURER.email, role: "TREASURER" },
      },
    });

    // The proof of payment itself: a specimen slip, served as the console
    // would serve a real one.
    await stage.page.route("**/api/admin/pop/**", async (route) => {
      await route.fulfill({ status: 200, contentType: "image/png", body: SLIP });
    });

    return {
      /** Bring the specimen slip up over the console, as opening it does. */
      async showSlip() {
        await stage.page.evaluate((src) => {
          const o = document.createElement("div");
          o.id = "tut-slip";
          Object.assign(o.style, {
            position: "fixed", inset: "0", background: "rgba(15,31,54,.75)",
            display: "flex", alignItems: "center", justifyContent: "center",
            zIndex: "2147483640",
          });
          o.innerHTML = `<img src="${src}" style="max-height:88%;border-radius:12px;box-shadow:0 24px 60px rgba(0,0,0,.5)">`;
          document.body.appendChild(o);
        }, "/api/admin/pop/demo");
        await stage.hold(1200);
      },
      async hideSlip() {
        await stage.page.evaluate(() => document.getElementById("tut-slip")?.remove());
        await stage.hold(400);
      },

      async gotoAdmin(path) {
        await stage.page.goto(`http://localhost:3000${path}`, { waitUntil: "networkidle" });
        await stage.ready();
        await stage.hold(500);
      },
    };
  },
});
