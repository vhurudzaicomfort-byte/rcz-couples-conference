import { openStage, stub, mintCookie } from "./harness.mjs";
import { TREASURER, ADMIN_OVERVIEW, REGISTRATIONS } from "./fixtures.mjs";

const stage = await openStage({
  viewport: { width: 1280, height: 800 },
  video: "/tmp/rec/smoke",
});

await stage.context.addCookies([
  await mintCookie(
    { sub: "staff-1", email: TREASURER.email, name: TREASURER.name, role: "TREASURER" },
    "staff",
    "rci_staff",
  ),
]);

await stub(stage.page, {
  "**/api/admin/session": { name: TREASURER.name, email: TREASURER.email, role: "TREASURER" },
  "**/api/admin/overview": ADMIN_OVERVIEW,
  "**/api/admin/registrations*": { registrations: REGISTRATIONS, total: REGISTRATIONS.length },
});

const res = await stage.page.goto("http://localhost:3000/admin", { waitUntil: "networkidle" });
console.log("admin status:", res.status(), "| url:", stage.page.url());
await stage.ready();
await stage.hold(1200);
const text = (await stage.page.evaluate(() => document.body.innerText)).slice(0, 220);
console.log("screen text:", JSON.stringify(text));
await stage.page.screenshot({ path: "/tmp/rec/smoke.png" });
await stage.glide(640, 400, 500);
const path = await stage.finish();
console.log("video:", path);
