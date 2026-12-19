/**
 * The recording harness.
 *
 * Three jobs:
 *
 *  1. Get past the route guard without a database. The guard verifies the
 *     cookie's signature only, so a token signed with the same local
 *     AUTH_SECRET is enough to render the shells.
 *  2. Serve demo data. Every portal and console screen fetches its data
 *     from an API route, so stubbing those responses gives real components,
 *     real styling and real interactions with invented records.
 *  3. Make the recording watchable. Playwright does not draw a cursor into
 *     its video, so one is injected and animated; without it the viewer
 *     sees fields filling themselves with no visible cause.
 */

import pw from "/opt/npm-tools/node_modules/playwright/index.js";
import { SignJWT } from "/home/claude/rcz-couples-conference/node_modules/jose/dist/webapi/index.js";

const { chromium } = pw;

export const SECRET = "tutorial-recording-secret-not-used-in-production-0001";

export async function mintCookie(payload, audience, name) {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("rci-couples-conference")
    .setAudience(audience)
    .setExpirationTime("8h")
    .sign(new TextEncoder().encode(SECRET));
  return { name, value: token, domain: "localhost", path: "/", httpOnly: true, sameSite: "Lax" };
}

/** A cursor the camera can see, plus the easing that makes it look human. */
const CURSOR_CSS = `
#tut-cursor {
  position: fixed; left: 0; top: 0; width: 26px; height: 26px;
  z-index: 2147483647; pointer-events: none; will-change: transform;
  transform: translate(-100px, -100px);
}
#tut-cursor svg { filter: drop-shadow(0 2px 4px rgba(0,0,0,.45)); }
#tut-cursor.click::after {
  content: ""; position: absolute; left: -9px; top: -9px;
  width: 44px; height: 44px; border-radius: 999px;
  border: 3px solid #129AC9; animation: tut-ping .45s ease-out forwards;
}
@keyframes tut-ping {
  from { transform: scale(.3); opacity: .9; }
  to   { transform: scale(1);  opacity: 0; }
}
/* Nothing in a tutorial should blink or crawl while the viewer is reading. */
*, *::before, *::after {
  animation-duration: .25s !important;
  transition-duration: .25s !important;
}
`;

const CURSOR_HTML = `
<div id="tut-cursor" aria-hidden="true">
  <svg viewBox="0 0 24 24" width="26" height="26">
    <path d="M5 2 L5 20 L10 15.5 L13 22 L16 20.5 L13 14.5 L19.5 14 Z"
          fill="#fff" stroke="#0f1f36" stroke-width="1.5" stroke-linejoin="round"/>
  </svg>
</div>`;

async function installCursor(page) {
  await page.addStyleTag({ content: CURSOR_CSS }).catch(() => {});
  await page.evaluate((html) => {
    if (document.getElementById("tut-cursor")) return;
    document.body.insertAdjacentHTML("beforeend", html);
  }, CURSOR_HTML).catch(() => {});
}

/**
 * A recording session: the browser, the page, and the verbs the scripts use.
 */
export async function openStage({ viewport, video, deviceScaleFactor = 1 }) {
  const browser = await chromium.launch({ args: ["--force-color-profile=srgb"] });
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor,
    recordVideo: { dir: video, size: viewport },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();

  // Video recording starts when the context does, so every caption and
  // narration offset is measured from this instant. Guessing the lead-in
  // later is how narration ends up a second behind the click it describes.
  const t0 = Date.now();

  // The pointer's own position, tracked so moves can start from where it is.
  let at = { x: viewport.width / 2, y: viewport.height + 60 };

  const stage = {
    page,
    context,
    browser,

    /** Milliseconds since the recording began. */
    at() {
      return Date.now() - t0;
    },

    async ready() {
      await installCursor(page);
      page.on("load", () => installCursor(page).catch(() => {}));
    },

    /** Move with easing, so the cursor arrives rather than teleports. */
    async glide(x, y, ms = 650) {
      const from = { ...at };
      const frames = Math.max(12, Math.round(ms / 16));
      for (let i = 1; i <= frames; i += 1) {
        const t = i / frames;
        // easeInOutCubic: slow away, quick across, slow in.
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const cx = from.x + (x - from.x) * e;
        const cy = from.y + (y - from.y) * e;
        await page.mouse.move(cx, cy);
        await page.evaluate(
          ([px, py]) => {
            const c = document.getElementById("tut-cursor");
            if (c) c.style.transform = `translate(${px}px, ${py}px)`;
          },
          [cx, cy],
        ).catch(() => {});
        await page.waitForTimeout(ms / frames);
      }
      at = { x, y };
    },

    /** Move to an element and click it, with the ripple the viewer needs. */
    async clickOn(selector, { ms = 700, hold = 420 } = {}) {
      const el = page.locator(selector).first();
      await el.waitFor({ state: "visible", timeout: 15000 });
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(220);
      const box = await el.boundingBox();
      if (!box) throw new Error(`no box for ${selector}`);
      await stage.glide(box.x + box.width / 2, box.y + box.height / 2, ms);
      await page.evaluate(() => {
        const c = document.getElementById("tut-cursor");
        if (c) { c.classList.remove("click"); void c.offsetWidth; c.classList.add("click"); }
      }).catch(() => {});
      await page.waitForTimeout(160);
      await el.click({ delay: 60 });
      await page.waitForTimeout(hold);
    },

    /** Type at human speed, after moving to the field. */
    async typeInto(selector, text, { delay = 55 } = {}) {
      await stage.clickOn(selector, { hold: 120 });
      await page.locator(selector).first().fill("");
      await page.locator(selector).first().type(text, { delay });
      await page.waitForTimeout(260);
    },

    /** Draw attention to a region without moving the page. */
    async spotlight(selector, ms = 1400) {
      await page.evaluate((sel) => {
        const el = document.querySelector(sel);
        if (!el) return;
        const r = el.getBoundingClientRect();
        const d = document.createElement("div");
        d.className = "tut-spot";
        Object.assign(d.style, {
          position: "fixed", left: `${r.left - 8}px`, top: `${r.top - 8}px`,
          width: `${r.width + 16}px`, height: `${r.height + 16}px`,
          border: "3px solid #129AC9", borderRadius: "14px",
          boxShadow: "0 0 0 9999px rgba(15,31,54,.45)",
          zIndex: "2147483646", pointerEvents: "none",
        });
        document.body.appendChild(d);
      }, selector).catch(() => {});
      await page.waitForTimeout(ms);
      await page.evaluate(() => {
        document.querySelectorAll(".tut-spot").forEach((n) => n.remove());
      }).catch(() => {});
    },

    /**
     * Blur real contact and banking details before the camera sees them.
     *
     * The register page legitimately shows the conference bank account and
     * the committee's telephone numbers — anyone registering needs them.
     * A video is a different thing from a page: it gets forwarded, it
     * outlives the account it names, and a stale account number in a
     * tutorial is how money goes to the wrong place. So the picture keeps
     * the layout and loses the digits.
     */
    async redact(patterns) {
      await page.evaluate((sources) => {
        const res = sources.map((r) => new RegExp(r, "i"));
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const hits = new Set();
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent ?? "";
          if (res.some((re) => re.test(text))) {
            const el = n.parentElement;
            if (el) hits.add(el);
          }
        }
        for (const el of hits) {
          el.style.filter = "blur(7px)";
          el.style.userSelect = "none";
        }
      }, patterns);
    },

    /** Scroll something into view at a pace a viewer can follow. */
    async scrollTo(selector, ms = 700) {
      const el = page.locator(selector).first();
      await el.waitFor({ state: "attached", timeout: 10000 });
      await page.evaluate((sel) => {
        document.querySelector(sel)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, selector);
      await page.waitForTimeout(ms);
    },

    /** Hold the frame still, so a first-time viewer can read it. */
    async hold(ms) {
      await page.waitForTimeout(ms);
    },

    async finish() {
      await page.waitForTimeout(600);
      await context.close();
      await browser.close();
      return page.video()?.path();
    },
  };

  return stage;
}

/** Answer the app's own API calls with demo records. */
export async function stub(page, routes) {
  for (const [pattern, body] of Object.entries(routes)) {
    await page.route(pattern, async (route) => {
      const value = typeof body === "function" ? await body(route) : body;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(value),
      });
    });
  }
}
