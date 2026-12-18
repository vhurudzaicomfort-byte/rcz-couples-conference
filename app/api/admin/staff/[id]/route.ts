import { NextResponse } from "next/server";
import { z } from "zod";

import { ADMIN_ROLES, AuthError, requireStaff } from "@/lib/auth";
import { reissueInvite, updateStaffAccount } from "@/lib/db/staff";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const patchSchema = z
  .object({
    role: z.enum(ADMIN_ROLES).optional(),
    active: z.boolean().optional(),
  })
  .refine((v) => v.role !== undefined || v.active !== undefined, {
    message: "Nothing to change.",
  });

/** Changes a role, or suspends and restores an account. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("user:manage");
    const { id } = await params;

    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Give a role or a status." }, { status: 422 });
    }

    const result = await updateStaffAccount({ id, actorId: staff.sub, ...parsed.data });
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[admin/staff] update failed:", err);
    return NextResponse.json({ error: "Could not update that account." }, { status: 500 });
  }
}

/**
 * Issues a fresh invite — for a link that lapsed, or a forgotten password.
 * There is no reset-by-email flow separate from this; one route that always
 * works is better than two that drift.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("user:manage");
    const { id } = await params;

    const result = await reissueInvite({ adminUserId: id, createdBy: staff.sub });
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    const origin = new URL(request.url).origin;
    const inviteUrl = `${origin}/invite/${result.token}`;

    await queueEmail({
      to: result.email,
      subject: "Set a new password for the Couples Conference console",
      template: "staff-invite",
      data: {
        name: result.email,
        role: "console",
        inviteUrl,
        expiresAt: result.expiresAt.toISOString(),
      },
    }).catch(() => undefined);

    return NextResponse.json({
      ok: true,
      inviteUrl,
      expiresAt: result.expiresAt,
      message: "A new link has been issued. Any earlier link has stopped working.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[admin/staff] reissue failed:", err);
    return NextResponse.json({ error: "Could not issue a link." }, { status: 500 });
  }
}
