import "server-only";

import nodemailer, { type Transporter } from "nodemailer";
import { query } from "./db/client";
import {
  CONFERENCE,
  TREASURER_COUPLE_LABEL,
  PAYMENT_METHODS,
  PAYMENT_NOTE,
} from "./conference";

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
  | "room-allocated"
  | "balance-reminder"
  | "joining-instructions"
  | "enquiry-received"
  | "enquiry-new"
  | "enquiry-reply"
  | "sponsor-enquiry-received"
  | "sponsor-enquiry-new"
  | "schedule-published"
  | "conference-reminder"
  | "post-conference"
  | "staff-invite"
  | "couple-invitation";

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

/**
 * The site's own palette. These were a maroon and cream that appear nowhere
 * on the site; mail that looks like a different organisation is mail people
 * hesitate over, and these messages carry payment instructions.
 */
const BRAND = {
  ink: "#142943", // navy-900
  deep: "#0c1930", // navy-950
  accent: "#129ac9", // brand-600
  accentSoft: "#eef9fe", // brand-50
  soft: "#eff3f9", // navy-50
  muted: "#47648f", // navy-500
  line: "#dbe4f0", // navy-100
};

const SITE_URL = "https://rci-couplesconference2027.com";

/**
 * Email HTML is not web HTML. Tables, inline styles and no shorthand that
 * Outlook will drop — the layout is built the way it is because the clients
 * that matter here (Gmail on Android, Outlook on desktop) still require it.
 */
function shell(title: string, body: string, preheader?: string): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title></head>
<body style="margin:0;padding:0;background:${BRAND.soft};font-family:'Segoe UI',Helvetica,Arial,sans-serif;color:${BRAND.ink}">
${
  // The preview line in the inbox. Without it clients lift the first words of
  // the body, which is usually "Dear ..." and tells the reader nothing.
  preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${preheader}</div>`
    : ""
}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.soft};padding:32px 16px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${BRAND.line}">

<tr><td bgcolor="${BRAND.deep}" align="center" style="background:${BRAND.deep};padding:26px 32px 22px">
${
  /*
    The lockup, as a PNG with the header navy baked in rather than a
    transparent SVG: Outlook does not render SVG at all, and a transparent
    white wordmark disappears in any client that falls back to a white
    backdrop. The alt text carries the full name because most clients block
    images until the reader allows them.
  */ ""
}
<img src="${SITE_URL}/images/email/logo.png"
     width="278" alt="${CONFERENCE.host} — Annual Couples Conference ${CONFERENCE.edition}"
     style="display:block;width:278px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none">
</td></tr>

<tr><td bgcolor="${BRAND.deep}" style="background:${BRAND.deep};padding:0 32px 26px">
<div style="color:#ffffff;font-size:22px;font-weight:700;line-height:1.3">${title}</div>
<div style="color:${BRAND.accent};font-size:13px;font-weight:600;margin-top:8px">${CONFERENCE.theme}</div>
</td></tr>

<tr><td style="height:4px;background:${BRAND.accent};font-size:0;line-height:0">&nbsp;</td></tr>

<tr><td style="padding:32px">${body}</td></tr>

<tr><td style="padding:22px 32px 28px;border-top:1px solid ${BRAND.line};font-size:12px;line-height:1.7;color:${BRAND.muted}">
<strong style="color:${BRAND.ink}">${CONFERENCE.dateLabel}</strong><br>
${CONFERENCE.venue}, ${CONFERENCE.venueRegion}<br>
<a href="${SITE_URL}" style="color:${BRAND.accent};text-decoration:none">rci-couplesconference2027.com</a>
<div style="margin-top:14px;color:${BRAND.muted};opacity:.8">
&copy; ${CONFERENCE.year} ${CONFERENCE.host}. Thy Will Be Done.<br>
This is an automated message from the conference registration system.
</div>
</td></tr>

</table></td></tr></table></body></html>`;
}

/** A primary action, drawn as a button that survives Outlook. */
function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 20px"><tr>
<td style="background:${BRAND.accent};border-radius:10px">
<a href="${href}" style="display:inline-block;padding:13px 26px;color:#ffffff;font-size:15px;font-weight:700;text-decoration:none">${label}</a>
</td></tr></table>`;
}

const p = (t: string) =>
  `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${t}</p>`;

function refBlock(ref: string): string {
  return `<div style="background:${BRAND.accentSoft};border:1px solid ${BRAND.line};border-radius:12px;padding:18px;margin:0 0 22px;text-align:center">
<div style="font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:${BRAND.muted}">Your reference</div>
<div style="font-size:24px;font-weight:700;letter-spacing:.06em;margin-top:6px;color:${BRAND.ink}">${ref}</div></div>`;
}

/** Label/value rows — used for banking details and room allocation. */
function detailRows(rows: { label: string; value: string }[]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border:1px solid ${BRAND.line};border-radius:12px;overflow:hidden">
${rows
  .map(
    (r, i) =>
      `<tr${i % 2 ? ` style="background:${BRAND.soft}"` : ""}>
<td style="padding:11px 16px;font-size:13px;color:${BRAND.muted}">${r.label}</td>
<td style="padding:11px 16px;font-size:14px;font-weight:700;color:${BRAND.ink};text-align:right">${r.value}</td></tr>`,
  )
  .join("")}
</table>`;
}


/** The bank destination, so a couple paying a balance need not hunt for it. */
function bankingBlock(): string {
  const bank = PAYMENT_METHODS.find((m) => m.value === "bank-transfer");
  if (!bank || bank.details.length === 0) return "";
  return (
    `<p style="margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${BRAND.muted}">Where to pay</p>` +
    detailRows(bank.details.map((d) => ({ label: d.label, value: d.value }))) +
    `<p style="margin:-10px 0 20px;font-size:12px;color:${BRAND.muted}">${PAYMENT_NOTE}</p>`
  );
}

export 
/**
 * Escapes text that someone else wrote before it goes into email HTML.
 *
 * Enquiry messages come from an unauthenticated public form. Interpolated
 * raw, a message containing markup would render as markup in the team's
 * inbox — and an <a> written by a stranger, in mail that looks like it came
 * from the conference, is exactly the shape of a phishing link.
 */
function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Someone else's words, set apart so they are never mistaken for ours. */
function quoted(body: string): string {
  return `<div style="border-left:3px solid ${BRAND.accent};background:${BRAND.soft};border-radius:0 10px 10px 0;padding:14px 16px;margin:0 0 20px;font-size:14px;line-height:1.65;white-space:pre-wrap">${esc(body)}</div>`;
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
            bankingBlock() +
            p("We look forward to welcoming you.") +
            button(`${SITE_URL}/login`, "Open my portal"),
          `Reference ${ref} — awaiting verification`,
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


    case "balance-reminder":
      return {
        html: shell(
          "Your balance is still outstanding",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `Thank you for your deposit. A balance of <strong>USD $${d.balanceUSD}</strong> remains on your registration, and your tickets are issued once the full fee of USD $${d.totalUSD} is settled.`,
            ) +
            bankingBlock() +
            p(
              "Once you have paid, sign in and upload your proof of payment — the Treasurer Couple will verify it and your tickets will appear in your portal.",
            ) +
            button(`${SITE_URL}/login`, "Upload proof of payment"),
          `USD $${d.balanceUSD} remains on ${ref}`,
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\nA balance of USD $${d.balanceUSD} remains on registration ${ref} (total USD $${d.totalUSD}). Tickets are issued once the full fee is settled.\n\n${PAYMENT_NOTE}\n\nUpload your proof of payment at ${SITE_URL}/login`,
      };

    case "joining-instructions":
      return {
        html: shell(
          "Your conference joining details",
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `We are looking forward to welcoming you to ${CONFERENCE.venue}. Here are the details you will need.`,
            ) +
            detailRows([
              { label: "Dates", value: CONFERENCE.dateLabel },
              { label: "Venue", value: CONFERENCE.venue },
              { label: "Where", value: CONFERENCE.venueRegion },
              ...(d.venue && d.roomNumber
                ? [{ label: "Your room", value: `${d.venue} &middot; ${d.roomNumber}` }]
                : []),
            ]) +
            p("Your tickets and full schedule are in your portal.") +
            button(`${SITE_URL}/dashboard`, "Open my portal"),
          `${CONFERENCE.dateLabel} at ${CONFERENCE.venue}`,
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\nJoining details for ${ref}:\n${CONFERENCE.dateLabel}\n${CONFERENCE.venue}, ${CONFERENCE.venueRegion}\n\nYour tickets and schedule are at ${SITE_URL}/dashboard`,
      };


    case "schedule-published":
      return {
        html: shell(
          "The conference programme is out",
          p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `The full programme for ${CONFERENCE.dateLabel} is now published — sessions, workshops, worship and meal times, across all three days.`,
            ) +
            p(
              "Workshops run in parallel, so it is worth looking through before you arrive and deciding together which ones you want.",
            ) +
            button(`${SITE_URL}/dashboard`, "See the programme"),
          `Sessions and workshops for ${CONFERENCE.dateLabel}`,
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\nThe programme for ${CONFERENCE.dateLabel} is published. Workshops run in parallel, so look through before you arrive.\n\n${SITE_URL}/dashboard`,
      };

    case "conference-reminder":
      return {
        html: shell(
          `${d.daysToGo} days to go`,
          refBlock(ref) +
            p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `We gather at <strong>${CONFERENCE.venue}</strong> in ${d.daysToGo} days. Here is everything in one place.`,
            ) +
            detailRows([
              { label: "Dates", value: CONFERENCE.dateLabel },
              { label: "Venue", value: CONFERENCE.venue },
              { label: "Where", value: CONFERENCE.venueRegion },
              ...(d.venue && d.roomNumber
                ? [{ label: "Your room", value: `${d.venue} &middot; ${d.roomNumber}` }]
                : []),
            ]) +
            p(
              "Bring your tickets — on your phone is fine — along with a Bible, a notebook and something warm for the evenings by the lake.",
            ) +
            button(`${SITE_URL}/dashboard`, "Open my tickets"),
          `${CONFERENCE.venue}, ${CONFERENCE.dateLabel}`,
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\n${d.daysToGo} days until ${CONFERENCE.venue}, ${CONFERENCE.dateLabel}.\nBring your tickets (on your phone is fine), a Bible, a notebook and something warm for the evenings.\n\n${SITE_URL}/dashboard`,
      };

    case "post-conference":
      return {
        html: shell(
          "Thank you for being with us",
          p(`Dear ${d.s1Name} and ${d.s2Name},`) +
            p(
              `Thank you for spending ${CONFERENCE.dateLabel} with us at ${CONFERENCE.venue}. It was a joy to have you.`,
            ) +
            p(
              "Photographs and session recordings from the weekend are now in your portal, and they stay there — you can come back to them whenever you need.",
            ) +
            button(`${SITE_URL}/dashboard`, "View photos and recordings") +
            p(
              "If the weekend was good to you, tell another couple. Most of the couples who come have been invited by someone who went before them.",
            ),
          "Photographs and recordings are in your portal",
        ),
        text: `Dear ${d.s1Name} and ${d.s2Name},\n\nThank you for joining us at ${CONFERENCE.venue}. Photographs and session recordings are now in your portal: ${SITE_URL}/dashboard`,
      };


    case "enquiry-received":
      return {
        html: shell(
          "We have your message",
          refBlock(ref) +
            p(`Dear ${esc(d.name)},`) +
            p(
              `Thank you for getting in touch about <strong>${esc(d.topic)}</strong>. A member of the conference team will reply to this address.`,
            ) +
            p("This is what you sent us:") +
            quoted(String(d.message ?? "")) +
            p(
              `Quote <strong>${ref}</strong> if you need to follow it up.`,
            ),
          "A member of the team will reply shortly",
        ),
        text: `Dear ${d.name},\n\nThank you for getting in touch about ${d.topic}. A member of the team will reply to this address.\n\nYour message:\n${d.message}\n\nReference: ${ref}`,
      };

    case "enquiry-new":
      return {
        html: shell(
          "New enquiry",
          refBlock(ref) +
            detailRows([
              { label: "From", value: esc(d.name) },
              { label: "Email", value: esc(d.email) },
              ...(d.phone ? [{ label: "Phone", value: esc(d.phone) }] : []),
              { label: "Topic", value: esc(d.topic) },
              { label: "Sent from", value: esc(d.source) },
            ]) +
            quoted(String(d.message ?? "")) +
            button(`${SITE_URL}/admin/enquiries`, "Open in the console"),
          `${d.topic} — from ${d.name}`,
        ),
        text: `New enquiry ${ref}\nFrom: ${d.name} <${d.email}>${d.phone ? ` / ${d.phone}` : ""}\nTopic: ${d.topic}\nSent from: ${d.source}\n\n${d.message}\n\nReply in the console: ${SITE_URL}/admin/enquiries`,
      };

    case "sponsor-enquiry-received":
      return {
        html: shell(
          "Thank you for your interest",
          refBlock(ref) +
            p(`Dear ${esc(d.contactName)},`) +
            p(
              `Thank you for your interest in partnering with the ${esc(CONFERENCE.name)} ${CONFERENCE.edition} on behalf of <strong>${esc(d.organisation)}</strong>.`,
            ) +
            p(
              `We have recorded your enquiry at the <strong>${esc(String(d.tier ?? "")).replace(/^./, (c) => c.toUpperCase())}</strong> tier. <strong>A member of the executive will contact you</strong> to discuss what a partnership would look like and agree the detail.`,
            ) +
            p(
              `Quote <strong>${ref}</strong> if you need to follow it up in the meantime.`,
            ),
          "A member of the executive will contact you",
        ),
        text: `Dear ${d.contactName},\n\nThank you for your interest in partnering with the ${CONFERENCE.name} ${CONFERENCE.edition} on behalf of ${d.organisation}.\n\nWe have recorded your enquiry at the ${d.tier} tier. A member of the executive will contact you to discuss what a partnership would look like.\n\nReference: ${ref}`,
      };

    case "sponsor-enquiry-new":
      return {
        html: shell(
          "New sponsorship enquiry",
          refBlock(ref) +
            detailRows([
              { label: "Organisation", value: esc(d.organisation) },
              { label: "Contact", value: esc(d.contactName) },
              { label: "Email", value: esc(d.email) },
              ...(d.phone ? [{ label: "Phone", value: esc(d.phone) }] : []),
              ...(d.website ? [{ label: "Website", value: esc(d.website) }] : []),
              { label: "Tier", value: esc(d.tier) },
              { label: "Logo supplied", value: esc(d.hasLogo) },
            ]) +
            (d.intent ? quoted(String(d.intent)) : "") +
            button(`${SITE_URL}/admin/sponsors`, "Open in the console"),
          `${d.organisation} — ${d.tier} tier`,
        ),
        text: `New sponsorship enquiry ${ref}\nOrganisation: ${d.organisation}\nContact: ${d.contactName} <${d.email}>${d.phone ? ` / ${d.phone}` : ""}\nTier: ${d.tier}\nLogo supplied: ${d.hasLogo}\n\n${d.intent ?? ""}\n\nOpen in the console: ${SITE_URL}/admin/sponsors`,
      };

    case "enquiry-reply":
      return {
        html: shell(
          "A reply from the conference team",
          refBlock(ref) +
            p(`Dear ${esc(d.name)},`) +
            quoted(String(d.reply ?? "")) +
            p(
              "If that answers it, there is nothing more to do. If not, reply to this email and it reaches the same team.",
            ),
          `Reply to your enquiry ${ref}`,
        ),
        text: `Dear ${d.name},\n\n${d.reply}\n\nReply to this email if you need anything further. Reference: ${ref}`,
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

    case "couple-invitation":
      return {
        html: shell(
          "You are invited",
          p(`${d.name ? `Dear ${d.name},` : "Dear friends,"}`) +
            p(
              `A couple who are attending the ${CONFERENCE.shortName} Annual Couples Conference ${CONFERENCE.edition} would like you to join them.`,
            ) +
            p(`<strong>${d.dateLabel}</strong> at ${d.venue}.`) +
            button(String(d.url), "See the conference and register") +
            p(
              "<small>There is no obligation, and the link does not reserve a place — registration does.</small>",
            ),
        ),
        text: `You are invited to the Couples Conference ${CONFERENCE.edition}, ${d.dateLabel} at ${d.venue}. Register: ${d.url}`,
      };

    case "staff-invite": {
      // No password is ever sent, because none exists yet. The link is the
      // only secret here, it works once, and it dies in 72 hours.
      const expires = d.expiresAt
        ? new Date(String(d.expiresAt)).toLocaleString("en-GB", {
            dateStyle: "full",
            timeStyle: "short",
          })
        : "72 hours from now";
      return {
        html: shell(
          "Set up your console account",
          p(`Dear ${d.name},`) +
            p(
              `You have been given a <strong>${d.role}</strong> account on the ${CONFERENCE.shortName} Couples Conference ${CONFERENCE.edition} console.`,
            ) +
            p(
              "Choose your own password using the link below. Nobody else knows it or can see it — not even whoever set up the account.",
            ) +
            button(String(d.inviteUrl), "Set my password") +
            p(
              `<small>The link works once and expires on ${expires}. If it lapses, ask for a new one — it cannot be recovered.</small>`,
            ) +
            p(
              "<small>If you were not expecting this, ignore it and tell the conference office.</small>",
            ),
        ),
        text: `You have a ${d.role} account on the Couples Conference console. Set your password: ${d.inviteUrl} (works once, expires ${expires}).`,
      };
    }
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
