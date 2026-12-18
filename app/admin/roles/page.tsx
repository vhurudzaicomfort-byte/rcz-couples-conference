"use client";

import { useEffect, useState } from "react";
import { Loader2, AlertCircle, ShieldCheck, UserCog } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChangePassword } from "@/components/admin/change-password";

/**
 * Staff accounts.
 *
 * Read-only here. Creating and removing staff is a deliberate act that
 * should leave a trail, and the fixture this replaces implied an
 * invite-and-remove flow that did not exist — buttons that did nothing on a
 * screen about who can see couples' bank details.
 */
type Staff = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
};

const ROLE_NOTE: Record<string, string> = {
  SUPER_ADMIN: "Full access, including staff accounts and settings.",
  ADMIN: "Registrations, rooming, credentials and communications.",
  TREASURER: "Payments and proof of payment, plus finance reports.",
  VIEWER: "Read-only access to reports.",
};

export default function RolesPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/roles");
        const b = await res.json().catch(() => null);
        if (!res.ok) setError(b?.error ?? "Could not load staff accounts.");
        else setStaff(b.staff ?? []);
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Roles & access"
        description="Who can sign in to the console, and what each role can reach."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4">
            <UserCog className="size-5 text-navy-400" />
            <h2 className="font-bold text-navy-900">
              {staff.length} account{staff.length === 1 ? "" : "s"}
            </h2>
          </div>
          <ul className="divide-y divide-navy-100 border-t border-navy-100">
            {staff.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-navy-900">{s.name || s.email}</p>
                  <p className="truncate text-sm text-navy-500">{s.email}</p>
                  <p className="mt-1 text-xs text-navy-400">
                    {s.last_login_at
                      ? `Last signed in ${new Date(s.last_login_at).toLocaleString("en-GB")}`
                      : "Has never signed in"}
                  </p>
                </div>
                <div className="text-right">
                  <Badge tone={s.active ? "navy" : "neutral"}>{s.role}</Badge>
                  {!s.active ? (
                    <p className="mt-1 text-xs text-navy-400">Disabled</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-4 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-navy-400" />
          <div>
            <h2 className="font-bold text-navy-900">What each role can reach</h2>
            <dl className="mt-4 space-y-3">
              {Object.entries(ROLE_NOTE).map(([role, note]) => (
                <div key={role} className="flex flex-wrap items-baseline gap-3">
                  <dt>
                    <Badge tone="navy">{role}</Badge>
                  </dt>
                  <dd className="flex-1 text-sm text-navy-600">{note}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-navy-500">
              Accounts are created and removed by a super admin directly, so
              every change is deliberate and leaves a record.
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-4">
        <ChangePassword />
      </div>
    </div>
  );
}
