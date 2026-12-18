-- ---------------------------------------------------------------
-- Sponsors
--
-- Two tables, for the same reason payments and their proof are two:
--   * sponsor holds the record the executive works with — who they are,
--     which tier, where the conversation has got to.
--   * sponsor_asset holds their logo and their proof of payment as bytea,
--     so a database dump is a complete backup and an asset can never
--     outlive the sponsor it belongs to.
--
-- Amounts are nullable on purpose. A sponsorship starts as a conversation
-- with no figure attached, and the public page says TBA; writing a zero
-- would make "nothing agreed yet" and "agreed nothing" the same row.
--
-- Money, where it exists, is integer cents — same as payment.
--
-- This file is idempotent: safe to run more than once.
-- ---------------------------------------------------------------

BEGIN;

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

  -- The tier the sponsor asked about. The executive may move them.
  tier           text NOT NULL DEFAULT 'bronze'
                 CHECK (tier IN ('platinum', 'gold', 'silver', 'bronze', 'partner')),

  -- ENQUIRY  — they submitted the public form, nobody has spoken to them
  -- CONTACTED— the executive has been in touch
  -- CONFIRMED— sponsorship agreed; they appear on the public page
  -- DECLINED — did not proceed
  status         text NOT NULL DEFAULT 'ENQUIRY'
                 CHECK (status IN ('ENQUIRY', 'CONTACTED', 'CONFIRMED', 'DECLINED')),

  -- What they told us they had in mind, in their words.
  intent         text,
  -- The executive's own summary, shown on the public page once confirmed.
  blurb          text,
  -- NULL means no figure agreed yet. Never write 0 to mean "unknown".
  amount_cents   integer CHECK (amount_cents IS NULL OR amount_cents >= 0),
  notes          text,

  -- Set when the sponsorship is confirmed, so the public page can order by
  -- tier then by how long they have stood with the conference.
  confirmed_at   timestamptz,

  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sponsor_status_idx ON sponsor (status);
CREATE INDEX IF NOT EXISTS sponsor_tier_idx   ON sponsor (tier);

CREATE TABLE IF NOT EXISTS sponsor_asset (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sponsor_id  uuid NOT NULL REFERENCES sponsor (id) ON DELETE CASCADE,

  -- LOGO — artwork for the website and conference materials
  -- POP  — proof that the sponsorship was paid
  kind        text NOT NULL CHECK (kind IN ('LOGO', 'POP')),

  filename    text NOT NULL,
  mime_type   text NOT NULL,
  byte_size   integer NOT NULL CHECK (byte_size > 0),
  data        bytea NOT NULL,
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sponsor_asset_sponsor_idx
  ON sponsor_asset (sponsor_id, kind);

-- ---------------------------------------------------------------
-- Grants
--
-- These tables are created by the superuser during migration, so the
-- application role gets nothing by default. Leaving this out is what
-- previously turned a working form into "permission denied for sequence"
-- in production, so it is spelled out here rather than assumed.
-- ---------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'rci_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON sponsor, sponsor_asset TO rci_app;
    GRANT USAGE, SELECT ON SEQUENCE sponsor_ref_seq TO rci_app;
  END IF;
END
$$;

COMMIT;
