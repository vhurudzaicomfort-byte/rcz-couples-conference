import { NextResponse } from "next/server";
import { z } from "zod";

import { ADMIN_ROLES, AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { createStaffAccount, listStaffAccounts } from "@/lib/db/staff";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  role: z.enum(ADMIN_ROLES),
});

export async function GET() {
  try {
    await requireStaff("user:manage");
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Not available." }, { status: 503 });
    }
    return NextResponse.json({ staff: await listStaffAccounts() });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[admin/staff] list failed:", err);
    return NextResponse.json({ error: "Could not load accounts." }, { status: 500 });
  }
}

/** Creates an account and returns a single-use link for setting its password. */
export async function POST(request: Request) {
  try {
    const staff = await requireStaff("user:manage");

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Give a name, a valid email and a role." },
        { status: 422 },
      );
    }

    const result = await createStaffAccount({ ...parsed.data, createdBy: staff.sub });
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    const origin = new URL(request.url).origin;
    const inviteUrl = `${origin}/invite/${result.token}`;

    // Emailed as the normal route, but the link is returned to the console
    // too: if SMTP is down or the address is wrong, the person creating the
    // account can pass it on another way rather than being stuck.
    await queueEmail({
      to: parsed.data.email,
      subject: "Your Couples Conference console account",
      template: "staff-invite",
      data: {
        name: parsed.data.name,
        role: parsed.data.role,
        inviteUrl,
        expiresAt: result.expiresAt.toISOString(),
      },
    }).catch(() => undefined);

    return NextResponse.json({
      ok: true,
      id: result.id,
      inviteUrl,
      expiresAt: result.expiresAt,
      message: `${parsed.data.name} can now set a password. The link works once and expires in 72 hours.`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[admin/staff] create failed:", err);
    return NextResponse.json({ error: "Could not create that account." }, { status: 500 });
  }
}
