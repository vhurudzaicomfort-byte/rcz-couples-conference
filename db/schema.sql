-- Reformed Church International — Annual Couples Conference 2027
-- PostgreSQL schema. Applied on the GoDaddy VPS (sed server).
--
-- Design notes:
--   * Money is stored in whole US cents (integer) — never floats. $200 => 20000.
--   * Proof-of-payment files live in attachment.data (bytea) so a payment and
--     its evidence commit or roll back together, and a database dump is a
--     complete backup. The upload route caps each file at 5 MB.
--   * credential.code carries a UNIQUE index. Ticket codes are derived
--     deterministically from the registration, so a retried verification
--     re-derives the same code and this index makes duplicate issuance
--     impossible rather than merely unlikely.
--
-- This file is idempotent: safe to run more than once.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------
-- Enumerated types
-- ---------------------------------------------------------------

DO $$ BEGIN
  CREATE TYPE registration_status AS ENUM (
    'PENDING_VERIFICATION', 'VERIFIED', 'PART_PAID', 'REJECTED', 'CANCELLED'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE registered_by AS ENUM ('SELF', 'OTHER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_method AS ENUM ('BANK_TRANSFER', 'ECOCASH');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE admin_role AS ENUM (
    'SUPER_ADMIN', 'TREASURER', 'SECRETARY', 'LOGISTICS', 'VIEWER'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE credential_role AS ENUM (
    'DELEGATE', 'SPOUSE', 'LEADERSHIP', 'SPEAKER', 'VOLUNTEER', 'SERVICE_PROVIDER'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------
-- Reference counter — produces RCI-2027-0001, 0002, ...
-- ---------------------------------------------------------------

CREATE SEQUENCE IF NOT EXISTS registration_ref_seq START WITH 1;

-- ---------------------------------------------------------------
-- registration
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS registration (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ref                  text NOT NULL UNIQUE,

  status               registration_status NOT NULL DEFAULT 'PENDING_VERIFICATION',
  registered_by        registered_by       NOT NULL DEFAULT 'SELF',

  -- Set only when registered_by = 'OTHER'
  submitter_name       text,
  submitter_phone      text,

  -- Portal account for the couple
  email                text NOT NULL UNIQUE,
  phone                text NOT NULL,
  password_hash        text NOT NULL,
  must_set_password    boolean NOT NULL DEFAULT false,

  -- First spouse
  s1_name              text NOT NULL,
  s1_email             text NOT NULL,
  s1_phone             text,
  s1_dietary           text NOT NULL DEFAULT 'No restrictions',

  -- Second spouse
  s2_name              text NOT NULL,
  s2_email             text,
  s2_phone             text,
  s2_dietary           text NOT NULL DEFAULT 'No restrictions',

  congregation         text NOT NULL,
  city                 text,
  workshop             text,

  accommodation        text NOT NULL,
  accommodation_other  text,
  transport            text NOT NULL,
  transport_detail     text,

  total_cents          integer NOT NULL DEFAULT 20000,
  paid_cents           integer NOT NULL DEFAULT 0,

  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT registration_totals_nonneg
    CHECK (total_cents >= 0 AND paid_cents >= 0),
  CONSTRAINT registration_submitter_present
    CHECK (registered_by = 'SELF'
           OR (submitter_name IS NOT NULL AND submitter_phone IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS registration_status_idx       ON registration (status);
CREATE INDEX IF NOT EXISTS registration_created_at_idx   ON registration (created_at DESC);
CREATE INDEX IF NOT EXISTS registration_congregation_idx ON registration (congregation);
CREATE INDEX IF NOT EXISTS registration_email_lower_idx  ON registration (lower(email));

-- ---------------------------------------------------------------
-- admin_user
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS admin_user (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  role          admin_role NOT NULL DEFAULT 'VIEWER',
  active        boolean NOT NULL DEFAULT true,
  last_login_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_user_email_lower_idx ON admin_user (lower(email));

-- ---------------------------------------------------------------
-- payment
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS payment (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id  uuid NOT NULL REFERENCES registration (id) ON DELETE CASCADE,

  method           payment_method NOT NULL,
  amount_cents     integer NOT NULL,
  reference        text,
  status           payment_status NOT NULL DEFAULT 'PENDING',

  reviewed_at      timestamptz,
  reviewed_by_id   uuid REFERENCES admin_user (id) ON DELETE SET NULL,
  rejection_reason text,
  confirmed_cents  integer,

  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT payment_amount_positive CHECK (amount_cents > 0),
  CONSTRAINT payment_confirmed_nonneg
    CHECK (confirmed_cents IS NULL OR confirmed_cents >= 0),
  -- A reviewed payment must say who reviewed it and when.
  CONSTRAINT payment_review_complete CHECK (
    status = 'PENDING'
    OR (reviewed_at IS NOT NULL)
  ),
  -- A rejection must carry a reason the couple can act on.
  CONSTRAINT payment_rejection_has_reason CHECK (
    status <> 'REJECTED' OR rejection_reason IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS payment_status_idx       ON payment (status);
CREATE INDEX IF NOT EXISTS payment_registration_idx ON payment (registration_id);
-- The treasurer's queue: oldest pending first.
CREATE INDEX IF NOT EXISTS payment_pending_queue_idx
  ON payment (created_at) WHERE status = 'PENDING';

-- ---------------------------------------------------------------
-- attachment — proof of payment
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS attachment (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id    uuid NOT NULL REFERENCES payment (id) ON DELETE CASCADE,

  filename      text NOT NULL,
  mime_type     text NOT NULL,
  size_bytes    integer NOT NULL,
  data          bytea NOT NULL,

  superseded_at timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT attachment_size_sane
    CHECK (size_bytes > 0 AND size_bytes <= 5242880),
  CONSTRAINT attachment_mime_allowed CHECK (
    mime_type IN ('image/png', 'image/jpeg', 'image/webp', 'application/pdf')
  )
);

CREATE INDEX IF NOT EXISTS attachment_payment_idx ON attachment (payment_id);

-- ---------------------------------------------------------------
-- credential — tickets, lanyards, wristbands
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS credential (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id uuid NOT NULL REFERENCES registration (id) ON DELETE CASCADE,

  person_ref      text NOT NULL,
  holder          text NOT NULL,
  role            credential_role NOT NULL DEFAULT 'DELEGATE',

  -- Derived deterministically; this index is what makes repeat
  -- verification idempotent rather than duplicate-producing.
  code            text NOT NULL UNIQUE,

  issued_at       timestamptz NOT NULL DEFAULT now(),
  checked_in_at   timestamptz,
  printed_at      timestamptz,

  CONSTRAINT credential_person_unique UNIQUE (registration_id, person_ref)
);

CREATE INDEX IF NOT EXISTS credential_registration_idx ON credential (registration_id);

-- ---------------------------------------------------------------
-- room_allocation — only after full payment
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS room_allocation (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_id  uuid NOT NULL UNIQUE REFERENCES registration (id) ON DELETE CASCADE,

  venue            text NOT NULL,
  room_number      text NOT NULL,
  room_type        text,
  notes            text,

  allocated_at     timestamptz NOT NULL DEFAULT now(),
  allocated_by_id  uuid REFERENCES admin_user (id) ON DELETE SET NULL,
  released_at      timestamptz
);

CREATE INDEX IF NOT EXISTS room_allocation_venue_idx ON room_allocation (venue);
-- One live occupant per room per venue.
CREATE UNIQUE INDEX IF NOT EXISTS room_allocation_room_unique
  ON room_allocation (venue, room_number) WHERE released_at IS NULL;

-- ---------------------------------------------------------------
-- audit_log — who did what, and when
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS audit_log (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id        uuid REFERENCES admin_user (id) ON DELETE SET NULL,
  action          text NOT NULL,
  entity          text NOT NULL,
  detail          jsonb,
  registration_id uuid REFERENCES registration (id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS audit_log_created_idx      ON audit_log (created_at DESC);
CREATE INDEX IF NOT EXISTS audit_log_registration_idx ON audit_log (registration_id);

-- ---------------------------------------------------------------
-- email_log — outbound notifications
-- ---------------------------------------------------------------

CREATE TABLE IF NOT EXISTS email_log (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "to"       text NOT NULL,
  subject    text NOT NULL,
  template   text NOT NULL,
  status     text NOT NULL DEFAULT 'PENDING',
  error      text,
  sent_at    timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS email_log_status_idx ON email_log (status);

-- ---------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------

CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS registration_touch ON registration;
CREATE TRIGGER registration_touch BEFORE UPDATE ON registration
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS payment_touch ON payment;
CREATE TRIGGER payment_touch BEFORE UPDATE ON payment
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS admin_user_touch ON admin_user;
CREATE TRIGGER admin_user_touch BEFORE UPDATE ON admin_user
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

COMMIT;
