"use client";

import type { Portal } from "@/lib/use-portal";

/**
 * The couple's ticket, kept on their own device so it opens with no signal.
 *
 * Clevers Lakeside is 300km from Harare and the arrival queue is the worst
 * possible place to discover there is no data. So the ticket is saved; the
 * rest of the portal is not.
 *
 * What is deliberately NOT stored, and why: payments, amounts, balances,
 * email, phone and room number. A phone gets handed to a child, lost, or
 * sold, and anything written here outlives the session that wrote it. A
 * ticket code is shown to a stranger at the gate by design — a payment
 * history and a room number are not, and neither is needed offline.
 *
 * Cleared on sign-out, and removable by the couple from the ticket screen.
 */

const KEY = "rci:ticket:v1";

export type OfflineTicket = {
  ref: string;
  displayName: string;
  s1Name: string;
  s2Name: string;
  tickets: { code: string; personRef: string }[];
  savedAt: string;
};

export function saveOfflineTicket(portal: Portal): OfflineTicket | null {
  // Nothing to save until the treasurer has issued the codes.
  if (!portal.tickets?.length) return null;

  const slice: OfflineTicket = {
    ref: portal.ref,
    displayName: portal.couple.displayName,
    s1Name: portal.couple.s1Name,
    s2Name: portal.couple.s2Name,
    tickets: portal.tickets.map((t) => ({
      code: t.code,
      personRef: t.personRef,
    })),
    savedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(KEY, JSON.stringify(slice));
  } catch {
    // Private browsing, or the quota is full. Offline access is a
    // convenience; losing it must not break the page.
    return null;
  }
  return slice;
}

export function readOfflineTicket(): OfflineTicket | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfflineTicket;
    // A stored shape from an older version is discarded rather than
    // rendered half-empty.
    if (!parsed?.ref || !Array.isArray(parsed.tickets)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearOfflineTicket() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nothing to clear */
  }
}
