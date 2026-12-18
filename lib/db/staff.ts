import "server-only";

import { createHash, randomBytes } from "node:crypto";

import type { AdminRole } from "@/lib/auth";
import { hashPassword } from "@/lib/auth";
import { query, queryOne, transaction } from "./client";

/**
 * Staff accounts and the invitations that activate them.
 *
 * The rule this file exists to enforce: nobody types a password on
 * somebody else's behalf. An account is created with an unusable hash and
 * a single-use link; the person named sets their own password, and whoever
 * created the account never learns it.
 *
 * The raw token is returned exactly once, at creation, and only the hash is
 * stored — so a copy of the table is not a set of working keys to the
 * console, and a link that is lost is reissued rather than recovered.
 */

const INVITE_TTL_HOURS = 72;

export type StaffRow = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  last_login_at: Date | null;
  created_at: Date;
  /** True while the account has never been activated. */
  pending: boolean;
};

const sha256 = (raw: string) => createHash("sha256").update(raw).digest("hex");

export async function listStaffAccounts(): Promise<StaffRow[]> {
  return query<StaffRow>(`
    SELECT u.id, u.email, u.name, u.role, u.active, u.last_login_at, u.created_at,
           (u.last_login_at IS NULL AND EXISTS (
              SELECT 1 FROM admin_invite i
              WHERE i.admin_user_id = u.id AND i.used_at IS NULL
           )) AS pending
    FROM admin_user u
    ORDER BY u.created_at
  `);
}

/**
 * Creates an account and its first invitation.
 *
 * Returns the raw token for the caller to hand over once. It is not stored
 * and cannot be shown again.
 */
export async function createStaffAccount(input: {
  email: string;
  name: string;
  role: AdminRole;
  createdBy: string;
}): Promise<
  { ok: true; id: string; token: string; expiresAt: Date } | { ok: false; reason: string }
> {
  const email = input.email.trim().toLowerCase();

  const clash = await queryOne<{ id: string }>(
    "SELECT id FROM admin_user WHERE lower(email) = $1",
    [email],
  );
  if (clash) {
    return {
      ok: false,
      reason: "An account already uses that email. Reissue its invite instead.",
    };
  }

  // A random, discarded password. The column is NOT NULL and the account
  // must be unusable until the invite is accepted; hashing 32 random bytes
  // nobody has seen is how both hold at once.
  const unusable = await hashPassword(randomBytes(32).toString("hex"));

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 3600_000);

  return transaction(async (tx) => {
    const user = await tx.query<{ id: string }>(
      `INSERT INTO admin_user (email, name, password_hash, role, active)
       VALUES ($1, $2, $3, $4, true) RETURNING id`,
      [email, input.name.trim(), unusable, input.role],
    );
    const id = user.rows[0].id;

    await tx.query(
      `INSERT INTO admin_invite (admin_user_id, token_hash, expires_at, created_by)
       VALUES ($1, $2, $3, $4)`,
      [id, sha256(token), expiresAt, input.createdBy],
    );

    await tx.query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1, 'staff:create', 'admin_user', $2)`,
      [input.createdBy, JSON.stringify({ email, name: input.name, role: input.role })],
    );

    return { ok: true as const, id, token, expiresAt };
  });
}

/** Issues a fresh invite, retiring any outstanding one. */
export async function reissueInvite(input: {
  adminUserId: string;
  createdBy: string;
}): Promise<
  { ok: true; token: string; expiresAt: Date; email: string } | { ok: false; reason: string }
> {
  const user = await queryOne<{ id: string; email: string }>(
    "SELECT id, email FROM admin_user WHERE id = $1",
    [input.adminUserId],
  );
  if (!user) return { ok: false, reason: "No such account." };

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 3600_000);

  return transaction(async (tx) => {
    // Outstanding links stop working the moment a new one is issued, so a
    // link sent to the wrong number cannot be used later.
    await tx.query(
      "UPDATE admin_invite SET used_at = now() WHERE admin_user_id = $1 AND used_at IS NULL",
      [input.adminUserId],
    );
    await tx.query(
      `INSERT INTO admin_invite (admin_user_id, token_hash, expires_at, created_by)
       VALUES ($1, $2, $3, $4)`,
      [input.adminUserId, sha256(token), expiresAt, input.createdBy],
    );
    await tx.query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1, 'staff:invite', 'admin_user', $2)`,
      [input.createdBy, JSON.stringify({ email: user.email })],
    );
    return { ok: true as const, token, expiresAt, email: user.email };
  });
}

/** What the set-password page shows before anything is typed. */
export async function readInvite(
  token: string,
): Promise<{ name: string; email: string; role: AdminRole } | null> {
  return queryOne<{ name: string; email: string; role: AdminRole }>(
    `SELECT u.name, u.email, u.role
     FROM admin_invite i JOIN admin_user u ON u.id = i.admin_user_id
     WHERE i.token_hash = $1 AND i.used_at IS NULL AND i.expires_at > now()`,
    [sha256(token)],
  );
}

/** Sets the password and spends the invite. */
export async function acceptInvite(input: {
  token: string;
  password: string;
}): Promise<{ ok: true; email: string } | { ok: false; reason: string }> {
  const hash = await hashPassword(input.password);

  return transaction(async (tx) => {
    // Spent under the row lock, so two submissions of the same link cannot
    // both succeed.
    const found = await tx.query<{ id: string; admin_user_id: string }>(
      `SELECT id, admin_user_id FROM admin_invite
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
       FOR UPDATE`,
      [sha256(input.token)],
    );
    const invite = found.rows[0];
    if (!invite) {
      return {
        ok: false as const,
        reason: "This link has expired or has already been used.",
      };
    }

    await tx.query("UPDATE admin_invite SET used_at = now() WHERE id = $1", [invite.id]);
    const user = await tx.query<{ email: string }>(
      `UPDATE admin_user SET password_hash = $1, active = true, updated_at = now()
       WHERE id = $2 RETURNING email`,
      [hash, invite.admin_user_id],
    );

    await tx.query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1, 'staff:activate', 'admin_user', $2)`,
      [invite.admin_user_id, JSON.stringify({ email: user.rows[0].email })],
    );

    return { ok: true as const, email: user.rows[0].email };
  });
}

/**
 * Changes a role or suspends an account.
 *
 * Guards against the console locking everyone out: the last active
 * SUPER_ADMIN cannot be demoted or suspended, and nobody can change their
 * own role — a mistake there is unrecoverable without database access.
 */
export async function updateStaffAccount(input: {
  id: string;
  actorId: string;
  role?: AdminRole;
  active?: boolean;
}): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (input.id === input.actorId && input.role) {
    return { ok: false, reason: "You cannot change your own role." };
  }
  if (input.id === input.actorId && input.active === false) {
    return { ok: false, reason: "You cannot suspend your own account." };
  }

  return transaction(async (tx) => {
    const found = await tx.query<{ role: AdminRole; active: boolean; email: string }>(
      "SELECT role, active, email FROM admin_user WHERE id = $1 FOR UPDATE",
      [input.id],
    );
    const current = found.rows[0];
    if (!current) return { ok: false as const, reason: "No such account." };

    const losingSuper =
      current.role === "SUPER_ADMIN" &&
      current.active &&
      ((input.role && input.role !== "SUPER_ADMIN") || input.active === false);

    if (losingSuper) {
      const others = await tx.query<{ n: string }>(
        `SELECT count(*)::text AS n FROM admin_user
         WHERE role = 'SUPER_ADMIN' AND active AND id <> $1`,
        [input.id],
      );
      if (Number(others.rows[0]?.n ?? 0) === 0) {
        return {
          ok: false as const,
          reason:
            "This is the only active super admin. Promote someone else first, or nobody can manage the console.",
        };
      }
    }

    await tx.query(
      `UPDATE admin_user
         SET role = COALESCE($2, role), active = COALESCE($3, active), updated_at = now()
       WHERE id = $1`,
      [input.id, input.role ?? null, input.active ?? null],
    );

    await tx.query(
      `INSERT INTO audit_log (actor_id, action, entity, detail)
       VALUES ($1, 'staff:update', 'admin_user', $2)`,
      [
        input.actorId,
        JSON.stringify({
          email: current.email,
          from: { role: current.role, active: current.active },
          to: { role: input.role ?? current.role, active: input.active ?? current.active },
        }),
      ],
    );

    return { ok: true as const };
  });
}
