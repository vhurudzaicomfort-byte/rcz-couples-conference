import "server-only";

import { query, transaction } from "./client";

/**
 * Schema migrations.
 *
 * The database sits on a VPS that only accepts connections from the
 * application, so schema changes previously meant driving a recovery console
 * by hand — a console whose Shift key does not work, which is why half the
 * files in db/ have lowercase-only twins. That is a bad place to be when a
 * release needs a table.
 *
 * The application already holds an authenticated connection, so migrations
 * run through it instead, behind a staff session. Each one is recorded, and
 * each is written to be safe to run twice: the recorded ledger decides what
 * is outstanding, and IF NOT EXISTS means a half-applied migration can be
 * re-run without hand-unpicking it first.
 *
 * Migrations are append-only. Never edit one that has shipped — add another.
 */

export type Migration = { id: string; sql: string };

/**
 * Declared in whatever order they were written, then sorted by id below.
 *
 * 007 was inserted above 006 and duly ran first. Nothing broke, because
 * the two are unrelated — but on a fresh database a migration that depends
 * on an earlier one would have run before it, and the failure would have
 * been a confusing one in production rather than here. Where a migration
 * sits in this array is now not something anyone has to get right.
 */
const DECLARED: Migration[] = [
  {
    id: "003_sponsors",
    sql: `
      CREATE EXTENSION IF NOT EXISTS pgcrypto;

      CREATE SEQUENCE IF NOT EXISTS sponsor_ref_seq START WITH 1;

      CREATE TABLE IF NOT EXISTS sponsor (
        id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        ref            text NOT NULL UNIQUE,
        organisation   text NOT NULL,
        contact_name   text NOT NULL,
        email          text NOT NULL,
        phone          text,
        website        text,
        tier           text NOT NULL DEFAULT 'bronze'
                       CHECK (tier IN ('platinum','gold','silver','bronze','partner')),
        status         text NOT NULL DEFAULT 'ENQUIRY'
                       CHECK (status IN ('ENQUIRY','CONTACTED','CONFIRMED','DECLINED')),
        intent         text,
        blurb          text,
        amount_cents   integer CHECK (amount_cents IS NULL OR amount_cents >= 0),
        notes          text,
        confirmed_at   timestamptz,
        created_at     timestamptz NOT NULL DEFAULT now(),
        updated_at     timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS sponsor_status_idx ON sponsor (status);
      CREATE INDEX IF NOT EXISTS sponsor_tier_idx   ON sponsor (tier);

      CREATE TABLE IF NOT EXISTS sponsor_asset (
        id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        sponsor_id  uuid NOT NULL REFERENCES sponsor (id) ON DELETE CASCADE,
        kind        text NOT NULL CHECK (kind IN ('LOGO','POP')),
        filename    text NOT NULL,
        mime_type   text NOT NULL,
        byte_size   integer NOT NULL CHECK (byte_size > 0),
        data        bytea NOT NULL,
        uploaded_at timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS sponsor_asset_sponsor_idx
        ON sponsor_asset (sponsor_id, kind);
    `,
  },
  {
    id: "004_sponsor_packages",
    sql: `
      -- Diamond was added above Platinum once the prospectus took shape, and
      -- 'itemised' lets a sponsor fund one part of the conference without
      -- taking a package at all.
      ALTER TABLE sponsor DROP CONSTRAINT IF EXISTS sponsor_tier_check;
      ALTER TABLE sponsor ADD CONSTRAINT sponsor_tier_check
        CHECK (tier IN ('diamond','platinum','gold','silver','bronze','partner','itemised'));

      -- Which parts of the conference they want their name on, as a list of
      -- group ids from lib/sponsorship.ts. Stored as text[] rather than a
      -- joined string so a report can filter on one area without a LIKE.
      ALTER TABLE sponsor ADD COLUMN IF NOT EXISTS interests text[];
    `,
  },
  {
    id: "005_couples_awards",
    sql: `
      -- Nominations for the Couples Awards. The category is a text id from
      -- lib/awards.ts rather than a foreign key: the categories are the
      -- church's own list and change by decision, not by data entry.
      CREATE TABLE IF NOT EXISTS award_nomination (
        id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id     text NOT NULL,

        -- Nominees are usually registered couples, but not always: a couple
        -- may nominate someone who registered under a different name, so the
        -- typed name is what is displayed and the link is a convenience.
        registration_id uuid REFERENCES registration (id) ON DELETE SET NULL,
        nominee_name    text NOT NULL,
        congregation    text,
        reason          text,

        nominated_by_id uuid REFERENCES registration (id) ON DELETE SET NULL,

        -- Nominations are moderated before they can be voted on. A public
        -- ballot that anyone can write onto needs a person between the form
        -- and the screen.
        status          text NOT NULL DEFAULT 'PENDING'
                        CHECK (status IN ('PENDING','APPROVED','REJECTED')),

        created_at      timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS award_nomination_category_idx
        ON award_nomination (category_id, status);

      -- One nomination per couple per category, so a couple cannot stuff the
      -- shortlist with the same name twice.
      CREATE UNIQUE INDEX IF NOT EXISTS award_nomination_once_idx
        ON award_nomination (category_id, nominated_by_id)
        WHERE nominated_by_id IS NOT NULL;

      CREATE TABLE IF NOT EXISTS award_vote (
        id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        nomination_id  uuid NOT NULL REFERENCES award_nomination (id) ON DELETE CASCADE,
        category_id    text NOT NULL,
        voter_id       uuid NOT NULL REFERENCES registration (id) ON DELETE CASCADE,
        created_at     timestamptz NOT NULL DEFAULT now()
      );

      -- The integrity rule the whole ballot rests on: one vote per couple
      -- per category, enforced by the database rather than by the screen
      -- that happens to be in front of someone.
      CREATE UNIQUE INDEX IF NOT EXISTS award_vote_once_idx
        ON award_vote (category_id, voter_id);

      CREATE INDEX IF NOT EXISTS award_vote_nomination_idx
        ON award_vote (nomination_id);

      -- A single row holding the four timestamps. The committee moves these
      -- from the console, because a programme always shifts on the day.
      CREATE TABLE IF NOT EXISTS award_window (
        id                   boolean PRIMARY KEY DEFAULT true CHECK (id),
        nominations_open_at  timestamptz,
        nominations_close_at timestamptz,
        voting_open_at       timestamptz,
        voting_close_at      timestamptz,
        results_visible      boolean NOT NULL DEFAULT false,
        updated_at           timestamptz NOT NULL DEFAULT now()
      );

      INSERT INTO award_window (id) VALUES (true) ON CONFLICT (id) DO NOTHING;
    `,
  },
  {
    id: "008_couple_invitations",
    sql: `
      -- A registered couple inviting another couple.
      --
      -- The code is the whole mechanism: it is shareable on WhatsApp,
      -- which is how this actually spreads here, and it is what links the
      -- new registration back to whoever invited them.
      CREATE TABLE IF NOT EXISTS invitation (
        id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        inviter_id      uuid NOT NULL REFERENCES registration (id) ON DELETE CASCADE,
        code            text NOT NULL UNIQUE,

        -- Both optional. Most invitations are a link pasted into a chat,
        -- with no name attached until someone registers.
        invitee_name    text,
        invitee_email   text,

        sent_at         timestamptz,
        opened_at       timestamptz,
        -- Set when the invitation produces a registration. ON DELETE SET
        -- NULL so removing a registration does not erase the record that
        -- an invitation was once accepted.
        registration_id uuid REFERENCES registration (id) ON DELETE SET NULL,

        created_at      timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS invitation_inviter_idx
        ON invitation (inviter_id);
      CREATE INDEX IF NOT EXISTS invitation_open_idx
        ON invitation (inviter_id) WHERE registration_id IS NULL;
    `,
  },
  {
    id: "007_staff_invites",
    sql: `
      -- Staff accounts are created without a usable password. The person
      -- named sets their own through a single-use link, so no one else ever
      -- types, sees or stores their password — including whoever created
      -- the account.
      CREATE TABLE IF NOT EXISTS admin_invite (
        id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        admin_user_id uuid NOT NULL REFERENCES admin_user (id) ON DELETE CASCADE,
        -- The token itself is never stored. A leaked table must not be a
        -- set of working links into the console.
        token_hash    text NOT NULL UNIQUE,
        expires_at    timestamptz NOT NULL,
        used_at       timestamptz,
        created_by    uuid REFERENCES admin_user (id) ON DELETE SET NULL,
        created_at    timestamptz NOT NULL DEFAULT now()
      );

      CREATE INDEX IF NOT EXISTS admin_invite_user_idx
        ON admin_invite (admin_user_id);
      CREATE INDEX IF NOT EXISTS admin_invite_live_idx
        ON admin_invite (expires_at) WHERE used_at IS NULL;
    `,
  },
  {
    id: "006_site_content",
    sql: `
      -- Text the committee can change without a deploy. The key is a fixed
      -- name from lib/editable.ts, not free-form, so nothing can be written
      -- here that no page reads — and every field falls back to its code
      -- default, which means an empty table renders today's site exactly.
      CREATE TABLE IF NOT EXISTS site_content (
        key         text PRIMARY KEY,
        value       text NOT NULL,
        updated_at  timestamptz NOT NULL DEFAULT now(),
        updated_by  uuid REFERENCES admin_user (id) ON DELETE SET NULL
      );
    `,
  },
];

/** Applied in id order, always. */
export const MIGRATIONS: Migration[] = [...DECLARED].sort((a, b) =>
  a.id.localeCompare(b.id),
);

async function ensureLedger(): Promise<void> {
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migration (
      id          text PRIMARY KEY,
      applied_at  timestamptz NOT NULL DEFAULT now()
    )
  `);
}

export async function migrationStatus(): Promise<
  { id: string; applied: boolean; appliedAt: Date | null }[]
> {
  await ensureLedger();
  const rows = await query<{ id: string; applied_at: Date }>(
    `SELECT id, applied_at FROM schema_migration`,
  );
  const seen = new Map(rows.map((r) => [r.id, r.applied_at]));
  return MIGRATIONS.map((m) => ({
    id: m.id,
    applied: seen.has(m.id),
    appliedAt: seen.get(m.id) ?? null,
  }));
}

/**
 * Applies every outstanding migration, each in its own transaction so one
 * failure cannot leave a later migration applied on top of a broken earlier
 * one. Returns what ran, so the caller can show it rather than guess.
 */
export async function applyMigrations(): Promise<
  { id: string; status: "applied" | "skipped"; error?: string }[]
> {
  await ensureLedger();

  const done = new Set(
    (await query<{ id: string }>(`SELECT id FROM schema_migration`)).map((r) => r.id),
  );

  const results: { id: string; status: "applied" | "skipped"; error?: string }[] = [];

  for (const m of MIGRATIONS) {
    if (done.has(m.id)) {
      results.push({ id: m.id, status: "skipped" });
      continue;
    }
    try {
      await transaction(async (tx) => {
        await tx.query(m.sql);
        await tx.query(`INSERT INTO schema_migration (id) VALUES ($1)`, [m.id]);
      });
      results.push({ id: m.id, status: "applied" });
    } catch (err) {
      // Stop at the first failure: later migrations may depend on this one,
      // and applying them over a broken schema makes the damage harder to
      // read than a clean halt does.
      results.push({
        id: m.id,
        status: "skipped",
        error: err instanceof Error ? err.message : String(err),
      });
      break;
    }
  }

  return results;
}
