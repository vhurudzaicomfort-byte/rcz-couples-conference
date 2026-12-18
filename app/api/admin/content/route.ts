import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { siteContent, saveContent } from "@/lib/db/content";
import { EDITABLE } from "@/lib/editable";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Editable site text.
 *
 * The field registry is the contract: only keys declared in lib/editable.ts
 * can be written, so this endpoint cannot be used to put arbitrary content
 * on the site under an invented key.
 */
export async function GET() {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const saved = await siteContent();
  return NextResponse.json({
    fields: EDITABLE.map((f) => ({
      ...f,
      value: saved.get(f.key) ?? "",
      isDefault: !saved.has(f.key),
    })),
  });
}

const schema = z.object({
  entries: z
    .array(z.object({ key: z.string().max(80), value: z.string().max(2000) }))
    .max(100),
});

export async function PUT(request: Request) {
  let staff;
  try {
    staff = await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid change." }, { status: 422 });
  }

  try {
    await saveContent(parsed.data.entries, staff.sub ?? null);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[admin/content] save failed:", err);
    return NextResponse.json({ error: "Could not save that." }, { status: 500 });
  }
}
