"use client";

import { useEffect, useState } from "react";

/**
 * The signed-in couple's own record.
 *
 * One fetch shared by every portal screen, so the dashboard, payments,
 * ticket, profile and bookings pages cannot disagree about what a couple
 * has paid or been allocated. Scoped server-side from the session cookie —
 * nothing here is addressable by id.
 */

export type PortalPayment = {
  id: string;
  method: string;
  amountUSD: number;
  confirmedUSD: number | null;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  reference?: string | null;
  createdAt?: string;
  reviewedAt?: string | null;
};

export type Portal = {
  ref: string;
  status: string;
  couple: {
    s1Name: string;
    s2Name: string;
    displayName: string;
    email: string;
    phone: string | null;
    congregation: string;
    city: string | null;
    accommodation: string;
    transport: string;
    dietary: string[];
    registeredAt: string;
  };
  money: {
    totalUSD: number;
    paidUSD: number;
    balanceUSD: number;
    fullySettled: boolean;
  };
  payments: PortalPayment[];
  tickets: { code: string; personRef: string }[];
  room: { venue: string; roomNumber: string; roomType: string | null } | null;
};

export function usePortal() {
  const [data, setData] = useState<Portal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const res = await fetch("/api/portal/me");
        const body = await res.json().catch(() => null);
        if (!live) return;
        if (!res.ok) setError(body?.error ?? "We could not load your registration.");
        else setData(body);
      } catch {
        if (live) setError("We could not reach the server.");
      }
      if (live) setLoading(false);
    })();
    return () => {
      live = false;
    };
  }, []);

  return { data, loading, error };
}
