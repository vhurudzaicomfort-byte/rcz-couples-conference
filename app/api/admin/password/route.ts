import { NextResponse } from "next/server";
import { z } from "zod";

import {
  AuthError,
  hashPassword,
  requireStaff,
  verifyPassword,
  destroyStaffSession,
} from "@/lib/auth";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lets a signed-in staff member change their own password.
 *
 * The current password is required even though the session already proves who
 * they are: a session can be a borrowed laptop or an unlocked screen, and
 * without this check that is enough to lock the real owner out of the
 * conference console.
 */
const schema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(12).max(200),
  })
  .refine((d) => d.newPassword !== d.currentPassword, {
    message: "Choose a password you have not used here before.",
    path: ["newPassword"],
  });

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  let session;
  try {
    session = await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Your new password must be at least 12 characters.",
      },
      { status: 422 },
    );
  }

  const user = await queryOne<{ id: string; password_hash: string; active: boolean }>(
    "SELECT id, password_hash, active FROM admin_user WHERE id = $1 LIMIT 1",
    [session.sub],
  );
  if (!user || !user.active) {
    return NextResponse.json({ error: "Account not found." }, { status: 401 });
  }

  const ok = await verifyPassword(parsed.data.currentPassword, user.password_hash);
  if (!ok) {
    return NextResponse.json(
      { error: "That is not your current password." },
      { status: 401 },
    );
  }

  await query(
    "UPDATE admin_user SET password_hash = $2, updated_at = now() WHERE id = $1",
    [user.id, await hashPassword(parsed.data.newPassword)],
  );

  await query(
    `INSERT INTO audit_log (actor_id, action, entity, detail)
     VALUES ($1,'staff.password_changed','admin_user',$2::jsonb)`,
    [user.id, JSON.stringify({ self: true })],
  ).catch(() => undefined);

  // Sign them out so the next sign-in uses the new password. Anyone holding a
  // copy of the old session cookie loses it at the same moment, which is the
  // point of changing a password that may have been seen.
  await destroyStaffSession();

  return NextResponse.json({ ok: true });
}
