import { NextResponse } from "next/server";

import { isAuthConfigured } from "@/lib/auth";
import { isDatabaseConfigured, query } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Whether the system can actually accept a registration right now.
 *
 * The register page asks this on load so a couple is told up front if
 * registration is not open, rather than filling in five steps and hitting a
 * wall at the end. It reports no detail about why — that belongs in the
 * server logs, not in a public response.
 */
export async function GET() {
  const configured = isDatabaseConfigured() && isAuthConfigured();

  if (!configured) {
    return NextResponse.json(
      { registrationOpen: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // Configured is not the same as reachable — check the connection itself.
  try {
    await query("SELECT 1");
    return NextResponse.json(
      { registrationOpen: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[status] database unreachable:", err);
    return NextResponse.json(
      { registrationOpen: false },
      { headers: { "Cache-Control": "no-store" } },
    );
  }
}
