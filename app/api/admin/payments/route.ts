import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { financeSummary, pendingPaymentQueue } from "@/lib/db/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The treasurer's verification queue plus the finance headline, in one call.
 * Oldest submission first, so nobody waits longest.
 */
export async function GET() {
  try {
    await requireStaff("report:read");

    const [queue, summary] = await Promise.all([
      pendingPaymentQueue(200),
      financeSummary(),
    ]);

    return NextResponse.json({
      summary: {
        registrations: summary.registrations,
        verified: summary.verified,
        pending: summary.pending,
        partPaid: summary.partPaid,
        collectedUSD: summary.collectedCents / 100,
        expectedUSD: summary.expectedCents / 100,
        outstandingUSD:
          Math.max(0, summary.expectedCents - summary.collectedCents) / 100,
      },
      queue: queue.map((q) => ({
        paymentId: q.payment_id,
        registrationId: q.registration_id,
        ref: q.ref,
        couple: `${q.s1_name} & ${q.s2_name}`,
        congregation: q.congregation,
        email: q.email,
        phone: q.phone,
        method: q.method,
        amountUSD: q.amount_cents / 100,
        reference: q.reference,
        submittedAt: q.submitted_at,
        totalUSD: q.total_cents / 100,
        paidUSD: q.paid_cents / 100,
        pop: q.attachment_id
          ? {
              url: `/api/admin/pop/${q.attachment_id}`,
              mimeType: q.attachment_mime,
              filename: q.attachment_name,
            }
          : null,
      })),
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[payments] failed:", err);
    return NextResponse.json(
      { error: "Could not load the payment queue." },
      { status: 500 },
    );
  }
}
