/**
 * Generates a sample workbook so the branding can be looked at rather than
 * assumed. Uses representative rows, not the database.
 *
 *   npx tsx scripts/preview-report.mts
 */
import { writeFileSync } from "node:fs";
import { buildReportWorkbook } from "../lib/reports/workbook.ts";
import type { ReportResult } from "../lib/db/reports.ts";

const report: ReportResult = {
  id: "R05",
  name: "Outstanding balances",
  description: "Couples with a balance due, largest first.",
  category: "Finance",
  columns: [
    { key: "ref", label: "Reference" },
    { key: "couple", label: "Couple" },
    { key: "congregation", label: "Congregation" },
    { key: "email", label: "Email" },
    { key: "paid", label: "Paid", type: "money" },
    { key: "total", label: "Fee", type: "money" },
    { key: "balance", label: "Balance due", type: "money" },
  ],
  rows: [
    { ref: "RCI-2027-0004", couple: "Tendai & Rudo Sibanda", congregation: "Highfield", email: "sibanda@example.com", paid: 100, total: 200, balance: 100 },
    { ref: "RCI-2027-0007", couple: "George & Elizabeth Manyuchi", congregation: "Bulawayo City Centre", email: "manyuchi@example.com", paid: 100, total: 200, balance: 100 },
    { ref: "RCI-2027-0011", couple: "Freeman & Flowrence Mutswakatira", congregation: "Budiriro", email: "mutswakatira@example.com", paid: 50, total: 200, balance: 150 },
    { ref: "RCI-2027-0019", couple: "Tapiwa & Lovejoy Jecheche", congregation: "Mufakose", email: "jecheche@example.com", paid: 0, total: 200, balance: 200 },
  ],
};

const wb = await buildReportWorkbook(report);
const buf = await wb.xlsx.writeBuffer();
writeFileSync("/tmp/report-sample.xlsx", Buffer.from(buf));
console.log("wrote /tmp/report-sample.xlsx", Buffer.from(buf).length, "bytes");
