import { NextResponse } from "next/server";
import { z } from "zod";

import { readCoupleSession } from "@/lib/auth";
import { isDatabaseConfigured, queryOne } from "@/lib/db/client";
import { createEnquiry } from "@/lib/db/enquiries";
import { queueEmail } from "@/lib/email";
import { ENQUIRY_EMAIL, ENQUIRY_TOPICS } from "@/lib/conference";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public enquiry intake.
 *
 * Unauthenticated and reachable from the landing page, so it is the easiest
 * endpoint on the site to abuse: it is rate limited per address, the message
 * is length-capped, and nothing the sender writes is ever interpolated into
 * HTML without escaping (see lib/email.ts).
 */

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  topic: z.string().trim().max(60).optional().default("general"),
  message: z.string().trim().min(5).max(4000),
  source: z.enum(["landing", "portal", "help", "admin"]).optional().default("landing"),
});

/**
 * In-memory throttle. It resets on redeploy and is per-instance, so it is a
 * speed bump rather than a wall — enough to stop a bored visitor hammering
 * the form, not a substitute for a real limiter if this ever gets abused.
 */
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_IN_WINDOW = 5;

function throttled(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear(); // never let the map grow without bound
  return recent.length > MAX_IN_WINDOW;
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "We cannot take enquiries just now. Please email us instead." },
      { status: 503 },
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please give your name, a valid email address and your question." },
      { status: 422 },
    );
  }
  const d = parsed.data;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (throttled(`${ip}:${d.email}`)) {
    return NextResponse.json(
      { error: "You have sent several messages already. Give us a little time to reply." },
      { status: 429 },
    );
  }

  // If they are signed in, attach the registration so staff see who is asking
  // without matching email addresses by eye.
  //
  // The session is a signed cookie with a 30-day life, so it can outlive the
  // registration it names — a cancelled booking, or a record removed during
  // setup. Trusting it blindly turns a stale cookie in somebody's browser
  // into a foreign-key violation and a 500 on the public enquiry form, so
  // the registration is confirmed to still exist before it is attached.
  const couple = await readCoupleSession().catch(() => null);
  let registrationId: string | null = null;
  if (couple?.sub) {
    const stillThere = await queryOne<{ id: string }>(
      "SELECT id FROM registration WHERE id = $1",
      [couple.sub],
    ).catch(() => null);
    registrationId = stillThere?.id ?? null;
  }

  const topic =
    ENQUIRY_TOPICS.find((t) => t.value === d.topic)?.value ?? "general";

  const enquiry = await createEnquiry({
    name: d.name,
    email: d.email,
    phone: d.phone,
    topic,
    message: d.message,
    source: d.source,
    registrationId,
  });

  const topicLabel =
    ENQUIRY_TOPICS.find((t) => t.value === topic)?.label ?? "General enquiry";

  // Acknowledge to the sender, and alert the team. Both are best-effort: a
  // mail outage must not lose the enquiry, which is already saved.
  await queueEmail({
    to: d.email,
    subject: `We have your message — ${enquiry.ref}`,
    template: "enquiry-received",
    data: { ref: enquiry.ref, name: d.name, message: d.message, topic: topicLabel },
  }).catch(() => undefined);

  await queueEmail({
    to: ENQUIRY_EMAIL,
    subject: `New enquiry ${enquiry.ref} — ${topicLabel}`,
    template: "enquiry-new",
    data: {
      ref: enquiry.ref,
      name: d.name,
      email: d.email,
      phone: d.phone,
      topic: topicLabel,
      message: d.message,
      source: d.source,
    },
  }).catch(() => undefined);

  return NextResponse.json({ ok: true, ref: enquiry.ref }, { status: 201 });
}
