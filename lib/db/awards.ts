import "server-only";

import { query, queryOne } from "./client";

/**
 * The Couples Awards: nominations, votes and the windows they run in.
 *
 * Two rules are enforced by the database rather than by a screen:
 * one nomination per couple per category, and one vote per couple per
 * category. Both are unique indexes, so a double-submitted form, two open
 * tabs or a reload cannot produce a second entry.
 */

export type NominationStatus = "PENDING" | "APPROVED" | "REJECTED";

export type NominationRow = {
  id: string;
  category_id: string;
  registration_id: string | null;
  nominee_name: string;
  congregation: string | null;
  reason: string | null;
  nominated_by_id: string | null;
  status: NominationStatus;
  created_at: Date;
};

export type AwardWindowRow = {
  nominations_open_at: Date | null;
  nominations_close_at: Date | null;
  voting_open_at: Date | null;
  voting_close_at: Date | null;
  results_visible: boolean;
};

export async function getAwardWindow(): Promise<AwardWindowRow | null> {
  return queryOne<AwardWindowRow>(
    `SELECT nominations_open_at, nominations_close_at,
            voting_open_at, voting_close_at, results_visible
       FROM award_window WHERE id = true`,
  );
}

export async function setAwardWindow(patch: {
  nominationsOpenAt?: string | null;
  nominationsCloseAt?: string | null;
  votingOpenAt?: string | null;
  votingCloseAt?: string | null;
  resultsVisible?: boolean;
}): Promise<AwardWindowRow | null> {
  return queryOne<AwardWindowRow>(
    `UPDATE award_window
        SET nominations_open_at  = COALESCE($1::timestamptz, nominations_open_at),
            nominations_close_at = COALESCE($2::timestamptz, nominations_close_at),
            voting_open_at       = COALESCE($3::timestamptz, voting_open_at),
            voting_close_at      = COALESCE($4::timestamptz, voting_close_at),
            results_visible      = COALESCE($5::boolean, results_visible),
            updated_at           = now()
      WHERE id = true
      RETURNING nominations_open_at, nominations_close_at,
                voting_open_at, voting_close_at, results_visible`,
    [
      patch.nominationsOpenAt ?? null,
      patch.nominationsCloseAt ?? null,
      patch.votingOpenAt ?? null,
      patch.votingCloseAt ?? null,
      patch.resultsVisible ?? null,
    ],
  );
}

export async function createNomination(input: {
  categoryId: string;
  nomineeName: string;
  congregation?: string | null;
  reason?: string | null;
  nominatedById: string;
}): Promise<{ ok: true; row: NominationRow } | { ok: false; reason: "DUPLICATE" }> {
  try {
    const row = await queryOne<NominationRow>(
      `INSERT INTO award_nomination
         (category_id, nominee_name, congregation, reason, nominated_by_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        input.categoryId,
        input.nomineeName,
        input.congregation?.trim() || null,
        input.reason?.trim() || null,
        input.nominatedById,
      ],
    );
    return { ok: true, row: row! };
  } catch (err) {
    // 23505 is a unique violation: this couple already nominated in this
    // category. That is a rule, not a failure, so it gets its own answer.
    if ((err as { code?: string }).code === "23505") {
      return { ok: false, reason: "DUPLICATE" };
    }
    throw err;
  }
}

/** Approved nominations, with their vote counts. */
export type BallotRow = NominationRow & { votes: number };

export async function listBallot(opts?: {
  status?: NominationStatus;
}): Promise<BallotRow[]> {
  const status = opts?.status ?? "APPROVED";
  return query<BallotRow>(
    `SELECT n.*,
            (SELECT count(*) FROM award_vote v WHERE v.nomination_id = n.id)::int AS votes
       FROM award_nomination n
      WHERE n.status = $1
      ORDER BY n.category_id, votes DESC, n.nominee_name`,
    [status],
  );
}

export async function listAllNominations(): Promise<BallotRow[]> {
  return query<BallotRow>(
    `SELECT n.*,
            (SELECT count(*) FROM award_vote v WHERE v.nomination_id = n.id)::int AS votes
       FROM award_nomination n
      ORDER BY
        CASE n.status WHEN 'PENDING' THEN 0 WHEN 'APPROVED' THEN 1 ELSE 2 END,
        n.created_at DESC`,
  );
}

export async function setNominationStatus(
  id: string,
  status: NominationStatus,
): Promise<NominationRow | null> {
  return queryOne<NominationRow>(
    `UPDATE award_nomination SET status = $2 WHERE id = $1 RETURNING *`,
    [id, status],
  );
}

export async function castVote(input: {
  categoryId: string;
  nominationId: string;
  voterId: string;
}): Promise<{ ok: true } | { ok: false; reason: "ALREADY_VOTED" | "NOT_ON_BALLOT" }> {
  // The nomination must be approved and in the category claimed — otherwise
  // a crafted request could vote for a rejected entry, or move one between
  // categories to dodge the one-vote-per-category rule.
  const ok = await queryOne<{ id: string }>(
    `SELECT id FROM award_nomination
      WHERE id = $1 AND category_id = $2 AND status = 'APPROVED'`,
    [input.nominationId, input.categoryId],
  );
  if (!ok) return { ok: false, reason: "NOT_ON_BALLOT" };

  try {
    await query(
      `INSERT INTO award_vote (nomination_id, category_id, voter_id)
       VALUES ($1, $2, $3)`,
      [input.nominationId, input.categoryId, input.voterId],
    );
    return { ok: true };
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      return { ok: false, reason: "ALREADY_VOTED" };
    }
    throw err;
  }
}

/** Which categories this couple has already voted in. */
export async function votesBy(
  voterId: string,
): Promise<{ category_id: string; nomination_id: string }[]> {
  return query<{ category_id: string; nomination_id: string }>(
    `SELECT category_id, nomination_id FROM award_vote WHERE voter_id = $1`,
    [voterId],
  );
}

export async function nominationsBy(
  nominatedById: string,
): Promise<{ category_id: string }[]> {
  return query<{ category_id: string }>(
    `SELECT category_id FROM award_nomination WHERE nominated_by_id = $1`,
    [nominatedById],
  );
}
