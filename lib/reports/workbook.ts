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

  /* ---- Column widths ----------------------------------------------------
     Computed before anything is drawn, because the letterhead has to fit
     inside the table's width and the table is what decides that width.

     Excel's width unit is characters of the default font; the pixel
     conversion is width * 7 + 5. Everything below is reasoned in pixels
     and converted back, because the logo is sized in pixels too. */
  const PX = (w: number) => Math.round(w * 7) + 5;

  const LOGO_PX = 341; // the doc-header master, held to its aspect ratio
  const GUTTER_PX = 44; // measured off a render, not guessed

  const widths = report.columns.map((c) => {
    const body = report.rows.reduce((max, r) => {
      const raw = r[c.key];
      // Money renders as $1,234.00 — four characters wider than the digits.
      const shown =
        c.type === "money"
          ? `$${Number(raw ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
          : String(raw ?? "");
      return Math.max(max, shown.length);
    }, 0);

    // The heading is bold (~10% wider) and the filter dropdown covers about
    // three characters at the right edge of the cell. Without that
    // allowance "Couples" renders as "Coup…" the moment a filter is added.
    const heading = c.label.length * 1.1 + 3.5;

    return Math.min(46, Math.max(11, heading, body + 2));
  });

  // The letterhead needs room for the mark, a gutter, and the report name
  // at 15pt bold (~8.6px a character). Where the table is narrower than
  // that — a four-column summary is — the columns are widened to meet it
  // rather than the name being clipped. A wide column reads as a choice;
  // a truncated title reads as a bug.
  // 15pt bold Montserrat runs about 9.6px a character once rendered.
  const neededPx = LOGO_PX + GUTTER_PX + Math.max(160, report.name.length * 9.6);
  const naturalPx = widths.reduce((sum, w) => sum + PX(w), 0);
  if (naturalPx < neededPx) {
    const factor = neededPx / naturalPx;
    for (let i = 0; i < widths.length; i += 1) {
      widths[i] = Math.min(60, widths[i] * factor);
    }
  }

  widths.forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  // ---- Letterhead -------------------------------------------------------
  // Brand on the left, document name on the right, on one line. The stacked
  // lockup it replaces cost four rows of every printed page before a single
  // figure appeared; this costs one.
  try {
    // Navy-on-transparent: a navy plate would sit on the sheet as a dark
    // block and print as a slab of ink.
    const header = await readFile(
      path.join(process.cwd(), "public", "images", "brand", "doc-header-ink.png"),
    );
    const imageId = wb.addImage({
      buffer: header as unknown as ExcelJS.Buffer,
      extension: "png",
    });
    // 2049x288 master, held to its aspect ratio so the type never distorts.
    ws.addImage(imageId, { tl: { col: 0.15, row: 0.22 }, ext: { width: 341, height: 48 } });
  } catch {
    // A missing header must not cost the treasurer their report.
  }

  // The document name shares row 1 with the brand, right-aligned away from it.
  ws.mergeCells(span(1));
  const title = ws.getCell("A1");
  title.value = report.name;
  title.font = { size: 15, bold: true, color: { argb: NAVY } };
  title.alignment = { horizontal: "right", vertical: "middle" };
  // Points, while the image is sized in pixels: 48px / 1.333 = 36pt, plus
  // clearance so the mark never touches the rule beneath it.
  ws.getRow(1).height = 46;

  // Rows 2 and 3 are deliberately NOT merged. A merged cell clips whatever
  // does not fit; a plain cell with empty neighbours spills across them and
  // stays readable. The conference strap and the generated-on line are both
  // longer than a narrow report is wide, so merging them lost their ends.
  const sub = ws.getCell("A2");
  sub.value = `${CONFERENCE.name} ${CONFERENCE.edition} · ${CONFERENCE.dateLabel} · ${CONFERENCE.venue}, ${CONFERENCE.venueRegion}`;
  // 4.6:1 on white — readable at 10pt, where the old lighter blue was not.
  sub.font = { size: 10, color: { argb: "FF2F567F" } };

  const meta = ws.getCell("A3");
  meta.value = `${report.description}   |   Generated ${new Date().toLocaleString("en-GB")}   |   ${report.rows.length} row${report.rows.length === 1 ? "" : "s"}`;
  // 4.5:1 on white. The old #6683AC was 3.2:1 and failed at 9pt italic.
  meta.font = { size: 9, italic: true, color: { argb: "FF4A6B91" } };

  // A thin spacer so the headings do not collide with the meta line.
  ws.getRow(4).height = 6;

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

  // Filters on the heading row, so a treasurer can narrow the sheet.
  if (report.rows.length > 0) {
    ws.autoFilter = {
      from: { row: 5, column: 1 },
      to: { row: 5 + report.rows.length, column: report.columns.length },
    };
  }

  // The full conference name ran straight through the page number in the
  // centre. Short label, smaller type, and the three fields clear each other.
  ws.headerFooter.oddFooter = `&L&8&K7F7F7FCouples Conference ${CONFERENCE.edition}&C&8&K7F7F7FPage &P of &N&R&8&K7F7F7F${report.name} · ${report.id}`;

  return wb;
}
