import { NextResponse } from "next/server";

import { AuthError, requireCouple } from "@/lib/auth";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The signed-in couple's own registration.
 *
 * The portal previously rendered a fixture, so every couple who signed in
 * saw the same invented booking — a stranger's name and a payment they had
 * never made. For someone who had just transferred $200 that reads as the
 * conference losing their money.
 *
 * Everything here is scoped to the session's own registration id. There is
 * no route by which one couple can read another's record: the id comes from
 * the signed cookie, never from the request.
 */
export async function GET() {
  let session;
  try {
    session = await requireCouple();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  const reg = await queryOne<{
    id: string;
    ref: string;
    status: string;
    s1_name: string;
    s2_name: string;
    email: string;
    phone: string | null;
    congregation: string | null;
    city: string | null;
    accommodation: string | null;
    transport: string | null;
    s1_dietary: string | null;
    s2_dietary: string | null;
    total_cents: string;
    paid_cents: string;
    created_at: Date;
  }>(
    `SELECT id, ref, status, s1_name, s2_name, email, phone, congregation,
            city, accommodation, transport, s1_dietary, s2_dietary,
            total_cents::text, paid_cents::text, created_at
       FROM registration WHERE id = $1`,
    [session.sub],
  );

  if (!reg) {
    // The cookie outlived the registration. Say so plainly rather than
    // rendering an empty shell that looks like data loss.
    return NextResponse.json(
      { error: "We could not find your registration." },
      { status: 404 },
    );
  }

  const payments = await query<{
    id: string;
    method: string;
    amount_cents: string;
    confirmed_cents: string | null;
    status: string;
    reference: string | null;
    created_at: Date;
    reviewed_at: Date | null;
    rejection_reason: string | null;
  }>(
    `SELECT id, method, amount_cents::text, confirmed_cents::text, status,
            reference, created_at, reviewed_at, rejection_reason
       FROM payment WHERE registration_id = $1 ORDER BY created_at`,
    [reg.id],
  );

  const tickets = await query<{ code: string; person_ref: string }>(
    `SELECT code, person_ref FROM credential
      WHERE registration_id = $1 ORDER BY person_ref`,
    [reg.id],
  );

  const room = await queryOne<{ venue: string; room_number: string; room_type: string | null }>(
    `SELECT venue, room_number, room_type FROM room_allocation
      WHERE registration_id = $1 AND released_at IS NULL LIMIT 1`,
    [reg.id],
  );

  const totalUSD = Number(reg.total_cents) / 100;
  const paidUSD = Number(reg.paid_cents) / 100;

  return NextResponse.json({
    ref: reg.ref,
    status: reg.status,
    couple: {
      s1Name: reg.s1_name,
      s2Name: reg.s2_name,
      displayName: `${reg.s1_name} & ${reg.s2_name}`,
      email: reg.email,
      phone: reg.phone,
      congregation: reg.congregation,
      city: reg.city,
      accommodation: reg.accommodation,
      transport: reg.transport,
      dietary: [reg.s1_dietary, reg.s2_dietary].filter(Boolean),
      registeredAt: reg.created_at,
    },
    money: {
      totalUSD,
      paidUSD,
      balanceUSD: Math.max(0, totalUSD - paidUSD),
      fullySettled: paidUSD >= totalUSD && totalUSD > 0,
    },
    payments: payments.map((p) => ({
      id: p.id,
      method: p.method,
      amountUSD: Number(p.amount_cents) / 100,
      confirmedUSD:
        p.confirmed_cents === null ? null : Number(p.confirmed_cents) / 100,
      status: p.status,
      reference: p.reference,
      submittedAt: p.created_at,
      reviewedAt: p.reviewed_at,
      rejectionReason: p.rejection_reason,
    })),
    tickets: tickets.map((t) => ({ code: t.code, person: t.person_ref })),
    room: room
      ? { venue: room.venue, roomNumber: room.room_number, roomType: room.room_type }
      : null,
  });
}
