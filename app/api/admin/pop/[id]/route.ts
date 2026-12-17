import { AuthError, requireStaff } from "@/lib/auth";
import { getAttachment } from "@/lib/db/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Streams a proof-of-payment file to the treasurer.
 *
 * These files carry bank references and account details, so the route is
 * staff-only and explicitly never cached. The id is a uuid, which is not
 * guessable, but that is not the control — the session check is.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff("report:read");
    const { id } = await params;

    const file = await getAttachment(id);
    if (!file) {
      return new Response("Not found", { status: 404 });
    }

    const body = new Uint8Array(file.data);
    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": file.mime_type,
        // inline so the treasurer can read it without downloading
        "Content-Disposition": `inline; filename="${file.filename.replace(/"/g, "")}"`,
        "Content-Length": String(body.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return new Response(err.message, { status: err.status });
    }
    console.error("[pop] failed:", err);
    return new Response("Could not load that file", { status: 500 });
  }
}
