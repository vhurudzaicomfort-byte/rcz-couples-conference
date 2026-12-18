import "server-only";

import { query, isDatabaseConfigured } from "./client";
import { EDITABLE, fallbackFor } from "@/lib/editable";

/**
 * Editable site text.
 *
 * Read on nearly every public request, so it is cached in process for a
 * short window rather than queried per page. Sixty seconds is the trade: a
 * committee member who fixes a sentence sees it within a minute, and the
 * database is not asked the same question by every visitor.
 *
 * Every read falls back to the code default, so a database that is empty,
 * unreachable or mid-migration renders the site as written rather than
 * rendering blanks.
 */

type Cache = { at: number; values: Map<string, string> };
let cache: Cache | null = null;
const TTL_MS = 60_000;

const KNOWN = new Set(EDITABLE.map((f) => f.key));

export async function siteContent(): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.values;
  if (!isDatabaseConfigured()) return new Map();

  try {
    const rows = await query<{ key: string; value: string }>(
      `SELECT key, value FROM site_content`,
    );
    const values = new Map(
      // Ignore any key no field declares: the registry decides what exists,
      // so a stale row from a removed field can never reappear on a page.
      rows.filter((r) => KNOWN.has(r.key)).map((r) => [r.key, r.value]),
    );
    cache = { at: Date.now(), values };
    return values;
  } catch {
    // Never let a content lookup take a page down.
    return cache?.values ?? new Map();
  }
}

/** One field, with its code default behind it. */
export async function text(key: string): Promise<string> {
  const v = (await siteContent()).get(key);
  return v && v.trim() ? v : fallbackFor(key);
}

export async function saveContent(
  entries: { key: string; value: string }[],
  actorId: string | null,
): Promise<void> {
  for (const e of entries) {
    if (!KNOWN.has(e.key)) continue;
    const value = e.value.trim();
    if (!value) {
      // Clearing restores the code default rather than storing an empty
      // string, so "reset this back" needs no separate button.
      await query(`DELETE FROM site_content WHERE key = $1`, [e.key]);
      continue;
    }
    await query(
      `INSERT INTO site_content (key, value, updated_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE
         SET value = EXCLUDED.value,
             updated_by = EXCLUDED.updated_by,
             updated_at = now()`,
      [e.key, value, actorId],
    );
  }
  cache = null;
}
