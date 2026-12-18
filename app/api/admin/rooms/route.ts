import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { listRooms } from "@/lib/db/console";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
    return NextResponse.json({ rooms: await listRooms() });
  } catch (err) {
    console.error("[admin/rooms] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load rooms: ${err.message}`
            : "Could not load rooms.",
      },
      { status: 500 },
    );
  }
}
