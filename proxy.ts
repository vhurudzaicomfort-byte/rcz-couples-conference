import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Route guard.
 *
 * Next.js 16 renamed `middleware.ts` to `proxy.ts` — see
 * node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md.
 *
 * This runs before the admin console and the couple portal render, so an
 * unauthenticated request is redirected to sign-in rather than being served
 * a page that then fetches data. It verifies the cookie's signature only;
 * route handlers still re-read the account from the database before doing
 * anything privileged, because a token stays valid until it expires even if
 * the account has since been disabled.
 */

const STAFF_COOKIE = "rci_staff";
const COUPLE_COOKIE = "rci_couple";

function secret(): Uint8Array | null {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) return null;
  return new TextEncoder().encode(s);
}

async function valid(token: string | undefined, audience: string) {
  if (!token) return false;
  const key = secret();
  if (!key) return false;
  try {
    await jwtVerify(token, key, {
      issuer: "rci-couples-conference",
      audience,
    });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Admin console
  if (pathname.startsWith("/admin")) {
    if (await valid(request.cookies.get(STAFF_COOKIE)?.value, "staff")) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}&as=staff`;
    return NextResponse.redirect(url);
  }

  // Couple portal
  if (pathname.startsWith("/dashboard")) {
    if (await valid(request.cookies.get(COUPLE_COOKIE)?.value, "couple")) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Only the protected areas. Static assets and the public site are
  // untouched, so nothing here can block CSS, JS or images.
  matcher: ["/admin/:path*", "/dashboard/:path*"],
};
