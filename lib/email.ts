import "server-only";

import nodemailer, { type Transporter } from "nodemailer";
import { query } from "./db/client";
import { CONFERENCE, TREASURER_COUPLE_LABEL } from "./conference";

/**
 * Outbound notifications.
 *
 * Delivery runs through SMTP — in production, the GoDaddy VPS relay that
 * ships with the server (5,000 messages a month, already paid for). Set:
 *
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM
 *
 * Every send is recorded in email_log first, so a message that fails to go
 * out is visible in the admin console rather than lost silently. Sending is
 * always best-effort: a mail outage must never cost us a registration.
 */

export type EmailTemplate =
  | "registration-received"
  | "treasurer-new-pop"
  | "payment-verified"
  | "payment-rejected"
  | "room-allocated";

type QueueInput = {
  to: string;
  subject: string;
  template: EmailTemplate;
  data: Record<string, unknown>;
};

let cached: Transporter | null = null;

function transporter(): Transporter | null {
  if (cached) return cached;
  const host = process.env.SMTP_HOST;
  if (!host) return null;

  cached = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    // The GoDaddy relay is reached over the open internet; fail fast rather
    // than holding a serverless invocation open.
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 12_000,
  });
  return cached;
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST);
}

/* ============================================================
   Templates
   ============================================================ */

const BRAND = {
  ink: "#1a1a2e",
  accent: "#8b1e3f",
  soft: "#f7f4ef",
};

function shell(title: string, body: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:${BRAND.soft};font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:${BRAND.ink}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.soft};padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 2px 18px rgba(26,26,46,.08)">
<tr><td style="background:${BRAND.ink};padding:26px 30px">
<div style="color:#fff;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.75">${CONFERENCE.host}</div>
<div style="color:#fff;font-size:20px;font-weight:600;margin-top:6px">${title}</div>
<div style="color:#fff;opacity:.72;font-size:13px;margin-top:6px">${CONFERENCE.theme} &middot; ${CONFERENCE.dateLabel}</div>
</td></tr>
<tr><td style="padding:30px">${body}</td></tr>
<tr><td style="padding:18px 30px 26px;border-top:1px solid #eee;font-size:12px;color:#7a7a8c">
${CONFERENCE.venue}, ${CONFERENCE.venueRegion}<br>
This is an automated message from the conference registration system.
</td></tr>
</table></td></tr></table></body></html>`;
}

const p = (t: string) =>
  `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${t}</p>`;

function refBlock(ref: string): string {
  return `<div style="background:${BRAND.soft};border-radius:10px;padding:16px;margin:0 0 18px;text-align:center">
<div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#7a7a8c">Your reference</div>
<div style="font-size:22px;font-weight:700;letter-spacing:.06em;margin-top:4px">${ref}</div></div>`;
}

function render(
  template: EmailTemplate,
  d: Record<string, unknown>,
): { html: string; text: string } {
  const ref = String(d.ref ?? "");
  switch (template) {
    case "registration-received":
      return {
        html: shell(
          "We have your registration",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `Thank you — your registration is in, and your proof of payment has gone to our Treasurer Couple, ${TREASURER_COUPLE_LABEL}.`,
            ) +
            p(
              `<strong>Status: awaiting verification.</strong> You will receive another email the moment your payment is confirmed. Your tickets are issued once the full fee of USD $${d.totalUSD} is settled.`,
            ) +
            p(`Amount submitted: <strong>USD $${d.amountUSD}</strong>`) +
            p("We look forward to welcoming you."),
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\nYour registration is in. Reference: ${ref}.\nAmount submitted: USD $${d.amountUSD} of USD $${d.totalUSD}.\nStatus: awaiting verification by ${TREASURER_COUPLE_LABEL}.\n\nYou will be emailed when your payment is confirmed.`,
      };

    case "treasurer-new-pop":
      return {
        html: shell(
          "New proof of payment",
          refBlock(ref) +
            p(`<strong>${d.couple}</strong> — ${d.congregation}`) +
            p(`Amount: <strong>USD $${d.amountUSD}</strong> via ${d.method}`) +
            p("Open the admin console to review and verify the attachment."),
        ),
        text: `New POP for ${ref}: ${d.couple} (${d.congregation}), USD $${d.amountUSD} via ${d.method}.`,
      };

    case "payment-verified":
      return {
        html: shell(
          d.fullySettled ? "Your place is confirmed" : "Payment received",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            (d.fullySettled
              ? p(
                  "Your payment has been verified in full and your place at the conference is confirmed. Your tickets are now available in your portal — sign in to view, print or share them.",
                )
              : p(
                  `Your payment of USD $${d.amountUSD} has been verified. A balance of <strong>USD $${d.balanceUSD}</strong> remains. Your tickets are issued once the full fee is settled.`,
                )) +
            (d.fullySettled
              ? p(
                  "Room allocation opens to couples who have settled in full — you will hear from us with your room details.",
                )
              : ""),
        ),
        text: `Payment verified for ${ref}. ${
          d.fullySettled
            ? "Your place is confirmed and tickets are in your portal."
            : `Balance remaining: USD $${d.balanceUSD}.`
        }`,
      };

    case "payment-rejected":
      return {
        html: shell(
          "We need a clearer proof of payment",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              "Our Treasurer Couple could not verify the proof of payment you sent. Nothing is lost — your registration is held and you only need to send a replacement.",
            ) +
            p(`<strong>Reason:</strong> ${d.reason}`) +
            p("Sign in to your portal to upload a new proof of payment."),
        ),
        text: `We could not verify the proof of payment for ${ref}. Reason: ${d.reason}. Please sign in and upload a replacement.`,
      };

    case "room-allocated":
      return {
        html: shell(
          "Your room is allocated",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `You are in <strong>${d.venue}</strong>, room <strong>${d.roomNumber}</strong>${
                d.roomType ? ` (${d.roomType})` : ""
              }.`,
            ) +
            p("Your room details are also in your portal."),
        ),
        text: `Room allocated for ${ref}: ${d.venue}, room ${d.roomNumber}.`,
      };
  }
}

/* ============================================================
   Queue and send
   ============================================================ */

export async function queueEmail(input: QueueInput): Promise<void> {
  const to = input.to?.trim();
  if (!to) return;

  const { html, text } = render(input.template, input.data);

  let logId: string | null = null;
  try {
    const rows = await query<{ id: string }>(
      `INSERT INTO email_log ("to", subject, template, status)
       VALUES ($1,$2,$3,'PENDING') RETURNING id`,
      [to, input.subject, input.template],
    );
    logId = rows[0]?.id ?? null;
  } catch (err) {
    console.error("[email] could not record send:", err);
  }

  const tx = transporter();
  if (!tx) {
    if (logId) {
      await query(
        "UPDATE email_log SET status='SKIPPED', error=$2 WHERE id=$1",
        [logId, "SMTP is not configured"],
      ).catch(() => undefined);
    }
    console.warn(`[email] SMTP not configured — would have sent "${input.subject}" to ${to}`);
    return;
  }

  try {
    await tx.sendMail({
      from:
        process.env.MAIL_FROM ??
        `"${CONFERENCE.host}" <no-reply@rci-couplesconference2027.com>`,
      to,
      subject: input.subject,
      text,
      html,
    });
    if (logId) {
      await query(
        "UPDATE email_log SET status='SENT', sent_at=now() WHERE id=$1",
        [logId],
      ).catch(() => undefined);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[email] send failed to ${to}:`, message);
    if (logId) {
      await query(
        "UPDATE email_log SET status='FAILED', error=$2 WHERE id=$1",
        [logId, message.slice(0, 500)],
      ).catch(() => undefined);
    }
  }
}
