import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { z } from "zod";

import { hashPassword } from "@/lib/auth";
import { query, queryOne, isDatabaseConfigured } from "@/lib/db/client";

/**
 * Creates the very first staff account.
 *
 * The database lives on a private host that nothing but this application can
 * reach, so there is no shell from which to run `scripts/create-admin.mjs`.
 * This route is the one-time substitute, and it is deliberately hard to
 * misuse:
 *
 *   1. It does nothing unless BOOTSTRAP_TOKEN is set in the environment.
 *      Clearing that variable turns the route into a 404.
 *   2. The caller must present that token, compared in constant time.
 *   3. It refuses once *any* staff account exists. The first successful call
 *      disarms it permanently, so a forgotten token cannot later be used to
 *      mint a second super-admin.
 *
 * Delete this file once the first account is in place; (1) and (3) are the
 * belt and braces for the window before that happens.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  email: z.string().email().max(200),
  name: z.string().min(2).max(120),
  password: z.string().min(10).max(200),
});

function tokenMatches(presented: string, expected: string): boolean {
  const a = Buffer.from(presented);
  const b = Buffer.from(expected);
  // timingSafeEqual throws on a length mismatch, which would itself leak the
  // expected length, so compare the lengths separately and always do the work.
  const equal = a.length === b.length && timingSafeEqual(a, b);
  return equal;
}

export async function POST(request: Request) {
  const expected = process.env.BOOTSTRAP_TOKEN;
  if (!expected || expected.length < 20) {
    return new NextResponse("Not found", { status: 404 });
  }

  const presented = request.headers.get("x-bootstrap-token") ?? "";
  if (!tokenMatches(presented, expected)) {
    return new NextResponse("Not found", { status: 404 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "email, name and a password of at least 10 characters are required." },
      { status: 400 },
    );
  }

  const existing = await queryOne<{ count: string }>(
    "SELECT count(*)::text AS count FROM admin_user",
  );
  if (!existing || existing.count !== "0") {
    return NextResponse.json(
      {
        error:
          "A staff account already exists. Bootstrap is spent — create further accounts from the admin console.",
      },
      { status: 409 },
    );
  }

  const { email, name, password } = parsed.data;
  const hash = await hashPassword(password);

  const row = await queryOne<{ id: string; email: string; role: string }>(
    `INSERT INTO admin_user (email, name, password_hash, role, active)
     VALUES (lower($1), $2, $3, 'SUPER_ADMIN', true)
     RETURNING id, email, role`,
    [email, name, hash],
  );

  await query(
    `INSERT INTO audit_log (actor_id, action, entity, detail)
     VALUES ($1, 'ADMIN_CREATED', 'admin_user', $2::jsonb)`,
    [row!.id, JSON.stringify({ email: row!.email, role: row!.role, via: "bootstrap" })],
  ).catch(() => {
    // An audit row is desirable, not load-bearing: never fail the bootstrap
    // because the log insert did.
  });

  return NextResponse.json({ created: row });
}
