/**
 * Renders every email template to /tmp/email-previews so the branding can be
 * looked at rather than guessed at.
 *
 *   npx tsx scripts/preview-emails.mts
 *
 * lib/email.ts carries `import "server-only"`, which throws outside Next, so
 * the module is copied without that line and imported from the copy.
 */
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";

const OUT = "/tmp/email-previews";
const SHIM = "lib/__email-preview.ts";

mkdirSync(OUT, { recursive: true });
writeFileSync(
  SHIM,
  readFileSync("lib/email.ts", "utf8").replace(/^import "server-only";$/m, ""),
);

try {
  const { render } = await import("./../lib/__email-preview.ts");

  const sample = {
    ref: "RCI-2027-0001",
    s1Name: "Tendai",
    s2Name: "Rudo",
    amountUSD: 100,
    totalUSD: 200,
    balanceUSD: 100,
    couple: "Tendai & Rudo Sibanda",
    congregation: "RCI Masvingo Central",
    method: "Bank transfer",
    fullySettled: false,
    venue: "Clevers Lakeside Resort",
    roomNumber: "214",
    roomType: "Twin",
    reason: "The slip was cut off and the amount was not visible.",
    daysToGo: 14,
  };

  const templates = [
    "registration-received",
    "treasurer-new-pop",
    "payment-verified",
    "payment-rejected",
    "balance-reminder",
    "room-allocated",
    "joining-instructions",
    "schedule-published",
    "conference-reminder",
    "post-conference",
  ] as const;

  for (const t of templates) {
    const { html } = render(t, sample);
    writeFileSync(`${OUT}/${t}.html`, html);
    console.log(`${t.padEnd(24)} ${html.length} bytes`);
  }
  console.log(`\nOpen them from ${OUT}`);
} finally {
  rmSync(SHIM, { force: true });
}
