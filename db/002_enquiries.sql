-- Enquiries: every question that reaches the conference, from the landing
-- page, the couple portal or the help page, held as a thread with a
-- reference so nothing is answered twice or lost.
--
-- Idempotent, like 001. Safe to re-run.

CREATE TABLE IF NOT EXISTS enquiry (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Quoted back to the sender so they can refer to it, and searched on by
  -- staff. Generated the same way as a registration reference.
  ref             text NOT NULL UNIQUE,

  name            text NOT NULL,
  email           text NOT NULL,
  phone           text,

  topic           text NOT NULL DEFAULT 'general',
  message         text NOT NULL,

  -- Where it came from, so the team can see which surfaces generate
  -- questions and fix the page rather than keep answering.
  source          text NOT NULL DEFAULT 'landing',

  -- Set when the sender was signed in, so staff see their registration
  -- without having to match on an email address by eye.
  registration_id uuid REFERENCES registration (id) ON DELETE SET NULL,

  status          text NOT NULL DEFAULT 'NEW',
  answered_at     timestamptz,
  answered_by     uuid REFERENCES admin_user (id) ON DELETE SET NULL,
  closed_at       timestamptz,

  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT enquiry_status_known
    CHECK (status IN ('NEW', 'OPEN', 'ANSWERED', 'CLOSED')),
  CONSTRAINT enquiry_message_present
    CHECK (length(btrim(message)) > 0),
  -- A thread that fills the table with one enormous paste helps nobody.
  CONSTRAINT enquiry_message_sane
    CHECK (length(message) <= 4000)
);

CREATE INDEX IF NOT EXISTS enquiry_status_idx ON enquiry (status, created_at DESC);
CREATE INDEX IF NOT EXISTS enquiry_email_lower_idx ON enquiry (lower(email));

CREATE SEQUENCE IF NOT EXISTS enquiry_ref_seq START WITH 1;

-- Thread messages. The opening message is duplicated here as the first row
-- so the conversation reads in one place rather than the first message
-- living on the parent and the rest here.
CREATE TABLE IF NOT EXISTS enquiry_message (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id   uuid NOT NULL REFERENCES enquiry (id) ON DELETE CASCADE,

  -- 'VISITOR' or 'STAFF'; who wrote it decides how it renders and whether
  -- it is emailed out.
  author_kind  text NOT NULL,
  author_id    uuid REFERENCES admin_user (id) ON DELETE SET NULL,
  author_label text NOT NULL,

  body         text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT enquiry_message_author_known
    CHECK (author_kind IN ('VISITOR', 'STAFF')),
  CONSTRAINT enquiry_message_body_present
    CHECK (length(btrim(body)) > 0),
  CONSTRAINT enquiry_message_body_sane
    CHECK (length(body) <= 4000)
);

CREATE INDEX IF NOT EXISTS enquiry_message_thread_idx
  ON enquiry_message (enquiry_id, created_at);
