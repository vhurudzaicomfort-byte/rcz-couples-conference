import "server-only";

import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

/**
 * Session handling for both audiences:
 *   - staff  (admin console: treasurer, secretary, logistics, …)
 *   - couple (their own portal)
 *
 * Sessions are stateless signed JWTs in httpOnly cookies. There is no session
 * table to keep in step, and `proxy.ts` can verify the signature at the edge
 * without a database round trip on every request.
 *
 * The trade-off: a token stays valid until it expires even if the account is
 * disabled. Lifetimes are therefore short (8h staff, 30d couple) and every
 * route handler that performs a privileged action re-reads the account from
 * the database rather than trusting the token's claims alone.
 */

export const STAFF_COOKIE = "rci_staff";
export const COUPLE_COOKIE = "rci_couple";

const STAFF_MAX_AGE = 60 * 60 * 8; // 8 hours
const COUPLE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/**
 * The roles, in descending order of reach. Kept as a const array rather
 * than a bare union so the API can validate against it and the console can
 * render it without either drifting from the other.
 */
export const ADMIN_ROLES = [
  "SUPER_ADMIN",
  "TREASURER",
  "SECRETARY",
  "LOGISTICS",
  "VIEWER",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export type StaffSession = {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
};

export type CoupleSession = {
  sub: string;
  ref: string;
  email: string;
};

/* ============================================================
   Secret
   ============================================================ */

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "AUTH_SECRET is missing or too short (need at least 32 characters). " +
        "Generate one with: openssl rand -base64 48",
    );
  }
  return new TextEncoder().encode(secret);
}

/** True when sessions can be issued at all. */
export function isAuthConfigured(): boolean {
  const s = process.env.AUTH_SECRET;
  return Boolean(s && s.length >= 32);
}

/* ============================================================
   Passwords
   ============================================================ */

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hash);
  } catch {
    return false;
  }
}

/**
 * Compares against a dummy hash so a missing account costs the same time as a
 * wrong password. Without this, response timing tells an attacker which email
 * addresses are registered.
 */
const DUMMY_HASH = "$2b$12$C6UzMDM.H6dfI/f/IKcEe.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

export async function verifyPasswordConstantTime(
  plain: string,
  hash: string | null | undefined,
): Promise<boolean> {
  if (!hash) {
    await bcrypt.compare(plain, DUMMY_HASH).catch(() => false);
    return false;
  }
  return verifyPassword(plain, hash);
}

/* ============================================================
   Tokens
   ============================================================ */

async function sign(
  payload: Record<string, unknown>,
  audience: string,
  maxAgeSeconds: number,
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer("rci-couples-conference")
    .setAudience(audience)
    .setExpirationTime(`${maxAgeSeconds}s`)
    .sign(secretKey());
}

async function verify<T>(token: string, audience: string): Promise<T | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: "rci-couples-conference",
      audience,
    });
    return payload as T;
  } catch {
    return null;
  }
}

/* ============================================================
   Staff session
   ============================================================ */

export async function createStaffSession(session: StaffSession): Promise<void> {
  const token = await sign({ ...session }, "staff", STAFF_MAX_AGE);
  const jar = await cookies();
  jar.set(STAFF_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: STAFF_MAX_AGE,
  });
}

export async function readStaffSession(): Promise<StaffSession | null> {
  const jar = await cookies();
  const token = jar.get(STAFF_COOKIE)?.value;
  if (!token) return null;
  return verify<StaffSession>(token, "staff");
}

export async function destroyStaffSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(STAFF_COOKIE);
}

/* ============================================================
   Couple session
   ============================================================ */

export async function createCoupleSession(
  session: CoupleSession,
): Promise<void> {
  const token = await sign({ ...session }, "couple", COUPLE_MAX_AGE);
  const jar = await cookies();
  jar.set(COUPLE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COUPLE_MAX_AGE,
  });
}

export async function readCoupleSession(): Promise<CoupleSession | null> {
  const jar = await cookies();
  const token = jar.get(COUPLE_COOKIE)?.value;
  if (!token) return null;
  return verify<CoupleSession>(token, "couple");
}

export async function destroyCoupleSession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COUPLE_COOKIE);
}

/* ============================================================
   Authorisation
   ============================================================ */

/** Which roles may perform each privileged action. */
export const PERMISSIONS = {
  "payment:verify": ["SUPER_ADMIN", "TREASURER"],
  "payment:reject": ["SUPER_ADMIN", "TREASURER"],
  "registration:edit": ["SUPER_ADMIN", "SECRETARY"],
  "registration:cancel": ["SUPER_ADMIN"],
  "room:allocate": ["SUPER_ADMIN", "LOGISTICS"],
  "credential:print": ["SUPER_ADMIN", "SECRETARY", "LOGISTICS"],
  "comms:send": ["SUPER_ADMIN", "SECRETARY"],
  "user:manage": ["SUPER_ADMIN"],
  "report:read": [
    "SUPER_ADMIN",
    "TREASURER",
    "SECRETARY",
    "LOGISTICS",
    "VIEWER",
  ],
} as const satisfies Record<string, readonly AdminRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: AdminRole, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly AdminRole[]).includes(role);
}

/**
 * Asserts a staff session holding `permission`.
 * Throws {@link AuthError}, which route handlers turn into 401/403.
 */
export class AuthError extends Error {
  constructor(
    message: string,
    readonly status: 401 | 403,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function requireStaff(
  permission?: Permission,
): Promise<StaffSession> {
  const session = await readStaffSession();
  if (!session) throw new AuthError("Not signed in", 401);
  if (permission && !can(session.role, permission)) {
    throw new AuthError(
      `Your role (${session.role}) cannot perform this action`,
      403,
    );
  }
  return session;
}

export async function requireCouple(): Promise<CoupleSession> {
  const session = await readCoupleSession();
  if (!session) throw new AuthError("Not signed in", 401);
  return session;
}
