import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { listCredentials } from "@/lib/db/console";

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
    return NextResponse.json({ credentials: await listCredentials() });
  } catch (err) {
    console.error("[admin/credentials] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load credentials: ${err.message}`
            : "Could not load credentials.",
      },
      { status: 500 },
    );
  }
}
