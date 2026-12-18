import "server-only";

import { query, queryOne, transaction } from "./client";

/**
 * Sponsors.
 *
 * A sponsorship is a conversation before it is a transaction: the public
 * form opens a record at ENQUIRY with no figure attached, and the executive
 * moves it along. Only CONFIRMED sponsors appear on the public page, so a
 * company that merely asked a question is never published as a backer.
 */

export type SponsorTierId =
  | "diamond"
  | "platinum"
  | "gold"
  | "silver"
  | "bronze"
  | "partner"
  | "itemised";
export type SponsorStatus = "ENQUIRY" | "CONTACTED" | "CONFIRMED" | "DECLINED";

export type SponsorRow = {
  id: string;
  ref: string;
  organisation: string;
  contact_name: string;
  email: string;
  phone: string | null;
  website: string | null;
  tier: SponsorTierId;
  status: SponsorStatus;
  intent: string | null;
  blurb: string | null;
  amount_cents: number | null;
  notes: string | null;
  interests: string[] | null;
  confirmed_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export type SponsorAssetRow = {
  id: string;
  sponsor_id: string;
  kind: "LOGO" | "POP";
  filename: string;
  mime_type: string;
  byte_size: number;
  uploaded_at: Date;
};

/** A sponsor plus which assets exist — never the bytes, which are streamed. */
export type SponsorWithAssets = SponsorRow & { assets: SponsorAssetRow[] };

export async function createSponsorEnquiry(input: {
  organisation: string;
  contactName: string;
  email: string;
  phone?: string | null;
  website?: string | null;
  tier: SponsorTierId;
  intent?: string | null;
  interests?: string[] | null;
  logo?: { filename: string; mime: string; data: Buffer } | null;
}): Promise<SponsorRow> {
  return transaction(async (tx) => {
    const seq = await tx.query<{ ref: string }>(
      `SELECT 'RCI-S-' || to_char(nextval('sponsor_ref_seq'), 'FM0000') AS ref`,
    );
    const ref = seq.rows[0].ref;

    const res = await tx.query<SponsorRow>(
      `INSERT INTO sponsor
         (ref, organisation, contact_name, email, phone, website, tier, intent, interests)
       VALUES ($1, $2, lower($3), $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        ref,
        input.organisation,
        input.email,
        input.contactName,
        input.phone?.trim() || null,
        input.website?.trim() || null,
        input.tier,
        input.intent?.trim() || null,
        input.interests?.length ? input.interests : null,
      ],
    );
    const sponsor = res.rows[0];

    // The logo rides the same transaction as the record: a sponsor is never
    // stored with a half-written asset, and a failed upload takes the whole
    // submission down rather than leaving an orphan.
    if (input.logo) {
      await tx.query(
        `INSERT INTO sponsor_asset
           (sponsor_id, kind, filename, mime_type, byte_size, data)
         VALUES ($1, 'LOGO', $2, $3, $4, $5)`,
        [
          sponsor.id,
          input.logo.filename,
          input.logo.mime,
          input.logo.data.byteLength,
          input.logo.data,
        ],
      );
    }

    return sponsor;
  });
}

export async function listSponsors(): Promise<SponsorWithAssets[]> {
  const rows = await query<SponsorWithAssets>(
    `SELECT s.*,
            COALESCE(
              (SELECT json_agg(json_build_object(
                 'id', a.id, 'sponsor_id', a.sponsor_id, 'kind', a.kind,
                 'filename', a.filename, 'mime_type', a.mime_type,
                 'byte_size', a.byte_size, 'uploaded_at', a.uploaded_at
               ) ORDER BY a.uploaded_at)
               FROM sponsor_asset a WHERE a.sponsor_id = s.id),
              '[]'::json
            ) AS assets
       FROM sponsor s
      ORDER BY
        CASE s.status WHEN 'ENQUIRY' THEN 0 WHEN 'CONTACTED' THEN 1
                      WHEN 'CONFIRMED' THEN 2 ELSE 3 END,
        s.created_at DESC`,
  );
  return rows;
}

/** Confirmed sponsors only, highest tier first — what the public page shows. */
export async function listConfirmedSponsors(): Promise<SponsorRow[]> {
  return query<SponsorRow>(
    `SELECT * FROM sponsor
      WHERE status = 'CONFIRMED'
      ORDER BY
        CASE tier WHEN 'diamond' THEN 0 WHEN 'platinum' THEN 1 WHEN 'gold' THEN 2
                  WHEN 'silver' THEN 3 WHEN 'bronze' THEN 4 ELSE 5 END,
        confirmed_at NULLS LAST,
        organisation`,
  );
}

export async function getSponsor(id: string): Promise<SponsorWithAssets | null> {
  const rows = await query<SponsorWithAssets>(
    `SELECT s.*,
            COALESCE(
              (SELECT json_agg(json_build_object(
                 'id', a.id, 'sponsor_id', a.sponsor_id, 'kind', a.kind,
                 'filename', a.filename, 'mime_type', a.mime_type,
                 'byte_size', a.byte_size, 'uploaded_at', a.uploaded_at
               ) ORDER BY a.uploaded_at)
               FROM sponsor_asset a WHERE a.sponsor_id = s.id),
              '[]'::json
            ) AS assets
       FROM sponsor s WHERE s.id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function updateSponsor(
  id: string,
  patch: {
    tier?: SponsorTierId;
    status?: SponsorStatus;
    blurb?: string | null;
    amountCents?: number | null;
    notes?: string | null;
  },
): Promise<SponsorRow | null> {
  // confirmed_at is set by the database the first time a sponsorship is
  // confirmed and never moved afterwards, so the public ordering by "how
  // long they have stood with us" cannot be reshuffled by a later edit.
  return queryOne<SponsorRow>(
    `UPDATE sponsor
        SET tier         = COALESCE($2, tier),
            status       = COALESCE($3, status),
            blurb        = COALESCE($4, blurb),
            amount_cents = CASE WHEN $5::boolean THEN $6::integer ELSE amount_cents END,
            notes        = COALESCE($7, notes),
            confirmed_at = CASE
                             WHEN $3 = 'CONFIRMED' AND confirmed_at IS NULL THEN now()
                             ELSE confirmed_at
                           END,
            updated_at   = now()
      WHERE id = $1
      RETURNING *`,
    [
      id,
      patch.tier ?? null,
      patch.status ?? null,
      patch.blurb ?? null,
      patch.amountCents !== undefined,
      patch.amountCents ?? null,
      patch.notes ?? null,
    ],
  );
}

export async function addSponsorAsset(input: {
  sponsorId: string;
  kind: "LOGO" | "POP";
  filename: string;
  mime: string;
  data: Buffer;
}): Promise<SponsorAssetRow | null> {
  return queryOne<SponsorAssetRow>(
    `INSERT INTO sponsor_asset
       (sponsor_id, kind, filename, mime_type, byte_size, data)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, sponsor_id, kind, filename, mime_type, byte_size, uploaded_at`,
    [
      input.sponsorId,
      input.kind,
      input.filename,
      input.mime,
      input.data.byteLength,
      input.data,
    ],
  );
}

export async function getSponsorAsset(
  id: string,
): Promise<(SponsorAssetRow & { data: Buffer }) | null> {
  return queryOne<SponsorAssetRow & { data: Buffer }>(
    `SELECT * FROM sponsor_asset WHERE id = $1`,
    [id],
  );
}

export type SponsorSummary = {
  tier: SponsorTierId;
  enquiries: number;
  confirmed: number;
  /** Null when nothing has been agreed in this tier yet — never 0. */
  confirmedCents: number | null;
};

/**
 * Totals by tier.
 *
 * Only CONFIRMED sponsorships count toward money, and a confirmed sponsor
 * with no agreed figure contributes nothing rather than a zero — otherwise
 * a tier with three unpriced sponsors would report "$0.00 raised", which
 * reads as failure instead of as work in progress.
 */
export async function sponsorSummary(): Promise<SponsorSummary[]> {
  return query<SponsorSummary>(
    `SELECT tier,
            COUNT(*) FILTER (WHERE status IN ('ENQUIRY','CONTACTED'))::int AS enquiries,
            COUNT(*) FILTER (WHERE status = 'CONFIRMED')::int              AS confirmed,
            SUM(amount_cents) FILTER (WHERE status = 'CONFIRMED')::int     AS "confirmedCents"
       FROM sponsor
      GROUP BY tier
      ORDER BY
        CASE tier WHEN 'diamond' THEN 0 WHEN 'platinum' THEN 1 WHEN 'gold' THEN 2
                  WHEN 'silver' THEN 3 WHEN 'bronze' THEN 4 ELSE 5 END`,
  );
}
