import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { queryOne } from "@/lib/db/client";
import { allocateRoom } from "@/lib/db/registrations";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  venue: z.string().trim().min(2).max(120),
  roomNumber: z.string().trim().min(1).max(40),
  roomType: z.string().trim().max(80).optional(),
});

/**
 * Allocates a room to a couple.
 *
 * The "only after the fee is settled in full" policy is enforced in the
 * transaction, not here — so it holds however the allocation is attempted.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const staff = await requireStaff("room:allocate");
    const { id } = await params;

    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Give a venue and a room number." },
        { status: 422 },
      );
    }

    const result = await allocateRoom({
      registrationId: id,
      venue: parsed.data.venue,
      roomNumber: parsed.data.roomNumber,
      roomType: parsed.data.roomType ?? null,
      actorId: staff.sub,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    const couple = await queryOne<{
      ref: string;
      email: string;
      s1_name: string;
      s2_name: string;
    }>(
      "SELECT ref, email, s1_name, s2_name FROM registration WHERE id = $1",
      [id],
    );

    if (couple) {
      await queueEmail({
        to: couple.email,
        template: "room-allocated",
        subject: `Your room is allocated — ${couple.ref}`,
        data: {
          ref: couple.ref,
          s1Name: couple.s1_name,
          s2Name: couple.s2_name,
          venue: parsed.data.venue,
          roomNumber: parsed.data.roomNumber,
          roomType: parsed.data.roomType ?? "",
        },
      }).catch(() => undefined);
    }

    return NextResponse.json({
      ok: true,
      message: `Room ${parsed.data.roomNumber} at ${parsed.data.venue} allocated.`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    // The partial unique index refuses a room that is already occupied.
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("room_allocation_room_unique")) {
      return NextResponse.json(
        { error: "That room is already allocated to another couple." },
        { status: 409 },
      );
    }
    console.error("[room] failed:", err);
    return NextResponse.json(
      { error: "Could not allocate that room." },
      { status: 500 },
    );
  }
}
