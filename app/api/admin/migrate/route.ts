import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { applyMigrations, migrationStatus } from "@/lib/db/migrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Schema migrations, behind a staff session.
 *
 * This changes the shape of the live database, so it is the most privileged
 * route on the site. Three things keep it narrow:
 *   * it runs only the migrations compiled into the build — there is no way
 *     to pass SQL in, so a stolen session cannot run arbitrary statements;
 *   * every migration is recorded and skipped once applied;
 *   * GET reports without changing anything, so the state can be checked
 *     without touching the database.
 */

export async function GET() {
  try {
    await requireStaff();
    return NextResponse.json({ migrations: await migrationStatus() });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[migrate] status failed:", error);
    return NextResponse.json(
      { error: "Could not read the migration state." },
      { status: 500 },
    );
  }
}

export async function POST() {
  try {
    await requireStaff();
    const results = await applyMigrations();
    const failed = results.find((r) => r.error);
    return NextResponse.json(
      { results },
      { status: failed ? 500 : 200 },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[migrate] apply failed:", error);
    return NextResponse.json({ error: "Migration failed." }, { status: 500 });
  }
}
