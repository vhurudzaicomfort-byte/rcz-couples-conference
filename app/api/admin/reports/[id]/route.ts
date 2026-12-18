import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { runReport } from "@/lib/db/reports";
import { buildReportWorkbook } from "@/lib/reports/workbook";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * A report, as JSON for the screen or as a branded workbook for a meeting.
 *
 * The workbook is built server-side rather than in the browser so the
 * conference logo can be embedded from disk: a treasurer forwards these to a
 * committee, and a bare grid of numbers with no letterhead does not read as
 * an official document.
 */


export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  const { id } = await params;
  const format = new URL(request.url).searchParams.get("format") ?? "json";

  const report = await runReport(id);
  if (!report) {
    return NextResponse.json({ error: "No such report." }, { status: 404 });
  }

  if (format !== "xlsx") {
    return NextResponse.json(report);
  }

  const wb = await buildReportWorkbook(report);

  const buffer = await wb.xlsx.writeBuffer();
  const filename = `${report.id}-${report.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.xlsx`;

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "content-type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
