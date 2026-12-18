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

export const MIGRATIONS: Migration[] = [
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
];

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
