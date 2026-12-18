import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { listEmails, emailSummary } from "@/lib/db/console";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** The email log: what the conference has actually sent, and what failed. */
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
    const [emails, summary] = await Promise.all([listEmails(), emailSummary()]);
    return NextResponse.json({ emails, summary });
  } catch (err) {
    console.error("[admin/communications] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load the email log: ${err.message}`
            : "Could not load the email log.",
      },
      { status: 500 },
    );
  }
}
