import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { verifyPayment } from "@/lib/db/registrations";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  /** Lets the treasurer confirm a figure different from the one claimed. */
  confirmedUSD: z.number().positive().max(100_000).optional(),
});

/**
 * Treasurer confirms a payment.
 *
 * Safe to call twice: the underlying transaction re-derives the same ticket
 * codes and the unique index absorbs the repeat, so a double-click or a
 * retried request cannot issue a second set of tickets.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("payment:verify");
    const { id } = await params;

    const body = await request.json().catch(() => ({}));
    const parsed = schema.safeParse(body ?? {});
    const confirmedCents =
      parsed.success && parsed.data.confirmedUSD
        ? Math.round(parsed.data.confirmedUSD * 100)
        : undefined;

    const result = await verifyPayment({
      paymentId: id,
      actorId: staff.sub,
      confirmedCents,
    });

    const balanceUSD =
      Math.max(0, result.totalCents - result.paidCents) / 100;

    // Best-effort: the verification is already committed.
    await queueEmail({
      to: result.email,
      template: "payment-verified",
      subject: result.fullySettled
        ? `Your place is confirmed — ${result.ref}`
        : `Payment received — ${result.ref}`,
      data: {
        ref: result.ref,
        s1Name: result.s1Name,
        s2Name: result.s2Name,
        fullySettled: result.fullySettled,
        amountUSD: (confirmedCents ?? 0) / 100 || result.paidCents / 100,
        balanceUSD,
      },
    }).catch(() => undefined);

    return NextResponse.json({
      ok: true,
      ref: result.ref,
      status: result.status,
      paidUSD: result.paidCents / 100,
      totalUSD: result.totalCents / 100,
      balanceUSD,
      credentialsIssued: result.credentialsIssued,
      fullySettled: result.fullySettled,
      message: result.fullySettled
        ? result.credentialsIssued > 0
          ? `${result.ref} confirmed — ${result.credentialsIssued} ticket(s) issued.`
          : `${result.ref} was already confirmed; its tickets already exist.`
        : `${result.ref} part-paid. Balance USD $${balanceUSD}.`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[verify] failed:", err);
    return NextResponse.json(
      { error: "Could not verify that payment." },
      { status: 500 },
    );
  }
}
