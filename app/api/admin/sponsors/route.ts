import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { listSponsors, sponsorSummary } from "@/lib/db/sponsors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The sponsor register, plus totals by tier. Staff only. */
export async function GET() {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  try {
    const [sponsors, summary] = await Promise.all([
      listSponsors(),
      sponsorSummary(),
    ]);
    return NextResponse.json({ sponsors, summary });
  } catch (err) {
    console.error("[admin/sponsors] failed:", err);
    return NextResponse.json(
      { error: "Could not load the sponsor register." },
      { status: 500 },
    );
  }
}
