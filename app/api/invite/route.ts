import { NextResponse } from "next/server";
import { z } from "zod";

import { acceptInvite, readInvite } from "@/lib/db/staff";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The invite endpoints are deliberately unauthenticated — the token IS the
 * authentication, which is why it is single-use, short-lived and stored
 * only as a hash.
 */

const acceptSchema = z.object({
  token: z.string().min(20).max(200),
  // Long rather than ornate: a passphrase someone will actually remember
  // beats eight characters of punctuation they will write on a desk.
  password: z.string().min(12).max(200),
});

/** Confirms a link is live, and says who it is for. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "No link given." }, { status: 400 });
  }

  try {
    const invite = await readInvite(token);
    if (!invite) {
      return NextResponse.json(
        { error: "This link has expired or has already been used." },
        { status: 404 },
      );
    }
    return NextResponse.json({ invite });
  } catch (err) {
    console.error("[invite] read failed:", err);
    return NextResponse.json({ error: "Could not check that link." }, { status: 500 });
  }
}

/** Sets the password and spends the link. */
export async function POST(request: Request) {
  const parsed = acceptSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Choose a password of at least 12 characters." },
      { status: 422 },
    );
  }

  try {
    const result = await acceptInvite(parsed.data);
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }
    // No session is created here. Setting a password and signing in are
    // separate acts, and the sign-in form is where the audit trail for a
    // login belongs.
    return NextResponse.json({ ok: true, email: result.email });
  } catch (err) {
    console.error("[invite] accept failed:", err);
    return NextResponse.json({ error: "Could not set that password." }, { status: 500 });
  }
}
