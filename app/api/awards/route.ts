import { NextResponse } from "next/server";
import { z } from "zod";

import { AuthError, requireCouple } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import {
  getAwardWindow,
  listBallot,
  createNomination,
  castVote,
  votesBy,
  nominationsBy,
} from "@/lib/db/awards";
import { AWARD_CATEGORIES, awardPhase, awardCategory } from "@/lib/awards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The Couples Awards, for a signed-in couple.
 *
 * Nominating and voting are gated on the window AND on the phase computed
 * from it server-side. The screen also hides what is closed, but the screen
 * is not the control — a request outside the window is refused here.
 */

export async function GET() {
  let session;
  try {
    session = await requireCouple();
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
    const window = await getAwardWindow();
    const phase = window ? awardPhase(window) : "BEFORE";
    const [ballot, myVotes, myNominations] = await Promise.all([
      listBallot(),
      votesBy(session.sub),
      nominationsBy(session.sub),
    ]);

    return NextResponse.json({
      phase,
      window,
      resultsVisible: window?.results_visible ?? false,
      categories: AWARD_CATEGORIES,
      ballot: ballot.map((b) => ({
        id: b.id,
        categoryId: b.category_id,
        nomineeName: b.nominee_name,
        congregation: b.congregation,
        reason: b.reason,
        // Counts are only sent once results are public, so the ballot
        // cannot be read as a leaderboard while voting is open.
        votes: window?.results_visible ? b.votes : null,
      })),
      myVotes: myVotes.map((v) => ({
        categoryId: v.category_id,
        nominationId: v.nomination_id,
      })),
      nominatedCategories: myNominations.map((n) => n.category_id),
    });
  } catch (err) {
    console.error("[awards] failed:", err);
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

const nominateSchema = z.object({
  action: z.literal("nominate"),
  categoryId: z.string().min(1).max(60),
  nomineeName: z.string().trim().min(3).max(140),
  congregation: z.string().trim().max(120).optional().default(""),
  reason: z.string().trim().max(600).optional().default(""),
});

const voteSchema = z.object({
  action: z.literal("vote"),
  categoryId: z.string().min(1).max(60),
  nominationId: z.string().uuid(),
});

export async function POST(request: Request) {
  let session;
  try {
    session = await requireCouple();
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }

  const body = await request.json().catch(() => null);
  const parsed = z.union([nominateSchema, voteSchema]).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "That did not look right." }, { status: 422 });
  }

  const window = await getAwardWindow();
  const phase = window ? awardPhase(window) : "BEFORE";

  if (!awardCategory(parsed.data.categoryId)) {
    return NextResponse.json({ error: "Unknown award." }, { status: 422 });
  }

  try {
    if (parsed.data.action === "nominate") {
      if (phase !== "NOMINATING") {
        return NextResponse.json(
          { error: "Nominations are not open." },
          { status: 409 },
        );
      }
      const res = await createNomination({
        categoryId: parsed.data.categoryId,
        nomineeName: parsed.data.nomineeName,
        congregation: parsed.data.congregation,
        reason: parsed.data.reason,
        nominatedById: session.sub,
      });
      if (!res.ok) {
        return NextResponse.json(
          { error: "You have already nominated someone for this award." },
          { status: 409 },
        );
      }
      return NextResponse.json({ ok: true, pending: true }, { status: 201 });
    }

    if (phase !== "VOTING") {
      return NextResponse.json({ error: "Voting is not open." }, { status: 409 });
    }
    const res = await castVote({
      categoryId: parsed.data.categoryId,
      nominationId: parsed.data.nominationId,
      voterId: session.sub,
    });
    if (!res.ok) {
      return NextResponse.json(
        {
          error:
            res.reason === "ALREADY_VOTED"
              ? "You have already voted in this award."
              : "That nominee is not on the ballot.",
        },
        { status: 409 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[awards] action failed:", err);
    return NextResponse.json({ error: "Could not record that." }, { status: 500 });
  }
}
