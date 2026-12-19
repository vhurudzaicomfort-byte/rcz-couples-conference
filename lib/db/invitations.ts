import "server-only";

import { randomBytes } from "node:crypto";

import { query, queryOne, transaction } from "./client";

/**
 * Couples inviting couples.
 *
 * This is how a church conference actually fills: someone who has
 * registered tells the next couple. The code exists so that telling can
 * be a link pasted into a WhatsApp group, and so the person who sent it
 * can see whether anything came of it.
 *
 * Deliberately not a gate. An invitation changes nothing about what the
 * new couple pays or may do — registration is open to anyone with the
 * address. It records a connection, nothing more.
 */

export type Invitation = {
  id: string;
  code: string;
  invitee_name: string | null;
  invitee_email: string | null;
  sent_at: Date | null;
  opened_at: Date | null;
  created_at: Date;
  /** Null until someone registers through it. */
  registered_ref: string | null;
  registered_couple: string | null;
  registered_at: Date | null;
};

/**
 * Short, unambiguous codes. No vowels, so none of them accidentally spell
 * anything; no 0/O or 1/I, because these get read aloud down a phone.
 */
const ALPHABET = "23456789BCDFGHJKLMNPQRSTVWXYZ";

function makeCode(): string {
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i += 1) out += ALPHABET[bytes[i] % ALPHABET.length];
  return `${out.slice(0, 4)}-${out.slice(4)}`;
}

export async function listInvitations(inviterId: string): Promise<Invitation[]> {
  return query<Invitation>(
    `SELECT i.id, i.code, i.invitee_name, i.invitee_email,
            i.sent_at, i.opened_at, i.created_at,
            r.ref AS registered_ref,
            CASE WHEN r.id IS NULL THEN NULL
                 ELSE r.s1_name || ' & ' || r.s2_name END AS registered_couple,
            r.created_at AS registered_at
       FROM invitation i
       LEFT JOIN registration r ON r.id = i.registration_id
      WHERE i.inviter_id = $1
      ORDER BY i.created_at DESC`,
    [inviterId],
  );
}

export async function createInvitation(input: {
  inviterId: string;
  inviteeName: string | null;
  inviteeEmail: string | null;
}): Promise<{ ok: true; code: string } | { ok: false; reason: string }> {
  // A cap, because the share button is one tap and an unbounded list is
  // unreadable to the person who has to check it.
  const count = await queryOne<{ n: string }>(
    "SELECT count(*)::text AS n FROM invitation WHERE inviter_id = $1",
    [input.inviterId],
  );
  if (Number(count?.n ?? 0) >= 50) {
    return { ok: false, reason: "You have reached 50 invitations. Share an existing link instead." };
  }

  // Collisions are vanishingly unlikely but not impossible, and a clash
  // would hand one couple another couple's invitation.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = makeCode();
    const clash = await queryOne<{ id: string }>(
      "SELECT id FROM invitation WHERE code = $1",
      [code],
    );
    if (clash) continue;
    await query(
      `INSERT INTO invitation (inviter_id, code, invitee_name, invitee_email)
       VALUES ($1, $2, $3, $4)`,
      [input.inviterId, code, input.inviteeName, input.inviteeEmail],
    );
    return { ok: true, code };
  }
  return { ok: false, reason: "Could not create an invitation. Please try again." };
}

export async function markSent(code: string): Promise<void> {
  await query("UPDATE invitation SET sent_at = now() WHERE code = $1", [code]);
}

/**
 * What the register page shows when someone arrives through a link.
 *
 * Only the inviting couple's display name is returned — never their email,
 * phone or reference. An invitation is a greeting, not a disclosure.
 */
export async function openInvitation(
  code: string,
): Promise<{ inviter: string } | null> {
  const row = await queryOne<{ inviter: string }>(
    `UPDATE invitation i
        SET opened_at = COALESCE(i.opened_at, now())
       FROM registration r
      WHERE i.code = $1 AND r.id = i.inviter_id AND i.registration_id IS NULL
      RETURNING r.s1_name || ' & ' || r.s2_name AS inviter`,
    [code],
  );
  return row ?? null;
}

/**
 * Links a finished registration to the invitation that produced it.
 *
 * Runs inside the registration's own transaction, and never fails it: an
 * invitation that cannot be attributed is a lost statistic, while a lost
 * registration is a couple who thinks they have a place and does not.
 */
export async function attributeRegistration(
  tx: { query: (sql: string, params: unknown[]) => Promise<unknown> },
  code: string,
  registrationId: string,
): Promise<void> {
  await tx.query(
    `UPDATE invitation
        SET registration_id = $2
      WHERE code = $1 AND registration_id IS NULL
        AND inviter_id <> $2`,
    [code, registrationId],
  );
}

/** Headline counts for the portal card. */
export async function invitationStats(inviterId: string) {
  const row = await queryOne<{ sent: string; opened: string; registered: string }>(
    `SELECT count(*)::text AS sent,
            count(*) FILTER (WHERE opened_at IS NOT NULL)::text AS opened,
            count(*) FILTER (WHERE registration_id IS NOT NULL)::text AS registered
       FROM invitation WHERE inviter_id = $1`,
    [inviterId],
  );
  return {
    sent: Number(row?.sent ?? 0),
    opened: Number(row?.opened ?? 0),
    registered: Number(row?.registered ?? 0),
  };
}
