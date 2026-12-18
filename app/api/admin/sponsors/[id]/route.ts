import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import {
  addSponsorAsset,
  getSponsor,
  updateSponsor,
} from "@/lib/db/sponsors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "application/pdf",
]);

const patchSchema = z.object({
  tier: z.enum(["platinum", "gold", "silver", "bronze", "partner"]).optional(),
  status: z.enum(["ENQUIRY", "CONTACTED", "CONFIRMED", "DECLINED"]).optional(),
  blurb: z.string().trim().max(600).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  /**
   * Dollars, as the executive types them. Sent as null to clear a figure
   * back to "not agreed yet", which is why this is nullable rather than
   * defaulting to 0 — those two states mean different things.
   */
  amount: z.number().min(0).max(10_000_000).nullable().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
    const { id } = await params;
    const sponsor = await getSponsor(id);
    if (!sponsor) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(sponsor);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin/sponsors/:id] failed:", error);
    return NextResponse.json({ error: "Could not load that sponsor." }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
    const { id } = await params;

    const parsed = patchSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid change." }, { status: 422 });
    }
    const { amount, ...rest } = parsed.data;

    const sponsor = await updateSponsor(id, {
      ...rest,
      // Only touch the amount when the caller actually sent the key, so a
      // status change never silently wipes an agreed figure.
      ...(amount !== undefined
        ? { amountCents: amount === null ? null : Math.round(amount * 100) }
        : {}),
    });

    if (!sponsor) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(sponsor);
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin/sponsors/:id] patch failed:", error);
    return NextResponse.json({ error: "Could not save that." }, { status: 500 });
  }
}

/** Upload a logo or a proof of payment against an existing sponsor. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
    const { id } = await params;

    const sponsor = await getSponsor(id);
    if (!sponsor) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const form = await request.formData();
    const kind = form.get("kind");
    if (kind !== "LOGO" && kind !== "POP") {
      return NextResponse.json({ error: "Unknown file kind." }, { status: 422 });
    }

    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file received." }, { status: 422 });
    }
    if (!TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Upload a PNG, JPG, WEBP, SVG or PDF." },
        { status: 422 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.byteLength > MAX_BYTES) {
      return NextResponse.json(
        { error: "That file is larger than 5 MB." },
        { status: 413 },
      );
    }

    const asset = await addSponsorAsset({
      sponsorId: id,
      kind,
      filename: (file.name || "file").split(/[\\/]/).pop()!.slice(0, 160),
      mime: file.type,
      data: bytes,
    });

    return NextResponse.json(asset, { status: 201 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error("[admin/sponsors/:id] upload failed:", error);
    return NextResponse.json({ error: "Could not store that file." }, { status: 500 });
  }
}
