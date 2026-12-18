import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { listRegistrations } from "@/lib/db/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Every registration, for the admin console.
 *
 * Returns only the fields the list screen draws. The full record, including
 * dietary needs and the second spouse's contact details, stays behind the
 * single-registration route — a list view has no reason to ship personal
 * detail it never renders.
 */
export async function GET() {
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

  try {
    const rows = await listRegistrations();
    return NextResponse.json({
      registrations: rows.map((r) => ({
        id: r.id,
        ref: r.ref,
        name: `${r.s1_name} & ${r.s2_name}`,
        congregation: r.congregation,
        city: r.city,
        email: r.email,
        paidCents: r.paid_cents,
        totalCents: r.total_cents,
        status: r.status,
      })),
    });
  } catch (err) {
    console.error("[admin/registrations] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load registrations: ${err.message}`
            : "Could not load registrations.",
      },
      { status: 500 },
    );
  }
}
