"use client";

import { useEffect, useState } from "react";

import type { AdminRole } from "@/lib/permissions";

/**
 * Who is signed in, for the app chrome.
 *
 * Asks the endpoint that matches the area being viewed, so the couple
 * portal shows the couple and the console shows the staff member. Failures
 * are silent on purpose: a header is not worth an error banner, and the
 * caller falls back to a neutral label.
 */
export function useIdentity(role: "attendee" | "admin" | "provider") {
  const [who, setWho] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  // The console menu needs this to stop offering work the API would refuse.
  const [staffRole, setStaffRole] = useState<AdminRole | null>(null);

  useEffect(() => {
    if (role === "provider") return;
    let live = true;

    (async () => {
      try {
        if (role === "attendee") {
          const res = await fetch("/api/portal/me");
          if (!res.ok) return;
          const b = await res.json();
          if (!live) return;
          setWho(b?.couple?.displayName ?? null);
          setEmail(b?.couple?.email ?? null);
        } else {
          const res = await fetch("/api/admin/session");
          if (!res.ok) return;
          const b = await res.json();
          if (!live) return;
          setWho(b?.name ?? b?.email ?? null);
          setEmail(b?.email ?? null);
          setStaffRole((b?.role as AdminRole) ?? null);
        }
      } catch {
        // A header is not worth an error banner.
      }
    })();

    return () => {
      live = false;
    };
  }, [role]);

  return { who, email, staffRole };
}
