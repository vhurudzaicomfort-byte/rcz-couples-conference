import "server-only";

import { createRemoteJWKSet, jwtVerify } from "jose";

/**
 * Google sign-in, modelled as *proof of email ownership* rather than as a
 * second account system.
 *
 * Nobody gets an account by signing in with Google. A couple's place at the
 * conference is created by registering and paying; a staff account is created
 * in the console. Google only answers one question — "does this visitor
 * control that mailbox?" — and we then look the address up in our own tables.
 * So there is no path by which an arbitrary Google user can obtain a session
 * here, and no second set of credentials to keep in step.
 */

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

/** Where Google sends the visitor back. Must match the client's registered URI exactly. */
export function redirectUri(origin: string): string {
  return `${origin}/api/auth/google/callback`;
}

export function isGoogleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function clientId(): string {
  const id = process.env.GOOGLE_CLIENT_ID;
  if (!id) throw new Error("GOOGLE_CLIENT_ID is not set.");
  return id;
}

function clientSecret(): string {
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  if (!secret) throw new Error("GOOGLE_CLIENT_SECRET is not set.");
  return secret;
}

/* ============================================================
   PKCE
   ============================================================ */

function base64url(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}

export function randomUrlSafe(bytes = 32): string {
  return base64url(crypto.getRandomValues(new Uint8Array(bytes)));
}

export async function codeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(verifier),
  );
  return base64url(new Uint8Array(digest));
}

/* ============================================================
   Token exchange and verification
   ============================================================ */

const jwks = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export type GoogleIdentity = {
  email: string;
  emailVerified: boolean;
  name?: string;
};

/**
 * Swaps the one-time code for an ID token and verifies it properly:
 * Google's signing keys, the expected issuer, and our own client id as the
 * audience. Skipping any of those would let a token minted for a different
 * application be replayed against this one.
 */
export async function exchangeCodeForIdentity(input: {
  code: string;
  verifier: string;
  origin: string;
}): Promise<GoogleIdentity | null> {
  const body = new URLSearchParams({
    code: input.code,
    client_id: clientId(),
    client_secret: clientSecret(),
    redirect_uri: redirectUri(input.origin),
    grant_type: "authorization_code",
    code_verifier: input.verifier,
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  if (!res.ok) return null;

  const token = (await res.json()) as { id_token?: string };
  if (!token.id_token) return null;

  try {
    const { payload } = await jwtVerify(token.id_token, jwks, {
      issuer: GOOGLE_ISSUERS,
      audience: clientId(),
    });

    const email = typeof payload.email === "string" ? payload.email.toLowerCase() : "";
    if (!email) return null;

    return {
      email,
      // Google sends this as a boolean, but has historically sent the string
      // "true" as well; an unverified address must never satisfy a sign-in.
      emailVerified: payload.email_verified === true || payload.email_verified === "true",
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
  } catch {
    return null;
  }
}
