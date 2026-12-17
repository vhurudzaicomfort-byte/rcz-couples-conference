import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
  GOOGLE_AUTH_URL,
  clientId,
  codeChallenge,
  isGoogleConfigured,
  randomUrlSafe,
  redirectUri,
} from "@/lib/google-oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GOOGLE_STATE_COOKIE = "rci_g_state";
export const GOOGLE_VERIFIER_COOKIE = "rci_g_verifier";
export const GOOGLE_INTENT_COOKIE = "rci_g_intent";

/**
 * Begins Google sign-in.
 *
 * The state and PKCE verifier are kept in short-lived httpOnly cookies rather
 * than in the URL, so neither is readable by scripts on the page nor left in
 * browser history. State is what ties the callback to this browser: without
 * it, an attacker could feed someone else's authorization code to the
 * callback and land them in the wrong session.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);

  if (!isGoogleConfigured()) {
    return NextResponse.redirect(new URL("/login?error=google-unavailable", url.origin));
  }

  const staff = url.searchParams.get("as") === "staff";
  const next = url.searchParams.get("next");

  const state = randomUrlSafe();
  const verifier = randomUrlSafe(48);

  const auth = new URL(GOOGLE_AUTH_URL);
  auth.searchParams.set("client_id", clientId());
  auth.searchParams.set("redirect_uri", redirectUri(url.origin));
  auth.searchParams.set("response_type", "code");
  auth.searchParams.set("scope", "openid email profile");
  auth.searchParams.set("state", state);
  auth.searchParams.set("code_challenge", await codeChallenge(verifier));
  auth.searchParams.set("code_challenge_method", "S256");
  // Ask for an account every time: shared church computers are common, and a
  // silent sign-in as whoever used the machine last would be worse than an
  // extra click.
  auth.searchParams.set("prompt", "select_account");

  const jar = await cookies();
  const common = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 10,
  };
  jar.set(GOOGLE_STATE_COOKIE, state, common);
  jar.set(GOOGLE_VERIFIER_COOKIE, verifier, common);
  jar.set(
    GOOGLE_INTENT_COOKIE,
    JSON.stringify({
      staff,
      next: next && next.startsWith("/") && !next.startsWith("//") ? next : null,
    }),
    common,
  );

  return NextResponse.redirect(auth);
}
