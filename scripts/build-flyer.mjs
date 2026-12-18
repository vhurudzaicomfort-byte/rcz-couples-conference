/**
 * Builds the shareable conference flyer.
 *
 * 1080x1350, the portrait ratio WhatsApp and Instagram show without cropping
 * — which is where a church flyer actually travels.
 *
 * The photograph it replaces was a snapshot taken at Montclair Resort in
 * Nyanga, with that venue's banner legible behind the group, on a flyer
 * advertising Clevers Lakeside in Masvingo. Two venues on one flyer is worse
 * than a plain one.
 *
 *   npm run dev && node scripts/build-flyer.mjs
 */

import pw from "/opt/npm-tools/node_modules/playwright/index.js";
const { chromium } = pw;
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const b64 = async (p) => (await readFile(path.join(root, p))).toString("base64");

const hall = await b64("public/images/sponsorship/hall.webp");
const seal = await b64("public/brand/seal.png");
const qr = (await readFile("/tmp/qr.png")).toString("base64");
const mont = await b64(
  "node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2",
);

const NAVY = "#0C1628";
const RULE = "#16294A";
const BLUE = "#2BB3E0";
const PALE = "#9FC4DD";

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Mont';src:url(data:font/woff2;base64,${mont}) format('woff2-variations');font-weight:100 900;}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;font-family:'Mont',system-ui,sans-serif;overflow:hidden}
</style></head><body>
<div style="position:relative;width:1080px;height:1350px;background:${NAVY};overflow:hidden">

  <!-- Photograph, bled to the top edge and faded into the field so the
       headline sits on colour rather than on a hard horizon. -->
  <img src="data:image/webp;base64,${hall}"
       style="position:absolute;top:0;left:0;width:1080px;height:640px;object-fit:cover" />
  <div style="position:absolute;top:0;left:0;width:1080px;height:640px;
              background:linear-gradient(180deg,rgba(12,22,40,.55) 0%,rgba(12,22,40,.25) 35%,rgba(12,22,40,.92) 86%,${NAVY} 100%)"></div>

  <!-- A scrim under the masthead: the photograph's top-left is a bright
       window, and the motto was unreadable against it. -->
  <div style="position:absolute;top:0;left:0;width:1080px;height:190px;z-index:2;
              background:linear-gradient(180deg,rgba(8,16,30,.78),rgba(8,16,30,0))"></div>

  <!-- Masthead -->
  <div style="position:absolute;top:46px;left:56px;display:flex;align-items:center;gap:18px;z-index:3">
    <img src="data:image/png;base64,${seal}" style="width:66px;height:66px" />
    <div style="line-height:1.15">
      <div style="font-size:23px;font-weight:800;color:#fff;letter-spacing:.01em">
        Reformed Church International
      </div>
      <div style="font-size:13px;font-weight:600;letter-spacing:.24em;color:#BFE0F2;margin-top:5px">
        THY WILL BE DONE
      </div>
    </div>
  </div>

  <div style="position:absolute;top:52px;right:56px;z-index:3;
              background:${BLUE};color:${NAVY};border-radius:999px;
              padding:11px 24px;font-size:15px;font-weight:800;letter-spacing:.14em">
    REGISTRATION OPEN
  </div>

  <!-- Headline -->
  <div style="position:absolute;top:548px;left:56px;right:56px;z-index:3">
    <div style="font-size:19px;font-weight:700;letter-spacing:.26em;color:${BLUE}">
      ANNUAL COUPLES CONFERENCE &nbsp;·&nbsp; 2027
    </div>
    <div style="margin-top:22px;font-size:104px;font-weight:800;line-height:.92;
                color:#fff;letter-spacing:-.025em">
      Loving,<br/>Leaving<br/><span style="color:${BLUE}">&amp; Cleaving</span>
    </div>
    <div style="margin-top:26px;width:132px;height:5px;border-radius:3px;
                background:linear-gradient(90deg,${BLUE},transparent)"></div>
  </div>

  <!-- Details -->
  <div style="position:absolute;top:1012px;left:56px;right:56px;z-index:3;
              display:flex;gap:64px">
    <div>
      <div style="font-size:14px;font-weight:700;letter-spacing:.2em;color:${PALE}">WHEN</div>
      <div style="margin-top:9px;font-size:33px;font-weight:800;color:#fff">9 – 11 July 2027</div>
    </div>
    <div>
      <div style="font-size:14px;font-weight:700;letter-spacing:.2em;color:${PALE}">WHERE</div>
      <div style="margin-top:9px;font-size:33px;font-weight:800;color:#fff">Clevers Lakeside Resort</div>
      <div style="margin-top:4px;font-size:19px;color:${PALE}">Masvingo, Zimbabwe</div>
    </div>
  </div>

  <!-- Price and QR -->
  <div style="position:absolute;left:56px;right:56px;bottom:52px;z-index:3;
              display:flex;align-items:flex-end;justify-content:space-between;gap:40px;
              border-top:1px solid rgba(255,255,255,.16);padding-top:38px">
    <div>
      <div style="font-size:72px;font-weight:800;color:#fff;line-height:1;letter-spacing:-.02em">
        USD $200
      </div>
      <div style="margin-top:12px;font-size:21px;color:${PALE}">
        per couple &nbsp;·&nbsp; <span style="color:${BLUE};font-weight:700">$100 secures your place</span>
      </div>
      <div style="margin-top:6px;font-size:21px;font-weight:700;color:#fff">
        rci-couplesconference2027.com
      </div>
    </div>

    <div style="text-align:center">
      <div style="font-size:13px;font-weight:700;letter-spacing:.18em;color:${PALE};margin-bottom:12px">
        SCAN TO REGISTER
      </div>
      <div style="background:#fff;border-radius:16px;padding:12px;display:inline-block">
        <img src="data:image/png;base64,${qr}" style="width:168px;height:168px;display:block" />
      </div>
    </div>
  </div>

  <!-- Accommodation is not included; saying so on the flyer avoids the
       conversation happening at the registration desk instead. -->
  <div style="position:absolute;left:56px;bottom:22px;font-size:14px;color:#64809c;z-index:3">
    Conference fee excludes accommodation · Non-refundable
  </div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1080, height: 1350 },
  deviceScaleFactor: 1,
});
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(900);

const buf = await page.screenshot();
await writeFile(path.join(root, "public", "flyer-1080x1350.png"), buf);
await browser.close();
console.log("wrote public/flyer-1080x1350.png");
