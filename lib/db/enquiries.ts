import "server-only";

import { query, queryOne, transaction } from "./client";

/**
 * Enquiries.
 *
 * A question is a thread, not a row of text: the opening message is written
 * into enquiry_message alongside every reply, so the conversation reads in
 * one place and a reply never has to be reconstructed from two tables.
 */

export type EnquiryStatus = "NEW" | "OPEN" | "ANSWERED" | "CLOSED";

export type EnquiryRow = {
  id: string;
  ref: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  source: string;
  registration_id: string | null;
  status: EnquiryStatus;
  created_at: Date;
  answered_at: Date | null;
};

export type EnquiryMessageRow = {
  id: string;
  author_kind: "VISITOR" | "STAFF";
  author_label: string;
  body: string;
  created_at: Date;
};

export async function createEnquiry(input: {
  name: string;
  email: string;
  phone?: string;
  topic: string;
  message: string;
  source: string;
  registrationId?: string | null;
}): Promise<EnquiryRow> {
  return transaction(async (tx) => {
    const seq = await tx.query<{ ref: string }>(
      `SELECT 'RCI-Q-' || to_char(nextval('enquiry_ref_seq'), 'FM0000') AS ref`,
    );
    const ref = seq.rows[0].ref;

    const res = await tx.query<EnquiryRow>(
      `INSERT INTO enquiry
         (ref, name, email, phone, topic, message, source, registration_id)
       VALUES ($1, $2, lower($3), $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        ref,
        input.name,
        input.email,
        input.phone?.trim() || null,
        input.topic,
        input.message,
        input.source,
        input.registrationId ?? null,
      ],
    );
    const row = res.rows[0];

    await tx.query(
      `INSERT INTO enquiry_message (enquiry_id, author_kind, author_label, body)
       VALUES ($1, 'VISITOR', $2, $3)`,
      [row.id, input.name, input.message],
    );

    return row;
  });
}

export async function listEnquiries(opts?: {
  status?: EnquiryStatus | "ALL";
  limit?: number;
}) {
  const status = opts?.status ?? "ALL";
  const limit = Math.min(opts?.limit ?? 100, 300);

  // The reply count tells staff at a glance whether anyone has picked it up.
  return query<
    EnquiryRow & { reply_count: string; registration_ref: string | null }
  >(
    `SELECT e.*,
            (SELECT count(*) FROM enquiry_message m
              WHERE m.enquiry_id = e.id AND m.author_kind = 'STAFF')::text
              AS reply_count,
            r.ref AS registration_ref
       FROM enquiry e
       LEFT JOIN registration r ON r.id = e.registration_id
      WHERE ($1 = 'ALL' OR e.status = $1)
      ORDER BY
        -- Unanswered first, oldest of those at the top: the queue should
        -- surface what has been waiting longest, not what arrived last.
        CASE WHEN e.status IN ('NEW', 'OPEN') THEN 0 ELSE 1 END,
        e.created_at ASC
      LIMIT $2`,
    [status, limit],
  );
}

export async function getEnquiryThread(id: string) {
  const enquiry = await queryOne<EnquiryRow & { registration_ref: string | null }>(
    `SELECT e.*, r.ref AS registration_ref
       FROM enquiry e
       LEFT JOIN registration r ON r.id = e.registration_id
      WHERE e.id = $1`,
    [id],
  );
  if (!enquiry) return null;

  const messages = await query<EnquiryMessageRow>(
    `SELECT id, author_kind, author_label, body, created_at
       FROM enquiry_message WHERE enquiry_id = $1 ORDER BY created_at`,
    [id],
  );
  return { enquiry, messages };
}

export async function replyToEnquiry(input: {
  enquiryId: string;
  staffId: string;
  staffLabel: string;
  body: string;
}) {
  return transaction(async (tx) => {
    const found = await tx.query<EnquiryRow>(
      "SELECT * FROM enquiry WHERE id = $1 FOR UPDATE",
      [input.enquiryId],
    );
    const enquiry = found.rows[0];
    if (!enquiry) return null;

    await tx.query(
      `INSERT INTO enquiry_message
         (enquiry_id, author_kind, author_id, author_label, body)
       VALUES ($1, 'STAFF', $2, $3, $4)`,
      [input.enquiryId, input.staffId, input.staffLabel, input.body],
    );

    // A closed thread that gets a reply is open again — the alternative is a
    // reply nobody is watching for.
    await tx.query(
      `UPDATE enquiry
          SET status = 'ANSWERED',
              answered_at = COALESCE(answered_at, now()),
              answered_by = $2,
              closed_at = NULL,
              updated_at = now()
        WHERE id = $1`,
      [input.enquiryId, input.staffId],
    );

    return enquiry;
  });
}

export async function setEnquiryStatus(id: string, status: EnquiryStatus) {
  return queryOne<EnquiryRow>(
    `UPDATE enquiry
        SET status = $2,
            closed_at = CASE WHEN $2 = 'CLOSED' THEN now() ELSE NULL END,
            updated_at = now()
      WHERE id = $1
      RETURNING *`,
    [id, status],
  );
}

export async function enquirySummary() {
  return queryOne<{
    total: string;
    waiting: string;
    answered: string;
    closed: string;
  }>(
    `SELECT count(*)::text AS total,
            count(*) FILTER (WHERE status IN ('NEW','OPEN'))::text AS waiting,
            count(*) FILTER (WHERE status = 'ANSWERED')::text AS answered,
            count(*) FILTER (WHERE status = 'CLOSED')::text AS closed
       FROM enquiry`,
  );
}
