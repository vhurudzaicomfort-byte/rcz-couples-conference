import { AuthError, requireStaff } from "@/lib/auth";
import { getSponsorAsset } from "@/lib/db/sponsors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Streams a sponsor's logo or proof of payment.
 *
 * Staff only, and never cached: a proof of payment carries bank references.
 * SVGs are sent as a download rather than inline — an SVG is a document that
 * can carry script, and serving one inline from this origin would run it
 * with the admin session's cookies in scope.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireStaff();
    const { id } = await params;

    const file = await getSponsorAsset(id);
    if (!file) return new Response("Not found", { status: 404 });

    const inline = file.mime_type !== "image/svg+xml";
    const body = new Uint8Array(file.data);

    return new Response(body, {
      status: 200,
      headers: {
        "Content-Type": file.mime_type,
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${file.filename.replace(/"/g, "")}"`,
        "Content-Length": String(body.byteLength),
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
        // Belt and braces for the SVG case above.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return new Response(err.message, { status: err.status });
    }
    console.error("[sponsor-asset] failed:", err);
    return new Response("Could not load that file", { status: 500 });
  }
}
