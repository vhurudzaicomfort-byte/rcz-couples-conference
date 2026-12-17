import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createStaffSession,
  isAuthConfigured,
  verifyPasswordConstantTime,
  type AdminRole,
} from "@/lib/auth";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

/**
 * A deliberately small in-memory brake on password guessing.
 *
 * Serverless instances are short-lived and not shared, so this is a speed
 * bump rather than a wall — real rate limiting belongs at the edge. It still
 * blunts the common case of a script hammering one instance.
 */
const attempts = new Map<string, { count: number; first: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

function throttled(key: string): boolean {
  const now = Date.now();
  const rec = attempts.get(key);
  if (!rec || now - rec.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now });
    return false;
  }
  rec.count += 1;
  return rec.count > MAX_ATTEMPTS;
}

export async function POST(request: Request) {
  if (!isAuthConfigured() || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Sign-in is not available — the server is not fully configured." },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your email address and password." },
      { status: 422 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (throttled(`${ip}:${parsed.data.email}`)) {
    return NextResponse.json(
      { error: "Too many attempts. Wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const user = await queryOne<{
    id: string;
    email: string;
    name: string;
    password_hash: string;
    role: AdminRole;
    active: boolean;
  }>(
    `SELECT id, email, name, password_hash, role, active
       FROM admin_user WHERE lower(email) = lower($1) LIMIT 1`,
    [parsed.data.email],
  );

  // Same message and comparable timing whether the account exists or not.
  const ok = await verifyPasswordConstantTime(
    parsed.data.password,
    user?.password_hash,
  );

  if (!ok || !user || !user.active) {
    return NextResponse.json(
      { error: "Those details do not match an active account." },
      { status: 401 },
    );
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
     VALUES ($1,'staff.signed_in','admin_user',$2)`,
    [user.id, JSON.stringify({ ip })],
  ).catch(() => undefined);

  return NextResponse.json({
    ok: true,
    user: { name: user.name, role: user.role },
  });
}
