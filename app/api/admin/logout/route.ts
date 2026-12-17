import { NextResponse } from "next/server";
import { destroyStaffSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  await destroyStaffSession();
  return NextResponse.json({ ok: true });
}
