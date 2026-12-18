import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import {
  getAwardWindow,
  setAwardWindow,
  listAllNominations,
  setNominationStatus,
} from "@/lib/db/awards";
import { AWARD_CATEGORIES, awardPhase } from "@/lib/awards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Moderating nominations, moving the windows, and the running count. */
export async function GET() {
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

  try {
    const [window, nominations] = await Promise.all([
      getAwardWindow(),
      listAllNominations(),
    ]);
    return NextResponse.json({
      window,
      phase: window ? awardPhase(window) : "BEFORE",
      categories: AWARD_CATEGORIES,
      nominations: nominations.map((n) => ({
        id: n.id,
        categoryId: n.category_id,
        nomineeName: n.nominee_name,
        congregation: n.congregation,
        reason: n.reason,
        status: n.status,
        votes: n.votes,
        createdAt: n.created_at,
      })),
    });
  } catch (err) {
    console.error("[admin/awards] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load the awards: ${err.message}`
            : "Could not load the awards.",
      },
      { status: 500 },
    );
  }
}

const patchSchema = z.union([
  z.object({
    action: z.literal("moderate"),
    id: z.string().uuid(),
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]),
  }),
  z.object({
    action: z.literal("window"),
    nominationsOpenAt: z.string().optional(),
    nominationsCloseAt: z.string().optional(),
    votingOpenAt: z.string().optional(),
    votingCloseAt: z.string().optional(),
    resultsVisible: z.boolean().optional(),
  }),
]);

export async function PATCH(request: Request) {
  try {
    await requireStaff();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid change." }, { status: 422 });
  }

  try {
    if (parsed.data.action === "moderate") {
      const row = await setNominationStatus(parsed.data.id, parsed.data.status);
      if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    const w = await setAwardWindow(parsed.data);
    return NextResponse.json({ ok: true, window: w });
  } catch (err) {
    console.error("[admin/awards] patch failed:", err);
    return NextResponse.json({ error: "Could not save that." }, { status: 500 });
  }
}
