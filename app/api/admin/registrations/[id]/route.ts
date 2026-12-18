import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { deleteRegistration } from "@/lib/db/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  /**
   * Typed by the person deleting, and matched against the row's own ref.
   * A confirm dialog is too easy to dismiss by reflex; typing RCI-2027-0007
   * means they looked at which row they were on.
   */
  confirmRef: z.string().trim().min(3).max(40),
  reason: z.string().trim().min(3).max(300),
});

/** Permanently removes a registration. SUPER_ADMIN only. */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("registration:cancel");
    const { id } = await params;

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Type the reference and give a reason." },
        { status: 422 },
      );
    }

    const result = await deleteRegistration({
      id,
      actorId: staff.sub,
      reason: parsed.data.reason,
      confirmRef: parsed.data.confirmRef,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    return NextResponse.json({
      ok: true,
      message: `${result.ref} removed.`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[registration:delete] failed:", err);
    return NextResponse.json(
      { error: "Could not remove that registration." },
      { status: 500 },
    );
  }
}
