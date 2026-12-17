import { Pool, type PoolClient, type QueryResultRow } from "pg";

/**
 * PostgreSQL connection pool.
 *
 * The database runs on the GoDaddy VPS and the app runs on Vercel, so every
 * connection crosses the public internet. TLS is therefore not optional.
 *
 * Verification policy, in order of preference:
 *   1. DATABASE_CA_CERT set  — verify the server against our own CA. This is
 *      what the VPS setup script provisions and what production should use.
 *   2. DATABASE_SSL=relaxed  — encrypt but do not verify. Usable for a first
 *      smoke test; it leaves the connection open to interception, so the app
 *      warns loudly and refuses it in production.
 *   3. DATABASE_SSL=off      — plaintext. Local development only.
 *
 * In serverless the module is re-evaluated per cold start but kept warm
 * between invocations, so the pool is cached on globalThis to avoid opening a
 * new pool for every request.
 */

const connectionString = process.env.DATABASE_URL;

function buildSsl() {
  const mode = (process.env.DATABASE_SSL ?? "").toLowerCase();
  const ca = process.env.DATABASE_CA_CERT;

  if (ca && ca.trim()) {
    return { ca: ca.replace(/\\n/g, "\n"), rejectUnauthorized: true };
  }
  if (mode === "off" || mode === "disable" || mode === "false") {
    return undefined;
  }
  if (mode === "relaxed" || mode === "no-verify") {
    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_RELAXED_DB_TLS) {
      throw new Error(
        "DATABASE_SSL=relaxed is not permitted in production. " +
          "Set DATABASE_CA_CERT to the VPS CA certificate, or set " +
          "ALLOW_RELAXED_DB_TLS=1 to accept an unverified connection.",
      );
    }
    return { rejectUnauthorized: false };
  }
  // Default: verify against the system trust store.
  return { rejectUnauthorized: true };
}

function createPool(): Pool {
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. The app cannot store registrations without it.",
    );
  }
  return new Pool({
    connectionString,
    ssl: buildSsl(),
    // Serverless: many short-lived instances, so keep each pool small.
    max: Number(process.env.DATABASE_POOL_MAX ?? 3),
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 8_000,
    // Never let one slow query hold a connection forever.
    statement_timeout: 15_000,
    query_timeout: 15_000,
  });
}

const globalForPg = globalThis as unknown as { __rciPool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.__rciPool) {
    const pool = createPool();
    // A pool error (server restart, network blip) must not crash the process.
    pool.on("error", (err) => {
      console.error("[db] idle client error:", err.message);
    });
    globalForPg.__rciPool = pool;
  }
  return globalForPg.__rciPool;
}

/** True when a database is configured at all. Lets the UI degrade honestly. */
export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const res = await getPool().query<T>(text, params as never);
  return res.rows;
}

/** Returns the first row, or null. */
export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[],
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

/**
 * Runs `fn` inside a transaction, rolling back on any throw.
 *
 * Payment verification writes to payment, registration and credential
 * together; a partial write there would mean a couple marked paid with no
 * ticket, or a ticket with no payment. Those must move as one.
 */
export async function transaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // The connection is already broken; the pool will discard it.
    }
    throw err;
  } finally {
    client.release();
  }
}
