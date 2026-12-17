import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import {
  listEnquiries,
  enquirySummary,
  type EnquiryStatus,
} from "@/lib/db/enquiries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = ["NEW", "OPEN", "ANSWERED", "CLOSED", "ALL"] as const;

export async function GET(request: Request) {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  const raw = new URL(request.url).searchParams.get("status") ?? "ALL";
  const status = (STATUSES as readonly string[]).includes(raw)
    ? (raw as EnquiryStatus | "ALL")
    : "ALL";

  const [rows, summary] = await Promise.all([
    listEnquiries({ status }),
    enquirySummary(),
  ]);

  return NextResponse.json({
    summary,
    enquiries: rows.map((e) => ({
      id: e.id,
      ref: e.ref,
      name: e.name,
      email: e.email,
      phone: e.phone,
      topic: e.topic,
      message: e.message,
      source: e.source,
      status: e.status,
      replyCount: Number(e.reply_count),
      registrationRef: e.registration_ref,
      createdAt: e.created_at,
    })),
  });
}
