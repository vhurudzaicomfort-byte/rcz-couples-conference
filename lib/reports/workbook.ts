import ExcelJS from "exceljs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import type { ReportResult } from "@/lib/db/reports";
import { CONFERENCE } from "@/lib/conference";

/**
 * Builds the branded workbook for a report.
 *
 * Separate from the route so it can be generated and opened in a test — the
 * only way to know the headings, rules and currency formatting are actually
 * right is to look at the file, not at the code that writes it.
 */

const NAVY = "FF142943";
const BRAND = "FF129AC9";
const SOFT = "FFEFF3F9";

export async function buildReportWorkbook(report: ReportResult) {
  const wb = new ExcelJS.Workbook();
  wb.creator = `${CONFERENCE.host} — ${CONFERENCE.name} ${CONFERENCE.edition}`;
  wb.created = new Date();

  const ws = wb.addWorksheet(report.id, {
    views: [{ state: "frozen", ySplit: 5 }], // headings stay put while scrolling
    pageSetup: {
      orientation: report.columns.length > 6 ? "landscape" : "portrait",
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: {
        left: 0.4, right: 0.4, top: 0.6, bottom: 0.5, header: 0.3, footer: 0.3,
      },
    },
  });

  const lastCol = Math.max(report.columns.length, 3);
  const colLetter = (n: number) => ws.getColumn(n).letter;
  const span = (row: number) => `A${row}:${colLetter(lastCol)}${row}`;

  // ---- Letterhead -------------------------------------------------------
  try {
    // The transparent, navy-on-nothing cut of the mark: a navy plate would
    // sit on the sheet as a dark block and print as a slab of ink.
    const logo = await readFile(
      path.join(process.cwd(), "public", "images", "brand", "logo-onwhite.png"),
    );
    const imageId = wb.addImage({ buffer: logo as unknown as ExcelJS.Buffer, extension: "png" });
    // 1800x870 master, held to its aspect ratio so the type never distorts.
    ws.addImage(imageId, { tl: { col: 0.2, row: 0.2 }, ext: { width: 252, height: 122 } });
  } catch {
    // A missing logo must not cost the treasurer their report.
  }

  ws.mergeCells(span(1));
  ws.getCell("A1").value = "";
  // Points, while the image is sized in pixels: 122px / 1.333 = 92pt, plus a
  // little clearance so the mark never touches the report title below it.
  ws.getRow(1).height = 98;

  ws.mergeCells(span(2));
  const title = ws.getCell("A2");
  title.value = report.name;
  title.font = { size: 15, bold: true, color: { argb: NAVY } };

  ws.mergeCells(span(3));
  const sub = ws.getCell("A3");
  sub.value = `${CONFERENCE.name} ${CONFERENCE.edition} · ${CONFERENCE.dateLabel} · ${CONFERENCE.venue}, ${CONFERENCE.venueRegion}`;
  sub.font = { size: 10, color: { argb: "FF47648F" } };

  ws.mergeCells(span(4));
  const meta = ws.getCell("A4");
  meta.value = `${report.description}   |   Generated ${new Date().toLocaleString("en-GB")}   |   ${report.rows.length} row${report.rows.length === 1 ? "" : "s"}`;
  meta.font = { size: 9, italic: true, color: { argb: "FF6683AC" } };

  // ---- Headings ---------------------------------------------------------
  const headerRow = ws.getRow(5);
  report.columns.forEach((c, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = c.label; // human label, not the database key
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
    cell.alignment = { vertical: "middle", horizontal: c.type === "money" || c.type === "number" ? "right" : "left" };
    cell.border = { bottom: { style: "thin", color: { argb: BRAND } } };
  });
  headerRow.height = 22;

  // ---- Body -------------------------------------------------------------
  report.rows.forEach((r, rowIndex) => {
    const row = ws.getRow(6 + rowIndex);
    report.columns.forEach((c, i) => {
      const cell = row.getCell(i + 1);
      const raw = r[c.key];
      cell.value = raw === null || raw === undefined ? "" : raw;

      if (c.type === "money") {
        // Real currency formatting, so totals and filters behave as numbers.
        cell.numFmt = '"$"#,##0.00';
        cell.alignment = { horizontal: "right" };
      } else if (c.type === "number") {
        cell.numFmt = "#,##0";
        cell.alignment = { horizontal: "right" };
      }

      cell.font = { size: 10, color: { argb: NAVY } };
      cell.border = { bottom: { style: "hair", color: { argb: "FFDBE4F0" } } };
      if (rowIndex % 2 === 1) {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SOFT } };
      }
    });
  });

  // ---- Totals, where money is involved ----------------------------------
  const moneyCols = report.columns
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.type === "money");

  if (report.rows.length > 0 && moneyCols.length > 0) {
    const totalRow = ws.getRow(6 + report.rows.length);
    totalRow.getCell(1).value = "Total";
    totalRow.getCell(1).font = { bold: true, color: { argb: NAVY } };
    for (const { c, i } of moneyCols) {
      const cell = totalRow.getCell(i + 1);
      cell.value = report.rows.reduce((sum, r) => sum + Number(r[c.key] ?? 0), 0);
      cell.numFmt = '"$"#,##0.00';
      cell.font = { bold: true, color: { argb: NAVY } };
      cell.alignment = { horizontal: "right" };
    }
    totalRow.eachCell((cell) => {
      cell.border = { top: { style: "thin", color: { argb: NAVY } } };
    });
  }

  // ---- Column widths, from the content ----------------------------------
  report.columns.forEach((c, i) => {
    const longest = report.rows.reduce(
      (max, r) => Math.max(max, String(r[c.key] ?? "").length),
      c.label.length,
    );
    ws.getColumn(i + 1).width = Math.min(42, Math.max(11, longest + 3));
  });

  // ---- Church seal, flush right on the letterhead ------------------------
  // Placed after the widths are known: an image anchor is a column plus a
  // fraction of it, so the only way to land flush with the right edge of the
  // table is to walk the finished widths and work out where that edge falls.
  try {
    const seal = await readFile(
      path.join(process.cwd(), "public", "brand", "seal.png"),
    );
    const sealId = wb.addImage({
      buffer: seal as unknown as ExcelJS.Buffer,
      extension: "png",
    });

    const SEAL = 86; // square, and shorter than row 1 so it cannot overlap
    // Excel's own character-width-to-pixels conversion for the default font.
    const pxOf = (w: number) => Math.round(w * 7) + 5;
    const widths = report.columns.map((_, i) => ws.getColumn(i + 1).width ?? 11);
    const tableWidth = widths.reduce((sum, w) => sum + pxOf(w), 0);

    let remaining = Math.max(0, tableWidth - SEAL - 8);
    let col = 0;
    while (col < widths.length && remaining >= pxOf(widths[col]!)) {
      remaining -= pxOf(widths[col]!);
      col += 1;
    }
    const fraction = col < widths.length ? remaining / pxOf(widths[col]!) : 0;

    ws.addImage(sealId, {
      tl: { col: col + fraction, row: 0.12 },
      ext: { width: SEAL, height: SEAL },
    });
  } catch {
    // A missing seal must not cost the treasurer their report.
  }

  // Filters on the heading row, so a treasurer can narrow the sheet.
  if (report.rows.length > 0) {
    ws.autoFilter = {
      from: { row: 5, column: 1 },
      to: { row: 5 + report.rows.length, column: report.columns.length },
    };
  }

  ws.headerFooter.oddFooter = `&L${CONFERENCE.name} ${CONFERENCE.edition}&CPage &P of &N&R${report.id}`;

  return wb;
}
