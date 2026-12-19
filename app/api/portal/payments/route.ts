import { NextResponse } from "next/server";

import { AuthError, requireCouple } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db/client";
import { addCouplePayment } from "@/lib/db/registrations";
import { queueEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * A couple submitting proof of a payment made after registration.
 *
 * The portal already told couples to "upload your proof of payment and the
 * treasurer will verify it here", but there was nowhere to upload it: proof
 * could only ever be attached during registration. A couple paying the
 * balance later, or replacing a slip the treasurer rejected, had no route
 * at all.
 *
 * The amount is what the couple says they paid. It is not trusted — the
 * treasurer confirms the real figure against the slip, which is what
 * payment.confirmed_cents has always been for.
 */

const POP_MAX_BYTES = 5 * 1024 * 1024;
const POP_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

const METHODS = new Set(["BANK_TRANSFER", "ECOCASH"]);

export async function POST(request: Request) {
  let session;
  try {
    session = await requireCouple();
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    throw err;
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Not available." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "That upload was not readable." }, { status: 400 });
  }

  const method = String(form.get("method") ?? "");
  if (!METHODS.has(method)) {
    return NextResponse.json(
      { error: "Choose how you paid.", fieldErrors: { method: "Required" } },
      { status: 422 },
    );
  }

  const amountUSD = Number(form.get("amountUSD"));
  if (!Number.isFinite(amountUSD) || amountUSD <= 0) {
    return NextResponse.json(
      { error: "Enter the amount you paid.", fieldErrors: { amountUSD: "Required" } },
      { status: 422 },
    );
  }

  const reference = String(form.get("reference") ?? "").trim().slice(0, 120);

  const pop = form.get("pop");
  if (!(pop instanceof File) || pop.size === 0) {
    return NextResponse.json(
      { error: "Attach your proof of payment.", fieldErrors: { pop: "Required" } },
      { status: 422 },
    );
  }
  if (pop.size > POP_MAX_BYTES) {
    return NextResponse.json(
      { error: "That file is larger than 5 MB.", fieldErrors: { pop: "Too large" } },
      { status: 413 },
    );
  }
  if (!POP_TYPES.has(pop.type)) {
    return NextResponse.json(
      { error: "Attach a PNG, JPEG, WEBP or PDF.", fieldErrors: { pop: "Unsupported" } },
      { status: 415 },
    );
  }

  // Trust the measured length, not what the browser reported.
  const buffer = Buffer.from(await pop.arrayBuffer());
  if (buffer.byteLength === 0 || buffer.byteLength > POP_MAX_BYTES) {
    return NextResponse.json(
      { error: "That file could not be read.", fieldErrors: { pop: "Invalid" } },
      { status: 422 },
    );
  }

  try {
    const result = await addCouplePayment({
      registrationId: session.sub,
      method: method as "BANK_TRANSFER" | "ECOCASH",
      amountCents: Math.round(amountUSD * 100),
      reference: reference || null,
      pop: {
        filename: pop.name.slice(0, 200),
        mimeType: pop.type,
        sizeBytes: buffer.byteLength,
        data: buffer,
      },
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.reason }, { status: 409 });
    }

    // Same notification the registration route sends, so a late payment
    // reaches the treasurer by the route they already watch.
    await queueEmail({
      to: process.env.TREASURER_EMAIL ?? process.env.ADMIN_EMAIL ?? "",
      subject: `New proof of payment — ${result.ref}`,
      template: "treasurer-new-pop",
      data: {
        ref: result.ref,
        couple: result.couple,
        congregation: result.congregation,
        amountUSD,
        method: method === "ECOCASH" ? "ecocash" : "bank",
      },
    }).catch(() => undefined);

    return NextResponse.json({
      ok: true,
      message: "Received. The treasurer will verify it and your balance will update.",
    });
  } catch (err) {
    console.error("[portal/payments] upload failed:", err);
    return NextResponse.json(
      { error: "We could not save that upload." },
      { status: 500 },
    );
  }
}
