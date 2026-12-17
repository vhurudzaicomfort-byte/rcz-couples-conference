import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured, query } from "@/lib/db/client";
import {
  getEnquiryThread,
  replyToEnquiry,
  setEnquiryStatus,
  type EnquiryStatus,
} from "@/lib/db/enquiries";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reads one thread, for the reply pane. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const { id } = await params;
  const thread = await getEnquiryThread(id);
  if (!thread) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  return NextResponse.json(thread);
}

const body = z.object({
  reply: z.string().trim().min(2).max(4000).optional(),
  status: z.enum(["NEW", "OPEN", "ANSWERED", "CLOSED"]).optional(),
});

/** Posts a reply, changes the status, or both. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let staff;
  try {
    staff = await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success || (!parsed.data.reply && !parsed.data.status)) {
    return NextResponse.json(
      { error: "Write a reply, or choose a status." },
      { status: 422 },
    );
  }

  const { id } = await params;

  if (parsed.data.reply) {
    const enquiry = await replyToEnquiry({
      enquiryId: id,
      staffId: staff.sub,
      staffLabel: staff.name,
      body: parsed.data.reply,
    });
    if (!enquiry) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    // The reply is saved before it is sent, so a mail failure loses the
    // email and not the answer.
    await queueEmail({
      to: enquiry.email,
      subject: `Re: your enquiry ${enquiry.ref}`,
      template: "enquiry-reply",
      data: { ref: enquiry.ref, name: enquiry.name, reply: parsed.data.reply },
    }).catch(() => undefined);

    await query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1,'enquiry.replied','enquiry',$2::jsonb)`,
      [staff.sub, JSON.stringify({ ref: enquiry.ref })],
    ).catch(() => undefined);
  }

  if (parsed.data.status) {
    await setEnquiryStatus(id, parsed.data.status as EnquiryStatus);
  }

  const thread = await getEnquiryThread(id);
  return NextResponse.json({ ok: true, ...thread });
}
