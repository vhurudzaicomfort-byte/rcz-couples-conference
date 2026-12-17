import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { queryOne } from "@/lib/db/client";
import { rejectPayment } from "@/lib/db/registrations";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  reason: z.string().trim().min(4).max(500),
});

/**
 * Treasurer rejects a proof of payment and asks for a replacement.
 * A reason is mandatory — the couple has to know what to fix.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("payment:reject");
    const { id } = await params;

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Give a short reason so the couple knows what to send." },
        { status: 422 },
      );
    }

    const { ref } = await rejectPayment({
      paymentId: id,
      actorId: staff.sub,
      reason: parsed.data.reason,
    });

    const couple = await queryOne<{
      email: string;
      s1_name: string;
      s2_name: string;
    }>(
      `SELECT r.email, r.s1_name, r.s2_name
         FROM registration r
         JOIN payment p ON p.registration_id = r.id
        WHERE p.id = $1`,
      [id],
    );

    if (couple) {
      await queueEmail({
        to: couple.email,
        template: "payment-rejected",
        subject: `We need a clearer proof of payment — ${ref}`,
        data: {
          ref,
          s1Name: couple.s1_name,
          s2Name: couple.s2_name,
          reason: parsed.data.reason,
        },
      }).catch(() => undefined);
    }

    return NextResponse.json({
      ok: true,
      ref,
      message: `${ref} returned to the couple for a replacement proof of payment.`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[reject] failed:", err);
    return NextResponse.json(
      { error: "Could not reject that payment." },
      { status: 500 },
    );
  }
}
