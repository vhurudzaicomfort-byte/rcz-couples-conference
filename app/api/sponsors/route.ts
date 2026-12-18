import { NextResponse } from "next/server";
import { z } from "zod";

import { isDatabaseConfigured } from "@/lib/db/client";
import { createSponsorEnquiry } from "@/lib/db/sponsors";
import { queueEmail } from "@/lib/email";
import { ENQUIRY_EMAIL } from "@/lib/conference";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public sponsorship enquiry.
 *
 * Unauthenticated and accepts a file, which makes it the most abusable
 * endpoint on the site. Three controls, in order of what they stop:
 *   * the throttle below, for someone hammering the form;
 *   * a hard byte cap read from the uploaded file itself, not from the
 *     Content-Length header, which a client controls and can lie about;
 *   * an allow-list of image types, so the column cannot be used to park
 *     an executable or an HTML file that would run if ever served inline.
 *
 * The record opens at ENQUIRY with no amount. Nobody is published as a
 * sponsor because they filled in a form.
 */

const MAX_LOGO_BYTES = 3 * 1024 * 1024;
const LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

const schema = z.object({
  organisation: z.string().trim().min(2).max(160),
  contactName: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  website: z.string().trim().max(200).optional().default(""),
  tier: z.enum(["platinum", "gold", "silver", "bronze"]),
  intent: z.string().trim().max(2000).optional().default(""),
});

const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_IN_WINDOW = 4;

function throttled(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_IN_WINDOW;
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: `We cannot take sponsorship enquiries just now. Please email ${ENQUIRY_EMAIL}.`,
      },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "We could not read that submission. Please try again." },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse({
    organisation: form.get("organisation"),
    contactName: form.get("contactName"),
    email: form.get("email"),
    phone: form.get("phone") ?? "",
    website: form.get("website") ?? "",
    tier: form.get("tier"),
    intent: form.get("intent") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          "Please give your organisation, a contact name, a valid email address and the tier you are interested in.",
      },
      { status: 422 },
    );
  }
  const input = parsed.data;

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (throttled(`${ip}:${input.email}`)) {
    return NextResponse.json(
      {
        error: `That is a few submissions in a short time. Please email ${ENQUIRY_EMAIL} and we will pick it up.`,
      },
      { status: 429 },
    );
  }

  // ---- Logo, if they sent one ------------------------------------------
  let logo: { filename: string; mime: string; data: Buffer } | null = null;
  const file = form.get("logo");
  if (file instanceof File && file.size > 0) {
    if (!LOGO_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Please upload your logo as a PNG, JPG, WEBP or SVG." },
        { status: 422 },
      );
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    // Measured after reading, because Content-Length is the client's claim.
    if (bytes.byteLength > MAX_LOGO_BYTES) {
      return NextResponse.json(
        { error: "That logo is larger than 3 MB. Please send a smaller file." },
        { status: 413 },
      );
    }
    logo = {
      // Keep the extension for later download, drop any path the browser sent.
      filename: (file.name || "logo").split(/[\\/]/).pop()!.slice(0, 160),
      mime: file.type,
      data: bytes,
    };
  }

  try {
    const sponsor = await createSponsorEnquiry({ ...input, logo });

    // Both sides of the conversation, queued rather than awaited: a mail
    // outage must not lose a sponsorship enquiry that is already stored.
    await queueEmail({
      to: sponsor.email,
      subject: `Your sponsorship enquiry — ${sponsor.ref}`,
      template: "sponsor-enquiry-received",
      data: {
        ref: sponsor.ref,
        organisation: sponsor.organisation,
        contactName: sponsor.contact_name,
        tier: sponsor.tier,
      },
    });
    await queueEmail({
      to: ENQUIRY_EMAIL,
      subject: `New sponsorship enquiry — ${sponsor.organisation}`,
      template: "sponsor-enquiry-new",
      data: {
        ref: sponsor.ref,
        organisation: sponsor.organisation,
        contactName: sponsor.contact_name,
        email: sponsor.email,
        phone: sponsor.phone ?? "",
        website: sponsor.website ?? "",
        tier: sponsor.tier,
        intent: sponsor.intent ?? "",
        hasLogo: logo ? "Yes" : "No",
      },
    });

    return NextResponse.json({ ref: sponsor.ref }, { status: 201 });
  } catch (err) {
    console.error("[sponsors] intake failed:", err);
    return NextResponse.json(
      {
        error: `We could not record that. Please email ${ENQUIRY_EMAIL} and we will pick it up.`,
      },
      { status: 500 },
    );
  }
}
