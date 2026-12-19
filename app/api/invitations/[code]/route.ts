import { NextResponse } from "next/server";

import { openInvitation } from "@/lib/db/invitations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public, because the whole point is that it works for someone who has
 * never been here. It returns the inviting couple's display name and
 * nothing else — an invitation is a greeting, not a disclosure of their
 * email, phone or reference.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  try {
    const invite = await openInvitation(code.toUpperCase());
    if (!invite) {
      // Deliberately the same answer for an unknown code and a used one:
      // the register page simply shows no banner.
      return NextResponse.json({ invite: null }, { status: 200 });
    }
    return NextResponse.json({ invite });
  } catch (err) {
    console.error("[invitations] open failed:", err);
    return NextResponse.json({ invite: null }, { status: 200 });
  }
}
