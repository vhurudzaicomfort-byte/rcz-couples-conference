/**
 * Dark-mode contrast audit.
 *
 * Walks every route in both themes, and for each visible run of text works
 * out the colour it is painted in and the first opaque background behind it,
 * then scores the pair against WCAG. Anything under the threshold is
 * reported with its route, its text and the offending classes.
 *
 * Written because dark mode here is built by inverting a palette, and that
 * technique fails silently: a surface the inversion does not reach keeps its
 * light colour while the text on it goes light, and nothing errors. Eyes
 * miss those. The arithmetic does not.
 *
 *   node scripts/contrast-audit.mjs [baseUrl]
 */

import pw from "/opt/npm-tools/node_modules/playwright/index.js";
const { chromium } = pw;

const BASE = process.argv[2] ?? "http://localhost:3000";

const ROUTES = [
  "/", "/about", "/venue", "/faq", "/help", "/highlights", "/leadership",
  "/packages", "/speakers", "/sponsor", "/sponsor/prospectus", "/register",
  "/login", "/tutorial", "/credits", "/privacy", "/terms", "/design-system",
];

const AUDIT = `(() => {
  const srgb = (c) => { c /= 255; return c <= 0.03928 ? c/12.92 : Math.pow((c+0.055)/1.055, 2.4); };
  const lum = ([r,g,b]) => 0.2126*srgb(r) + 0.7152*srgb(g) + 0.0722*srgb(b);
  const parse = (s) => {
    const m = /rgba?\\(([^)]+)\\)/.exec(s || "");
    if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x));
    return { rgb: [p[0], p[1], p[2]], a: p.length > 3 ? p[3] : 1 };
  };
  const over = (fg, bg, a) => fg.map((c, i) => c * a + bg[i] * (1 - a));

  // Walk up until something paints an opaque background.
  const bgOf = (el) => {
    let node = el, acc = null;
    while (node && node !== document.documentElement) {
      const st = getComputedStyle(node);
      if (st.backgroundImage && st.backgroundImage !== "none") return "GRADIENT";
      const c = parse(st.backgroundColor);
      if (c && c.a > 0) {
        acc = acc === null ? (c.a >= 1 ? c.rgb : { rgb: c.rgb, a: c.a }) : acc;
        if (c.a >= 1) return Array.isArray(acc) ? acc : over(acc.rgb, c.rgb, acc.a);
      }
      node = node.parentElement;
    }
    const html = parse(getComputedStyle(document.documentElement).backgroundColor);
    const base = html && html.a > 0 ? html.rgb : [255,255,255];
    return Array.isArray(acc) ? acc : acc ? over(acc.rgb, base, acc.a) : base;
  };

  const out = [];
  const seen = new Set();

  for (const el of document.querySelectorAll("body *")) {
    // Only elements that directly own visible text.
    const own = [...el.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent.trim())
      .join(" ")
      .trim();
    if (!own || own.length < 2) continue;

    const cs = getComputedStyle(el);
    if (cs.visibility === "hidden" || cs.display === "none" || parseFloat(cs.opacity) < 0.15) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) continue;

    // Text painted by a gradient or clipped to one cannot be scored this way.
    if (cs.webkitTextFillColor === "transparent" || cs.color === "rgba(0, 0, 0, 0)") continue;

    const fgc = parse(cs.color);
    if (!fgc) continue;
    const bg = bgOf(el);
    if (bg === "GRADIENT") continue;
    const fg = fgc.a >= 1 ? fgc.rgb : over(fgc.rgb, bg, fgc.a);

    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1,l2) + 0.05) / (Math.min(l1,l2) + 0.05);

    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    if (ratio >= need) continue;

    const key = own.slice(0, 40) + "|" + el.className;
    if (seen.has(key)) continue;
    seen.add(key);

    out.push({
      text: own.slice(0, 60),
      ratio: Math.round(ratio * 100) / 100,
      need,
      fg: cs.color,
      bg: "rgb(" + bg.map((v) => Math.round(v)).join(", ") + ")",
      cls: (typeof el.className === "string" ? el.className : "").slice(0, 110),
      tag: el.tagName.toLowerCase(),
    });
  }
  return out;
})()`;

const browser = await chromium.launch();
let total = 0;
const report = [];

for (const theme of ["dark", "light"]) {
  for (const route of ROUTES) {
    const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
    await page.addInitScript((t) => localStorage.setItem("rci-theme", t), theme);
    try {
      await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 25000 });
      await page.waitForTimeout(700);
      // Reveal anything that only renders after scrolling.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);

      const issues = await page.evaluate(AUDIT);
      if (issues.length) {
        report.push({ theme, route, issues });
        total += issues.length;
      }
    } catch (err) {
      report.push({ theme, route, error: String(err).slice(0, 120) });
    }
    await page.close();
  }
}
await browser.close();

// Group by the colour pair, which is the thing that actually needs fixing.
const groups = new Map();
for (const r of report) {
  if (r.error) { console.log(`[${r.theme}] ${r.route} — ${r.error}`); continue; }
  for (const i of r.issues) {
    const key = `${r.theme}|${i.fg}|${i.bg}`;
    const g = groups.get(key) ?? {
      theme: r.theme, fg: i.fg, bg: i.bg, ratio: i.ratio,
      count: 0, routes: new Set(), classes: new Set(), sample: i.text,
    };
    g.count += 1;
    g.routes.add(r.route);
    const tok = (i.cls.match(/text-[a-z]+-\d+|text-white|bg-[a-z]+-\d+/g) || []).join(" ");
    if (tok) g.classes.add(tok);
    groups.set(key, g);
  }
}

const sorted = [...groups.values()].sort((a, b) => b.count - a.count);
for (const g of sorted) {
  console.log(`\n[${g.theme}] ${g.ratio}:1  x${g.count}`);
  console.log(`  ${g.fg} on ${g.bg}`);
  console.log(`  classes: ${[...g.classes].slice(0, 3).join(" | ") || "(none)"}`);
  console.log(`  sample: "${g.sample}"`);
  console.log(`  routes: ${[...g.routes].slice(0, 8).join(", ")}${g.routes.size > 8 ? ` +${g.routes.size - 8}` : ""}`);
}
const dark = sorted.filter((g) => g.theme === "dark").reduce((n, g) => n + g.count, 0);
console.log(`\n==== ${total} failures — ${dark} dark, ${total - dark} light — in ${sorted.length} distinct colour pairs ====`);
