import "server-only";

import { query } from "./client";

/**
 * Queries behind the admin console screens that had no backend: credentials,
 * room allocations, staff accounts and the email log.
 *
 * Each returns exactly what its screen draws. Nothing here returns a password
 * hash, a proof-of-payment blob or a rendered email body — a list view has no
 * reason to carry any of them to the browser.
 */

export type CredentialRow = {
  code: string;
  person_ref: string;
  person_name: string;
  ref: string;
  couple: string;
  congregation: string;
  issued_at: Date;
  checked_in_at: Date | null;
};

export async function listCredentials(): Promise<CredentialRow[]> {
  return query<CredentialRow>(
    `SELECT c.code,
            c.person_ref,
            CASE WHEN c.person_ref = 'S1' THEN r.s1_name ELSE r.s2_name END AS person_name,
            r.ref,
            r.s1_name || ' & ' || r.s2_name AS couple,
            r.congregation,
            c.issued_at,
            c.checked_in_at
       FROM credential c
       JOIN registration r ON r.id = c.registration_id
      WHERE r.status <> 'CANCELLED'
      ORDER BY c.checked_in_at IS NOT NULL, r.ref, c.person_ref`,
  );
}

export type RoomRow = {
  id: string;
  ref: string;
  couple: string;
  congregation: string;
  accommodation: string;
  venue: string | null;
  room_number: string | null;
  room_type: string | null;
  allocated_at: Date | null;
  paid_cents: number;
  total_cents: number;
};

/**
 * Every couple who needs a room, allocated or not.
 *
 * Includes the unallocated ones deliberately: the useful question on that
 * screen is who still has nowhere to sleep, and a list of allocations alone
 * cannot answer it.
 */
export async function listRooms(): Promise<RoomRow[]> {
  return query<RoomRow>(
    `SELECT r.id,
            r.ref,
            r.s1_name || ' & ' || r.s2_name AS couple,
            r.congregation,
            r.accommodation,
            a.venue,
            a.room_number,
            a.room_type,
            a.allocated_at,
            r.paid_cents,
            r.total_cents
       FROM registration r
       LEFT JOIN room_allocation a
         ON a.registration_id = r.id AND a.released_at IS NULL
      WHERE r.status <> 'CANCELLED'
      ORDER BY a.room_number IS NOT NULL, r.ref`,
  );
}

export type StaffRow = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  active: boolean;
  created_at: Date;
  last_login_at: Date | null;
};

export async function listStaff(): Promise<StaffRow[]> {
  // Explicit columns: a SELECT * here would ship the password hash.
  return query<StaffRow>(
    `SELECT id, email, name, role, active, created_at, last_login_at
       FROM admin_user
      ORDER BY active DESC, role, email`,
  );
}

export type EmailRow = {
  id: string;
  to: string;
  subject: string;
  template: string;
  status: string;
  error: string | null;
  created_at: Date;
  sent_at: Date | null;
};

export async function listEmails(limit = 200): Promise<EmailRow[]> {
  return query<EmailRow>(
    `SELECT id, "to", subject, template, status, error, created_at, sent_at
       FROM email_log
      ORDER BY created_at DESC
      LIMIT $1`,
    [limit],
  );
}

export type EmailSummary = { status: string; count: number };

export async function emailSummary(): Promise<EmailSummary[]> {
  return query<EmailSummary>(
    `SELECT status, count(*)::int AS count FROM email_log GROUP BY status ORDER BY status`,
  );
}
