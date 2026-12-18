import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Who the signed-in staff member is, for the console chrome. */
export async function GET() {
  try {
    const session = await requireStaff();
    return NextResponse.json({
      name: session.name ?? null,
      email: session.email ?? null,
      role: session.role ?? null,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Not available." }, { status: 500 });
  }
}
