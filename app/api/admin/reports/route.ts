import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { reportDefinitions } from "@/lib/db/reports";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The report catalogue. Row counts are deliberately not included here —
 *  they would mean running every report to draw a list. */
export async function GET() {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
  return NextResponse.json({ reports: reportDefinitions() });
}
