import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireCouple } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import {
  createInvitation,
  invitationStats,
  listInvitations,
  markSent,
} from "@/lib/db/invitations";
import { queueEmail } from "@/lib/email";
import { CONFERENCE } from "@/lib/conference";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.string().trim().toLowerCase().email().max(200).optional().or(z.literal("")),
});

export async function GET() {
  try {
    const session = await requireCouple();
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Not available." }, { status: 503 });
    }
    const [invitations, stats] = await Promise.all([
      listInvitations(session.sub),
      invitationStats(session.sub),
    ]);
    return NextResponse.json({ invitations, stats });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[portal/invitations] list failed:", err);
    return NextResponse.json({ error: "Could not load your invitations." }, { status: 500 });
  }
}

/** Creates an invitation, and emails it when an address was given. */
export async function POST(request: Request) {
  try {
    const session = await requireCouple();

    const parsed = schema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "That email address does not look right." },
        { status: 422 },
      );
    }

    const result = await createInvitation({
      inviterId: session.sub,
      inviteeName: parsed.data.name?.trim() || null,
      inviteeEmail: parsed.data.email || null,
    });
    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    const url = `${new URL(request.url).origin}/register?invite=${result.code}`;

    if (parsed.data.email) {
      await queueEmail({
        to: parsed.data.email,
        subject: `You are invited to the Couples Conference ${CONFERENCE.edition}`,
        template: "couple-invitation",
        data: {
          name: parsed.data.name ?? "",
          url,
          dateLabel: CONFERENCE.dateLabel,
          venue: CONFERENCE.venue,
        },
      }).catch(() => undefined);
      await markSent(result.code).catch(() => undefined);
    }

    return NextResponse.json({ ok: true, code: result.code, url });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("[portal/invitations] create failed:", err);
    return NextResponse.json({ error: "Could not create that invitation." }, { status: 500 });
  }
}
