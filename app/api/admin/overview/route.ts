import { NextResponse } from "next/server";

import { AuthError, requireStaff } from "@/lib/auth";
import { isDatabaseConfigured, query, queryOne } from "@/lib/db/client";
import { CONFERENCE } from "@/lib/conference";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The conference, in real numbers.
 *
 * This replaces a fixture that reported 386 registrations and $210,420 of
 * revenue on a database holding one booking. A treasurer could have read
 * those to a board meeting in good faith, which is the whole argument
 * against plausible-looking placeholder data.
 *
 * Everything here is derived from the same tables the finance queue uses, so
 * the two screens cannot disagree.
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

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  try {
  const totals = await queryOne<{
    registrations: string;
    verified: string;
    pending: string;
    part_paid: string;
    expected_cents: string;
    collected_cents: string;
    checked_in: string;
  }>(
    `SELECT
       count(*)::text AS registrations,
       count(*) FILTER (WHERE status = 'VERIFIED')::text AS verified,
       count(*) FILTER (WHERE status = 'PENDING_VERIFICATION')::text AS pending,
       count(*) FILTER (WHERE status = 'PART_PAID')::text AS part_paid,
       coalesce(sum(total_cents), 0)::text AS expected_cents,
       coalesce(sum(paid_cents), 0)::text  AS collected_cents,
       (SELECT count(DISTINCT registration_id) FROM credential
         WHERE checked_in_at IS NOT NULL)::text AS checked_in
     FROM registration
     WHERE status <> 'CANCELLED'`,
  );

  // Cumulative registrations by day, for the chart. An empty table yields an
  // empty series, and the chart renders its own empty state rather than a
  // line drawn through invented points.
  const byDay = await query<{ day: string; count: string }>(
    `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS day,
            count(*)::text AS count
       FROM registration
      WHERE status <> 'CANCELLED'
      GROUP BY 1 ORDER BY 1`,
  );

  const occupancy = await query<{ label: string; value: string }>(
    `SELECT coalesce(nullif(btrim(accommodation), ''), 'Not stated') AS label,
            count(*)::text AS value
       FROM registration
      WHERE status <> 'CANCELLED'
      GROUP BY 1 ORDER BY count(*) DESC`,
  );

  const activity = await query<{
    kind: string;
    label: string;
    detail: string;
    at: Date;
  }>(
    `(SELECT 'registration' AS kind,
             s1_name || ' & ' || s2_name AS label,
             ref AS detail,
             created_at AS at
        FROM registration WHERE status <> 'CANCELLED'
        ORDER BY created_at DESC LIMIT 6)
     UNION ALL
     (SELECT 'enquiry', name, ref, created_at
        FROM enquiry ORDER BY created_at DESC LIMIT 6)
     ORDER BY at DESC LIMIT 8`,
  ).catch(() => []);

  const registrations = Number(totals?.registrations ?? 0);
  const collected = Number(totals?.collected_cents ?? 0) / 100;
  const expected = Number(totals?.expected_cents ?? 0) / 100;

  return NextResponse.json({
    kpis: {
      registrations,
      collectedUSD: collected,
      outstandingUSD: Math.max(0, expected - collected),
      checkedIn: Number(totals?.checked_in ?? 0),
    },
    capacity: {
      registered: registrations,
      capacity: CONFERENCE.seatsTotal,
    },
    status: {
      verified: Number(totals?.verified ?? 0),
      pending: Number(totals?.pending ?? 0),
      partPaid: Number(totals?.part_paid ?? 0),
    },
    registrationsByDay: byDay.map((r) => ({ day: r.day, count: Number(r.count) })),
    occupancy: occupancy.map((r) => ({ label: r.label, value: Number(r.value) })),
    activity: activity.map((a) => ({
      kind: a.kind,
      label: a.label,
      detail: a.detail,
      at: a.at,
    })),
  });
  } catch (err) {
    // Without this the whole route 500s blank and the console just says
    // "Could not load the overview", which is exactly what it did when the
    // registration status enum was queried with the wrong value.
    console.error("[admin/overview] failed:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Could not load the overview: ${err.message}`
            : "Could not load the overview.",
      },
      { status: 500 },
    );
  }
}
