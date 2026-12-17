import { NextResponse } from "next/server";
import { destroyCoupleSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  await destroyCoupleSession();
  return NextResponse.json({ ok: true });
}
