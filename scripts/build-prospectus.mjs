/**
 * Prints the prospectus to public/prospectus.pdf.
 *
 * The prospectus is a React page so it stays in step with the packages the
 * site actually offers — one source of truth, not a PDF someone has to
 * remember to re-export. This script is how that page becomes a real file a
 * sponsor can download, which a print dialog cannot be relied on to produce
 * consistently across browsers.
 *
 * Run it after changing lib/sponsorship.ts:
 *
 *   npm run dev            # in one shell
 *   node scripts/build-prospectus.mjs
 *
 * Re-run it whenever the packages change; a stale prospectus is worse than
 * none, because it is quotable.
 */

import pw from "/opt/npm-tools/node_modules/playwright/index.js";
const { chromium } = pw;
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = process.argv[2] ?? "http://localhost:3000";
const OUT = path.join(process.cwd(), "public", "prospectus.pdf");

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1600 } });

await page.goto(`${BASE}/sponsor/prospectus`, {
  waitUntil: "networkidle",
  timeout: 60000,
});

// Fonts and the seal must be in before the layout is measured, or the first
// sheet prints with fallback metrics and everything after it shifts.
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);

await mkdir(path.dirname(OUT), { recursive: true });

await page.pdf({
  path: OUT,
  format: "A4",
  printBackground: true,
  preferCSSPageSize: true,
  margin: { top: "0", right: "0", bottom: "0", left: "0" },
});

await browser.close();
console.log(`wrote ${OUT}`);
