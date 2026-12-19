import "server-only";

import type { PoolClient } from "pg";
import { query, queryOne, transaction } from "./client";
import { attributeRegistration } from "./invitations";
import { deriveCredentialCode } from "@/lib/credentials";
import { CONFERENCE } from "@/lib/conference";

/* ============================================================
   Types
   ============================================================ */

export type RegistrationStatus =
  | "PENDING_VERIFICATION"
  | "VERIFIED"
  | "PART_PAID"
  | "REJECTED"
  | "CANCELLED";

export type PaymentMethodDb = "BANK_TRANSFER" | "ECOCASH";
export type PaymentStatusDb = "PENDING" | "VERIFIED" | "REJECTED";

export type RegistrationRow = {
  id: string;
  ref: string;
  status: RegistrationStatus;
  registered_by: "SELF" | "OTHER";
  submitter_name: string | null;
  submitter_phone: string | null;
  email: string;
  phone: string;
  s1_name: string;
  s1_email: string;
  s1_phone: string | null;
  s1_dietary: string;
  s2_name: string;
  s2_email: string | null;
  s2_phone: string | null;
  s2_dietary: string;
  congregation: string;
  city: string | null;
  workshop: string | null;
  accommodation: string;
  accommodation_other: string | null;
  transport: string;
  transport_detail: string | null;
  total_cents: number;
  paid_cents: number;
  created_at: Date;
  updated_at: Date;
};

export type NewRegistration = {
  registeredBy: "SELF" | "OTHER";
  submitterName?: string | null;
  submitterPhone?: string | null;
  email: string;
  phone: string;
  passwordHash: string;
  s1Name: string;
  s1Email: string;
  s1Phone?: string | null;
  s1Dietary: string;
  s2Name: string;
  s2Email?: string | null;
  s2Phone?: string | null;
  s2Dietary: string;
  congregation: string;
  city?: string | null;
  workshop?: string | null;
  accommodation: string;
  accommodationOther?: string | null;
  transport: string;
  transportDetail?: string | null;
  totalCents: number;
};

export type NewPayment = {
  method: PaymentMethodDb;
  amountCents: number;
  reference?: string | null;
};

export type PopFile = {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  data: Buffer;
};

/** Raised when an email is already registered — surfaced to the form. */
export class DuplicateEmailError extends Error {
  constructor(email: string) {
    super(`${email} is already registered`);
    this.name = "DuplicateEmailError";
  }
}

/* ============================================================
   Reference allocation
   ============================================================ */

/**
 * Allocates the next human-facing reference, e.g. RCI-2027-0042.
 *
 * Uses a Postgres sequence rather than `max(ref) + 1`, so two couples
 * submitting at the same moment cannot be handed the same number.
 */
async function nextRef(client: PoolClient): Promise<string> {
  const { rows } = await client.query<{ n: string }>(
    "SELECT nextval('registration_ref_seq') AS n",
  );
  const n = Number(rows[0].n);
  const year = new Date(CONFERENCE.startDate).getFullYear();
  return `RCI-${year}-${String(n).padStart(4, "0")}`;
}

/* ============================================================
   Create
   ============================================================ */

/**
 * Creates a registration, its first payment claim and the proof-of-payment
 * file in one transaction.
 *
 * All three or none: a registration with no POP would sit in the treasurer's
 * queue with nothing to verify, and a POP with no registration is orphaned.
 */
export async function createRegistration(input: {
  registration: NewRegistration;
  payment: NewPayment;
  pop: PopFile;
  /** The code they arrived through, if any. */
  inviteCode?: string | null;
}): Promise<{ id: string; ref: string }> {
  const { registration: r, payment: p, pop } = input;

  return transaction(async (client) => {
    const existing = await client.query(
      "SELECT 1 FROM registration WHERE lower(email) = lower($1) LIMIT 1",
      [r.email],
    );
    if (existing.rowCount) throw new DuplicateEmailError(r.email);

    const ref = await nextRef(client);

    const reg = await client.query<{ id: string; ref: string }>(
      `INSERT INTO registration (
         ref, registered_by, submitter_name, submitter_phone,
         email, phone, password_hash,
         s1_name, s1_email, s1_phone, s1_dietary,
         s2_name, s2_email, s2_phone, s2_dietary,
         congregation, city, workshop,
         accommodation, accommodation_other, transport, transport_detail,
         total_cents, paid_cents
       ) VALUES (
         $1,$2,$3,$4,
         $5,$6,$7,
         $8,$9,$10,$11,
         $12,$13,$14,$15,
         $16,$17,$18,
         $19,$20,$21,$22,
         $23, 0
       ) RETURNING id, ref`,
      [
        ref,
        r.registeredBy,
        r.submitterName ?? null,
        r.submitterPhone ?? null,
        r.email.trim().toLowerCase(),
        r.phone,
        r.passwordHash,
        r.s1Name,
        r.s1Email.trim().toLowerCase(),
        r.s1Phone ?? null,
        r.s1Dietary,
        r.s2Name,
        r.s2Email ? r.s2Email.trim().toLowerCase() : null,
        r.s2Phone ?? null,
        r.s2Dietary,
        r.congregation,
        r.city ?? null,
        r.workshop ?? null,
        r.accommodation,
        r.accommodationOther ?? null,
        r.transport,
        r.transportDetail ?? null,
        r.totalCents,
      ],
    );

    const registrationId = reg.rows[0].id;

    const pay = await client.query<{ id: string }>(
      `INSERT INTO payment (registration_id, method, amount_cents, reference)
       VALUES ($1,$2,$3,$4) RETURNING id`,
      [registrationId, p.method, p.amountCents, p.reference ?? null],
    );

    await client.query(
      `INSERT INTO attachment (payment_id, filename, mime_type, size_bytes, data)
       VALUES ($1,$2,$3,$4,$5)`,
      [pay.rows[0].id, pop.filename, pop.mimeType, pop.sizeBytes, pop.data],
    );

    await client.query(
      `INSERT INTO audit_log (action, entity, registration_id, detail)
       VALUES ('registration.created', 'registration', $1, $2)`,
      [
        registrationId,
        JSON.stringify({
          ref,
          method: p.method,
          amountCents: p.amountCents,
          registeredBy: r.registeredBy,
        }),
      ],
    );

    // Attribution runs inside the registration's own transaction but is
    // never allowed to fail it: an invitation that cannot be credited is a
    // lost statistic, while a lost registration is a couple who believes
    // they have a place and does not.
    if (input.inviteCode) {
      try {
        await attributeRegistration(client, input.inviteCode.toUpperCase(), registrationId);
      } catch (err) {
        console.error("[registration] could not credit invitation:", err);
      }
    }

    return { id: registrationId, ref: reg.rows[0].ref };
  });
}

/* ============================================================
   Read
   ============================================================ */

export async function findRegistrationByEmail(
  email: string,
): Promise<(RegistrationRow & { password_hash: string }) | null> {
  return queryOne<RegistrationRow & { password_hash: string }>(
    "SELECT * FROM registration WHERE lower(email) = lower($1) LIMIT 1",
    [email],
  );
}

export async function getRegistration(
  id: string,
): Promise<RegistrationRow | null> {
  return queryOne<RegistrationRow>(
    "SELECT * FROM registration WHERE id = $1",
    [id],
  );
}

export type QueueItem = {
  payment_id: string;
  registration_id: string;
  ref: string;
  s1_name: string;
  s2_name: string;
  congregation: string;
  email: string;
  phone: string;
  method: PaymentMethodDb;
  amount_cents: number;
  reference: string | null;
  submitted_at: Date;
  total_cents: number;
  paid_cents: number;
  attachment_id: string | null;
  attachment_mime: string | null;
  attachment_name: string | null;
};

/**
 * The treasurer's verification queue — oldest first, so nobody waits longest.
 * Deliberately does NOT select attachment.data; POP bytes are streamed by a
 * dedicated route instead of loaded into every list render.
 */
export async function pendingPaymentQueue(limit = 100): Promise<QueueItem[]> {
  return query<QueueItem>(
    `SELECT
       p.id            AS payment_id,
       r.id            AS registration_id,
       r.ref, r.s1_name, r.s2_name, r.congregation, r.email, r.phone,
       p.method, p.amount_cents, p.reference,
       p.created_at    AS submitted_at,
       r.total_cents, r.paid_cents,
       a.id            AS attachment_id,
       a.mime_type     AS attachment_mime,
       a.filename      AS attachment_name
     FROM payment p
     JOIN registration r ON r.id = p.registration_id
     LEFT JOIN LATERAL (
       SELECT id, mime_type, filename
       FROM attachment
       WHERE payment_id = p.id AND superseded_at IS NULL
       ORDER BY created_at DESC
       LIMIT 1
     ) a ON true
     WHERE p.status = 'PENDING'
     ORDER BY p.created_at ASC
     LIMIT $1`,
    [limit],
  );
}

export async function listRegistrations(opts?: {
  status?: RegistrationStatus;
  limit?: number;
}): Promise<RegistrationRow[]> {
  const limit = opts?.limit ?? 500;
  if (opts?.status) {
    return query<RegistrationRow>(
      "SELECT * FROM registration WHERE status = $1 ORDER BY created_at DESC LIMIT $2",
      [opts.status, limit],
    );
  }
  return query<RegistrationRow>(
    "SELECT * FROM registration ORDER BY created_at DESC LIMIT $1",
    [limit],
  );
}

export async function getAttachment(
  id: string,
): Promise<{ data: Buffer; mime_type: string; filename: string } | null> {
  return queryOne(
    "SELECT data, mime_type, filename FROM attachment WHERE id = $1",
    [id],
  );
}

/* ============================================================
   Verification — the flagship workflow
   ============================================================ */

export type VerifyResult = {
  registrationId: string;
  ref: string;
  email: string;
  s1Name: string;
  s2Name: string;
  status: RegistrationStatus;
  paidCents: number;
  totalCents: number;
  credentialsIssued: number;
  fullySettled: boolean;
};

/**
 * Treasurer confirms a payment.
 *
 * Runs as one transaction that:
 *   1. locks the registration row (so two treasurers clicking at once cannot
 *      both add the same amount),
 *   2. marks the payment verified,
 *   3. adds the confirmed amount to the couple's balance,
 *   4. issues tickets once the full fee is settled.
 *
 * Ticket codes are derived deterministically from (edition, ref, person), so
 * re-running this on an already-verified couple re-derives the same codes and
 * the ON CONFLICT DO NOTHING makes the whole operation idempotent. Clicking
 * "verify" twice cannot produce two tickets.
 */
export async function verifyPayment(input: {
  paymentId: string;
  actorId: string;
  confirmedCents?: number;
}): Promise<VerifyResult> {
  const { paymentId, actorId } = input;

  return transaction(async (client) => {
    const payRes = await client.query<{
      id: string;
      registration_id: string;
      amount_cents: number;
      status: PaymentStatusDb;
    }>(
      `SELECT id, registration_id, amount_cents, status
       FROM payment WHERE id = $1 FOR UPDATE`,
      [paymentId],
    );
    const pay = payRes.rows[0];
    if (!pay) throw new Error("Payment not found");

    const regRes = await client.query<RegistrationRow>(
      "SELECT * FROM registration WHERE id = $1 FOR UPDATE",
      [pay.registration_id],
    );
    const reg = regRes.rows[0];
    if (!reg) throw new Error("Registration not found");

    const confirmed = input.confirmedCents ?? pay.amount_cents;

    // Already verified: report current state without double-counting.
    const alreadyVerified = pay.status === "VERIFIED";

    if (!alreadyVerified) {
      await client.query(
        `UPDATE payment
            SET status = 'VERIFIED', reviewed_at = now(),
                reviewed_by_id = $2, confirmed_cents = $3,
                rejection_reason = NULL
          WHERE id = $1`,
        [paymentId, actorId, confirmed],
      );
    }

    const paidCents = alreadyVerified
      ? reg.paid_cents
      : reg.paid_cents + confirmed;
    const fullySettled = paidCents >= reg.total_cents;
    const status: RegistrationStatus = fullySettled
      ? "VERIFIED"
      : "PART_PAID";

    if (!alreadyVerified) {
      await client.query(
        "UPDATE registration SET paid_cents = $2, status = $3 WHERE id = $1",
        [reg.id, paidCents, status],
      );
    }

    // Tickets are issued only once the full fee is in.
    let credentialsIssued = 0;
    if (fullySettled) {
      const people = [
        { personRef: "s1", holder: reg.s1_name },
        { personRef: "s2", holder: reg.s2_name },
      ];
      for (const person of people) {
        const code = deriveCredentialCode(reg.ref, person.personRef);
        const res = await client.query(
          `INSERT INTO credential (registration_id, person_ref, holder, code, role)
           VALUES ($1,$2,$3,$4,'DELEGATE')
           ON CONFLICT (registration_id, person_ref) DO NOTHING`,
          [reg.id, person.personRef, person.holder, code],
        );
        credentialsIssued += res.rowCount ?? 0;
      }
    }

    await client.query(
      `INSERT INTO audit_log (actor_id, action, entity, registration_id, detail)
       VALUES ($1, 'payment.verified', 'payment', $2, $3)`,
      [
        actorId,
        reg.id,
        JSON.stringify({
          paymentId,
          confirmedCents: confirmed,
          paidCents,
          fullySettled,
          credentialsIssued,
          repeat: alreadyVerified,
        }),
      ],
    );

    return {
      registrationId: reg.id,
      ref: reg.ref,
      email: reg.email,
      s1Name: reg.s1_name,
      s2Name: reg.s2_name,
      status,
      paidCents,
      totalCents: reg.total_cents,
      credentialsIssued,
      fullySettled,
    };
  });
}

/** Treasurer rejects a POP and asks the couple for a replacement. */
export async function rejectPayment(input: {
  paymentId: string;
  actorId: string;
  reason: string;
}): Promise<{ ref: string }> {
  const { paymentId, actorId, reason } = input;
  if (!reason.trim()) {
    throw new Error("A rejection must carry a reason the couple can act on");
  }

  return transaction(async (client) => {
    const pay = await client.query<{ registration_id: string }>(
      "SELECT registration_id FROM payment WHERE id = $1 FOR UPDATE",
      [paymentId],
    );
    if (!pay.rows[0]) throw new Error("Payment not found");

    await client.query(
      `UPDATE payment
          SET status = 'REJECTED', reviewed_at = now(),
              reviewed_by_id = $2, rejection_reason = $3
        WHERE id = $1`,
      [paymentId, actorId, reason.trim()],
    );

    const reg = await client.query<{ ref: string }>(
      `UPDATE registration SET status = 'REJECTED' WHERE id = $1 RETURNING ref`,
      [pay.rows[0].registration_id],
    );

    await client.query(
      `INSERT INTO audit_log (actor_id, action, entity, registration_id, detail)
       VALUES ($1,'payment.rejected','payment',$2,$3)`,
      [actorId, pay.rows[0].registration_id, JSON.stringify({ paymentId, reason })],
    );

    return { ref: reg.rows[0].ref };
  });
}

/* ============================================================
   Credentials and rooms
   ============================================================ */

export async function credentialsFor(registrationId: string) {
  return query<{
    id: string;
    person_ref: string;
    holder: string;
    code: string;
    role: string;
    issued_at: Date;
  }>(
    `SELECT id, person_ref, holder, code, role, issued_at
       FROM credential WHERE registration_id = $1 ORDER BY person_ref`,
    [registrationId],
  );
}

export async function allocationFor(registrationId: string) {
  return queryOne<{
    venue: string;
    room_number: string;
    room_type: string | null;
    notes: string | null;
  }>(
    `SELECT venue, room_number, room_type, notes
       FROM room_allocation
      WHERE registration_id = $1 AND released_at IS NULL`,
    [registrationId],
  );
}

/**
 * Allocates a room. Refuses unless the couple has settled in full — the
 * policy the user asked for, enforced here rather than only in the UI.
 */
export async function allocateRoom(input: {
  registrationId: string;
  venue: string;
  roomNumber: string;
  roomType?: string | null;
  actorId: string;
}): Promise<{ ok: true } | { ok: false; reason: string }> {
  return transaction(async (client) => {
    const reg = await client.query<RegistrationRow>(
      "SELECT * FROM registration WHERE id = $1 FOR UPDATE",
      [input.registrationId],
    );
    const r = reg.rows[0];
    if (!r) return { ok: false as const, reason: "Registration not found" };
    if (r.paid_cents < r.total_cents || r.status !== "VERIFIED") {
      return {
        ok: false as const,
        reason: "Rooms are allocated only after the fee is settled in full",
      };
    }

    await client.query(
      `INSERT INTO room_allocation (registration_id, venue, room_number, room_type, allocated_by_id)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (registration_id) DO UPDATE
         SET venue = EXCLUDED.venue,
             room_number = EXCLUDED.room_number,
             room_type = EXCLUDED.room_type,
             allocated_at = now(),
             released_at = NULL`,
      [
        input.registrationId,
        input.venue,
        input.roomNumber,
        input.roomType ?? null,
        input.actorId,
      ],
    );

    await client.query(
      `INSERT INTO audit_log (actor_id, action, entity, registration_id, detail)
       VALUES ($1,'room.allocated','room_allocation',$2,$3)`,
      [
        input.actorId,
        input.registrationId,
        JSON.stringify({ venue: input.venue, room: input.roomNumber }),
      ],
    );

    return { ok: true as const };
  });
}

/* ============================================================
   Reporting
   ============================================================ */

export async function financeSummary() {
  const row = await queryOne<{
    registrations: string;
    verified: string;
    pending: string;
    part_paid: string;
    collected_cents: string;
    expected_cents: string;
  }>(
    `SELECT
       count(*)                                                   AS registrations,
       count(*) FILTER (WHERE status = 'VERIFIED')                AS verified,
       count(*) FILTER (WHERE status = 'PENDING_VERIFICATION')    AS pending,
       count(*) FILTER (WHERE status = 'PART_PAID')               AS part_paid,
       coalesce(sum(paid_cents), 0)                               AS collected_cents,
       coalesce(sum(total_cents), 0)                              AS expected_cents
     FROM registration
     WHERE status <> 'CANCELLED'`,
  );
  return {
    registrations: Number(row?.registrations ?? 0),
    verified: Number(row?.verified ?? 0),
    pending: Number(row?.pending ?? 0),
    partPaid: Number(row?.part_paid ?? 0),
    collectedCents: Number(row?.collected_cents ?? 0),
    expectedCents: Number(row?.expected_cents ?? 0),
  };
}

/* ============================================================
   Removal
   ============================================================ */

/**
 * Permanently removes a registration.
 *
 * This exists because test rows and genuine duplicates both end up in the
 * same table as real couples, and the only honest way to clear one was a
 * psql session on the VPS. The guard rails matter more than the delete:
 *
 *  - A registration with any VERIFIED payment is refused outright. Money
 *    that has been reconciled is not something a click should erase; those
 *    go to CANCELLED instead, which keeps the row and the audit trail.
 *  - The audit entry is written BEFORE the delete and carries the couple's
 *    identity in `detail`, because audit_log.registration_id is ON DELETE
 *    SET NULL — the pointer dies with the row, so the record of what was
 *    removed has to stand on its own.
 *
 * payment, credential and room_allocation cascade. enquiry and
 * award_nomination null out, so correspondence and nominations survive.
 */
export async function deleteRegistration(input: {
  id: string;
  actorId: string;
  reason: string;
  /** Must match the row's own ref, checked inside the transaction. */
  confirmRef: string;
}): Promise<
  { ok: true; ref: string } | { ok: false; reason: string }
> {
  return transaction(async (client) => {
    const reg = await client.query<RegistrationRow>(
      "SELECT * FROM registration WHERE id = $1 FOR UPDATE",
      [input.id],
    );
    const r = reg.rows[0];
    if (!r) return { ok: false as const, reason: "Registration not found" };

    if (r.ref.toUpperCase() !== input.confirmRef.trim().toUpperCase()) {
      return {
        ok: false as const,
        reason: `That reference does not match this registration. You typed ${input.confirmRef.trim()}; this row is ${r.ref}.`,
      };
    }

    const verified = await client.query<{ n: string }>(
      "SELECT count(*)::text AS n FROM payment WHERE registration_id = $1 AND status = 'VERIFIED'",
      [input.id],
    );
    if (Number(verified.rows[0]?.n ?? 0) > 0) {
      return {
        ok: false as const,
        reason:
          "This couple has a verified payment. Cancel the registration instead — deleting it would erase a reconciled receipt.",
      };
    }

    await client.query(
      `INSERT INTO audit_log (actor_id, action, entity, detail, registration_id)
       VALUES ($1, 'registration:delete', 'registration', $2, $3)`,
      [
        input.actorId,
        JSON.stringify({
          ref: r.ref,
          s1Name: r.s1_name,
          s2Name: r.s2_name,
          email: r.email,
          congregation: r.congregation,
          status: r.status,
          paidCents: r.paid_cents,
          totalCents: r.total_cents,
          reason: input.reason,
        }),
        input.id,
      ],
    );

    await client.query("DELETE FROM registration WHERE id = $1", [input.id]);
    return { ok: true as const, ref: r.ref };
  });
}

/**
 * A payment submitted by the couple after registration.
 *
 * Registration always captures a proof of payment, so this is for the two
 * cases that had no route at all: paying the balance later, and replacing
 * a slip the treasurer rejected.
 *
 * The amount is what the couple says they paid and is treated as a claim,
 * not a fact — the treasurer sets confirmed_cents against the slip, and
 * that is what moves the balance.
 */
export async function addCouplePayment(input: {
  registrationId: string;
  method: "BANK_TRANSFER" | "ECOCASH";
  amountCents: number;
  reference: string | null;
  pop: { filename: string; mimeType: string; sizeBytes: number; data: Buffer };
}): Promise<
  | { ok: true; ref: string; couple: string; congregation: string | null }
  | { ok: false; reason: string }
> {
  return transaction(async (tx) => {
    const found = await tx.query<{
      ref: string;
      s1_name: string;
      s2_name: string;
      congregation: string | null;
      total_cents: string;
    }>(
      `SELECT ref, s1_name, s2_name, congregation, total_cents::text
         FROM registration WHERE id = $1 FOR UPDATE`,
      [input.registrationId],
    );
    const reg = found.rows[0];
    if (!reg) return { ok: false as const, reason: "Registration not found." };

    // Only verified money counts against the balance; a pending claim is
    // not payment.
    const settled = await tx.query<{ paid: string; pending: string }>(
      `SELECT
         COALESCE(SUM(COALESCE(confirmed_cents, amount_cents))
                  FILTER (WHERE status = 'VERIFIED'), 0)::text AS paid,
         COUNT(*) FILTER (WHERE status = 'PENDING')::text AS pending
       FROM payment WHERE registration_id = $1`,
      [input.registrationId],
    );
    const paid = Number(settled.rows[0]?.paid ?? 0);
    const pending = Number(settled.rows[0]?.pending ?? 0);
    const outstanding = Number(reg.total_cents) - paid;

    if (outstanding <= 0) {
      return {
        ok: false as const,
        reason: "Your registration is paid in full — there is nothing outstanding.",
      };
    }
    // A queue of unreviewed claims helps nobody and buries the real slip.
    if (pending >= 3) {
      return {
        ok: false as const,
        reason:
          "You already have proof of payment waiting with the treasurer. Please wait for it to be reviewed.",
      };
    }

    const payment = await tx.query<{ id: string }>(
      `INSERT INTO payment (registration_id, method, amount_cents, reference, status)
       VALUES ($1, $2, $3, $4, 'PENDING') RETURNING id`,
      [input.registrationId, input.method, input.amountCents, input.reference],
    );

    await tx.query(
      `INSERT INTO attachment (payment_id, filename, mime_type, size_bytes, data)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        payment.rows[0].id,
        input.pop.filename,
        input.pop.mimeType,
        input.pop.sizeBytes,
        input.pop.data,
      ],
    );

    return {
      ok: true as const,
      ref: reg.ref,
      couple: `${reg.s1_name} & ${reg.s2_name}`,
      congregation: reg.congregation,
    };
  });
}
