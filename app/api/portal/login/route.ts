import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createCoupleSession,
  isAuthConfigured,
  verifyPasswordConstantTime,
} from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { findRegistrationByEmail } from "@/lib/db/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

/** Sign-in for couples, into their own portal. */
export async function POST(request: Request) {
  if (!isAuthConfigured() || !isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Sign-in is not available yet." },
      { status: 503 },
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter your email address and password." },
      { status: 422 },
    );
  }

  const reg = await findRegistrationByEmail(parsed.data.email);
  const ok = await verifyPasswordConstantTime(
    parsed.data.password,
    reg?.password_hash,
  );

  if (!ok || !reg) {
    return NextResponse.json(
      { error: "Those details do not match a registration." },
      { status: 401 },
    );
  }
  if (reg.status === "CANCELLED") {
    return NextResponse.json(
      { error: "That registration has been cancelled. Please contact us." },
      { status: 403 },
    );
  }

  await createCoupleSession({
    sub: reg.id,
    ref: reg.ref,
    email: reg.email,
  });

  return NextResponse.json({ ok: true, ref: reg.ref });
}
