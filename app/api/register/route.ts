import { NextResponse } from "next/server";
import { z } from "zod";

import { CONFERENCE } from "@/lib/conference";
import { hashPassword, createCoupleSession } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import {
  createRegistration,
  DuplicateEmailError,
  type PaymentMethodDb,
} from "@/lib/db/registrations";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POP_MAX_BYTES = 5 * 1024 * 1024;
const POP_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

/**
 * Validation mirrors the form, but is enforced here as well — the client is
 * the convenient place to catch mistakes, never the place to trust them.
 *
 * Bounded string lengths matter: without a cap, a scripted POST could store
 * megabytes of text per field.
 */
const schema = z.object({
  registeringFor: z.enum(["self", "other"]),
  submitterName: z.string().trim().max(120).optional().default(""),
  submitterPhone: z.string().trim().max(40).optional().default(""),

  email: z.string().trim().toLowerCase().email().max(200),
  phone: z.string().trim().min(5).max(40),
  password: z.string().min(6).max(200),

  s1Name: z.string().trim().min(2).max(120),
  s1Email: z.string().trim().toLowerCase().email().max(200),
  s1Phone: z.string().trim().max(40).optional().default(""),
  s1Dietary: z.string().trim().max(80).default("No restrictions"),

  s2Name: z.string().trim().min(2).max(120),
  s2Email: z.union([z.string().trim().toLowerCase().email().max(200), z.literal("")]).optional().default(""),
  s2Phone: z.string().trim().max(40).optional().default(""),
  s2Dietary: z.string().trim().max(80).default("No restrictions"),

  congregation: z.string().trim().min(2).max(160),
  city: z.string().trim().max(120).optional().default(""),
  workshop: z.string().trim().max(120).optional().default(""),

  accommodation: z.string().trim().min(1).max(80),
  accommodationOther: z.string().trim().max(200).optional().default(""),
  transport: z.string().trim().min(1).max(80),
  transportDetail: z.string().trim().max(200).optional().default(""),

  payOption: z.enum(["full", "deposit"]),
  paymentMethod: z.enum(["bank-transfer", "ecocash"]),
  paymentReference: z.string().trim().max(120).optional().default(""),
  agree: z.union([z.literal("true"), z.literal(true)]),
});

function methodToDb(v: string): PaymentMethodDb {
  return v === "ecocash" ? "ECOCASH" : "BANK_TRANSFER";
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Registration is not open yet — the conference database is still being connected. Please try again shortly.",
        code: "DB_NOT_CONFIGURED",
      },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Could not read the submitted form." },
      { status: 400 },
    );
  }

  const raw = Object.fromEntries(
    Array.from(form.entries()).filter(([, v]) => typeof v === "string"),
  );
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { error: "Please check the highlighted fields.", fieldErrors },
      { status: 422 },
    );
  }
  const d = parsed.data;

  if (d.registeringFor === "other" && (!d.submitterName || !d.submitterPhone)) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: {
          submitterName: d.submitterName ? "" : "Your name is required",
          submitterPhone: d.submitterPhone ? "" : "Your phone number is required",
        },
      },
      { status: 422 },
    );
  }

  // Proof of payment is required for every method, without exception.
  const pop = form.get("pop");
  if (!(pop instanceof File) || pop.size === 0) {
    return NextResponse.json(
      {
        error: "Attach your proof of payment to complete registration.",
        fieldErrors: { pop: "Proof of payment is required" },
      },
      { status: 422 },
    );
  }
  if (pop.size > POP_MAX_BYTES) {
    return NextResponse.json(
      {
        error: "That file is larger than 5 MB.",
        fieldErrors: { pop: "Maximum file size is 5 MB" },
      },
      { status: 413 },
    );
  }
  if (!POP_TYPES.has(pop.type)) {
    return NextResponse.json(
      {
        error: "Attach a PNG, JPEG, WEBP or PDF.",
        fieldErrors: { pop: "Unsupported file type" },
      },
      { status: 415 },
    );
  }

  const popBuffer = Buffer.from(await pop.arrayBuffer());
  // Trust the measured length, not the browser-reported size.
  if (popBuffer.byteLength > POP_MAX_BYTES || popBuffer.byteLength === 0) {
    return NextResponse.json(
      { error: "That file could not be read.", fieldErrors: { pop: "Invalid file" } },
      { status: 422 },
    );
  }

  // The amount is derived from the conference price, never taken from the
  // client — otherwise a couple could post their own total.
  const totalCents = CONFERENCE.priceUSD * 100;
  const amountCents =
    d.payOption === "full" ? totalCents : CONFERENCE.depositUSD * 100;

  try {
    const passwordHash = await hashPassword(d.password);

    const { id, ref } = await createRegistration({
      registration: {
        registeredBy: d.registeringFor === "other" ? "OTHER" : "SELF",
        submitterName: d.submitterName || null,
        submitterPhone: d.submitterPhone || null,
        email: d.email,
        phone: d.phone,
        passwordHash,
        s1Name: d.s1Name,
        s1Email: d.s1Email,
        s1Phone: d.s1Phone || null,
        s1Dietary: d.s1Dietary,
        s2Name: d.s2Name,
        s2Email: d.s2Email || null,
        s2Phone: d.s2Phone || null,
        s2Dietary: d.s2Dietary,
        congregation: d.congregation,
        city: d.city || null,
        workshop: d.workshop || null,
        accommodation: d.accommodation,
        accommodationOther: d.accommodationOther || null,
        transport: d.transport,
        transportDetail: d.transportDetail || null,
        totalCents,
      },
      payment: {
        method: methodToDb(d.paymentMethod),
        amountCents,
        reference: d.paymentReference || null,
      },
      inviteCode: String(form.get("invite") ?? "").trim() || null,
      pop: {
        filename: pop.name.slice(0, 200),
        mimeType: pop.type,
        sizeBytes: popBuffer.byteLength,
        data: popBuffer,
      },
    });

    // Sign the couple straight into their portal.
    await createCoupleSession({ sub: id, ref, email: d.email });

    // Notifications are best-effort: a mail outage must not lose a booking.
    await queueEmail({
      to: d.email,
      template: "registration-received",
      subject: `We have your registration — ${ref}`,
      data: {
        ref,
        s1Name: d.s1Name,
        s2Name: d.s2Name,
        amountUSD: amountCents / 100,
        totalUSD: totalCents / 100,
      },
    }).catch(() => undefined);

    await queueEmail({
      to: process.env.TREASURER_EMAIL ?? process.env.ADMIN_EMAIL ?? "",
      template: "treasurer-new-pop",
      subject: `New proof of payment — ${ref}`,
      data: {
        ref,
        couple: `${d.s1Name} & ${d.s2Name}`,
        congregation: d.congregation,
        amountUSD: amountCents / 100,
        method: d.paymentMethod,
      },
    }).catch(() => undefined);

    return NextResponse.json({ ok: true, ref }, { status: 201 });
  } catch (err) {
    if (err instanceof DuplicateEmailError) {
      return NextResponse.json(
        {
          error: "That email address is already registered.",
          fieldErrors: { email: "Already registered — try signing in instead" },
        },
        { status: 409 },
      );
    }
    console.error("[register] failed:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong saving your registration. Nothing was charged — please try again.",
      },
      { status: 500 },
    );
  }
}
