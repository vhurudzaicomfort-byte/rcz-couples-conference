import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  createCoupleSession,
  createStaffSession,
  isAuthConfigured,
  type AdminRole,
} from "@/lib/auth";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db/client";
import { findRegistrationByEmail } from "@/lib/db/registrations";
import { exchangeCodeForIdentity, isGoogleConfigured } from "@/lib/google-oauth";
import {
  GOOGLE_INTENT_COOKIE,
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
} from "../start/route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function back(origin: string, reason: string, staff: boolean) {
  const url = new URL("/login", origin);
  url.searchParams.set("error", reason);
  if (staff) url.searchParams.set("as", "staff");
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = url.origin;

  const jar = await cookies();
  const intentRaw = jar.get(GOOGLE_INTENT_COOKIE)?.value;
  let staff = false;
  let next: string | null = null;
  try {
    const parsed = JSON.parse(intentRaw ?? "{}");
    staff = parsed.staff === true;
    next = typeof parsed.next === "string" ? parsed.next : null;
  } catch {
    // Treat an unreadable intent as a plain couple sign-in.
  }

  // Clear the handshake cookies whatever happens next: they are single-use.
  const clear = (res: NextResponse) => {
    for (const name of [GOOGLE_STATE_COOKIE, GOOGLE_VERIFIER_COOKIE, GOOGLE_INTENT_COOKIE]) {
      res.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
    return res;
  };

  if (!isGoogleConfigured() || !isAuthConfigured() || !isDatabaseConfigured()) {
    return clear(back(origin, "google-unavailable", staff));
  }

  if (url.searchParams.get("error")) {
    // The visitor pressed cancel on Google's screen; not an error worth shouting about.
    return clear(back(origin, "google-cancelled", staff));
  }

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expectedState = jar.get(GOOGLE_STATE_COOKIE)?.value;
  const verifier = jar.get(GOOGLE_VERIFIER_COOKIE)?.value;

  if (!code || !state || !expectedState || !verifier || state !== expectedState) {
    return clear(back(origin, "google-failed", staff));
  }

  const identity = await exchangeCodeForIdentity({ code, verifier, origin });
  if (!identity) {
    return clear(back(origin, "google-failed", staff));
  }

  // An unverified Google address proves nothing about who owns the mailbox.
  if (!identity.emailVerified) {
    return clear(back(origin, "google-unverified", staff));
  }

  if (staff) {
    const user = await queryOne<{
      id: string;
      email: string;
      name: string;
      role: AdminRole;
      active: boolean;
    }>(
      `SELECT id, email, name, role, active
         FROM admin_user WHERE lower(email) = lower($1) LIMIT 1`,
      [identity.email],
    );

    if (!user || !user.active) {
      return clear(back(origin, "google-no-staff-account", true));
    }

    await createStaffSession({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await query("UPDATE admin_user SET last_login_at = now() WHERE id = $1", [
      user.id,
    ]).catch(() => undefined);
    await query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1,'staff.signed_in','admin_user',$2::jsonb)`,
      [user.id, JSON.stringify({ via: "google" })],
    ).catch(() => undefined);

    return clear(NextResponse.redirect(new URL(next ?? "/admin", origin)));
  }

  const reg = await findRegistrationByEmail(identity.email);
  if (!reg) {
    return clear(back(origin, "google-no-registration", false));
  }
  if (reg.status === "CANCELLED") {
    return clear(back(origin, "google-cancelled-registration", false));
  }

  await createCoupleSession({ sub: reg.id, ref: reg.ref, email: reg.email });

  return clear(NextResponse.redirect(new URL(next ?? "/dashboard", origin)));
}
