"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  AlertCircle,
  ShieldCheck,
  UserCog,
  UserPlus,
  Link2,
  Copy,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ChangePassword } from "@/components/admin/change-password";

/**
 * Staff accounts.
 *
 * A super admin creates an account here and hands over a single-use link.
 * Nobody types a password for somebody else — not the person creating the
 * account, and not this screen. The link is shown once because only its
 * hash is stored, so it cannot be looked up again, only reissued.
 *
 * Any other role sees the same list read-only; the controls are not merely
 * hidden, the API refuses them.
 */

type Staff = {
  id: string;
  email: string;
  name: string | null;
  role: string;
  active: boolean;
  created_at: string;
  last_login_at: string | null;
  pending?: boolean;
};

const ROLES = [
  "SUPER_ADMIN",
  "TREASURER",
  "SECRETARY",
  "LOGISTICS",
  "VIEWER",
] as const;

const ROLE_LABEL: Record<string, string> = {
  SUPER_ADMIN: "Super admin",
  TREASURER: "Treasurer",
  SECRETARY: "Secretary",
  LOGISTICS: "Logistics",
  VIEWER: "Viewer",
};

// Taken from PERMISSIONS in lib/auth.ts. The old copy on this screen listed
// an ADMIN role that does not exist and omitted Secretary and Logistics,
// which are the two doing most of the work.
const ROLE_NOTE: Record<string, string> = {
  SUPER_ADMIN: "Everything, including staff accounts, roles and settings.",
  TREASURER: "Verify and reject payments. Finance reports.",
  SECRETARY: "Edit registrations, print credentials, send communications.",
  LOGISTICS: "Allocate rooms and print credentials.",
  VIEWER: "Read reports. Changes nothing.",
};

export default function RolesPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [myRole, setMyRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canManage = myRole === "SUPER_ADMIN";

  const load = useCallback(async () => {
    try {
      const [sessionRes, staffRes] = await Promise.all([
        fetch("/api/admin/session"),
        fetch("/api/admin/staff"),
      ]);
      const session = await sessionRes.json().catch(() => null);
      setMyRole(session?.role ?? null);

      if (staffRes.ok) {
        const b = await staffRes.json();
        setStaff(b.staff ?? []);
      } else {
        // Not a super admin: fall back to the list every staff member may see.
        const fallback = await fetch("/api/admin/roles");
        const b = await fallback.json().catch(() => null);
        if (!fallback.ok) setError(b?.error ?? "Could not load staff accounts.");
        else setStaff(b.staff ?? []);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Roles & access"
        description="Who can sign in to the console, and what each role can reach."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </Card>
      ) : null}

      {canManage ? <CreateAccount onCreated={load} /> : null}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" aria-hidden />
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4">
            <UserCog className="size-5 text-navy-400" aria-hidden />
            <h2 className="font-bold text-navy-900">
              {staff.length} account{staff.length === 1 ? "" : "s"}
            </h2>
          </div>
          <ul className="divide-y divide-navy-100 border-t border-navy-100">
            {staff.map((s) => (
              <StaffRow
                key={s.id}
                staff={s}
                canManage={canManage}
                onChanged={load}
              />
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-4 p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-navy-400" aria-hidden />
          <div>
            <h2 className="font-bold text-navy-900">What each role can reach</h2>
            <dl className="mt-4 space-y-3">
              {ROLES.map((role) => (
                <div key={role} className="flex flex-wrap items-baseline gap-3">
                  <dt>
                    <Badge tone="navy">{ROLE_LABEL[role]}</Badge>
                  </dt>
                  <dd className="flex-1 text-sm text-navy-600">{ROLE_NOTE[role]}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm text-navy-500">
              Every change here is written to the audit log with who made it.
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

/* ---------------------------------------------------------------- create */

function CreateAccount({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>("TREASURER");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<{ url: string; name: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role }),
      });
      const b = await res.json().catch(() => null);
      if (!res.ok) {
        setError(b?.error ?? "Could not create that account.");
      } else {
        setLink({ url: b.inviteUrl, name });
        setName("");
        setEmail("");
        setOpen(false);
        onCreated();
      }
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <>
      {link ? <InviteLink link={link} onClose={() => setLink(null)} /> : null}

      <Card className="mb-4 p-5">
        {open ? (
          <form onSubmit={submit}>
            <h2 className="font-bold text-navy-900">New staff account</h2>
            <p className="mt-1 text-sm text-navy-500">
              They choose their own password from a link that works once and
              lasts 72 hours. You will not see it.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium text-navy-700">
                Full name
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rev. Excellent Jimmy"
                  required
                  className="mt-1.5"
                />
              </label>
              <label className="text-sm font-medium text-navy-700">
                Email
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="mt-1.5"
                />
              </label>
            </div>

            <label className="mt-3 block text-sm font-medium text-navy-700">
              Role
              <Select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="mt-1.5"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]} — {ROLE_NOTE[r]}
                  </option>
                ))}
              </Select>
            </label>

            {error ? (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-500/15 dark:text-red-300">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>{error}</span>
              </p>
            ) : null}

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
                Cancel
              </Button>
              <Button type="submit" variant="brand" disabled={busy}>
                {busy ? "Creating…" : "Create account"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-navy-900">Add a staff account</h2>
              <p className="text-sm text-navy-500">
                Treasurer, Secretary, Logistics or a read-only viewer.
              </p>
            </div>
            <Button variant="brand" onClick={() => setOpen(true)}>
              <UserPlus className="size-4" aria-hidden /> New account
            </Button>
          </div>
        )}
      </Card>
    </>
  );
}

/* ----------------------------------------------------------- invite link */

function InviteLink({
  link,
  onClose,
}: {
  link: { url: string; name: string };
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <Card className="mb-4 border-brand-200 bg-brand-50/50 p-5 dark:border-brand-500/30 dark:bg-brand-500/10">
      <div className="flex items-start gap-3">
        <Link2 className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-navy-900">
            Send this link to {link.name}
          </h3>
          <p className="mt-1 text-sm text-navy-600">
            It has been emailed too. Only its fingerprint is stored, so this is
            the one time it can be shown — if it is lost, issue a new one.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-brand-200 bg-white px-3 py-2 text-xs text-navy-700 dark:border-brand-500/30 dark:bg-white/5">
              {link.url}
            </code>
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(link.url);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                } catch {
                  /* clipboard refused; the link is on screen to select */
                }
              }}
            >
              {copied ? (
                <>
                  <Check className="size-4" aria-hidden /> Copied
                </>
              ) : (
                <>
                  <Copy className="size-4" aria-hidden /> Copy
                </>
              )}
            </Button>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Done
        </Button>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------- one row */

function StaffRow({
  staff,
  canManage,
  onChanged,
}: {
  staff: Staff;
  canManage: boolean;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/staff/${staff.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not apply that change.");
      else onChanged();
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  async function reissue() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/staff/${staff.id}`, { method: "POST" });
      const b = await res.json().catch(() => null);
      if (!res.ok) setError(b?.error ?? "Could not issue a link.");
      else {
        setLink(b.inviteUrl);
        onChanged();
      }
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  return (
    <li className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-bold text-navy-900">{staff.name || staff.email}</p>
          <p className="truncate text-sm text-navy-500">{staff.email}</p>
          <p className="mt-1 text-xs text-navy-400">
            {staff.last_login_at
              ? `Last signed in ${new Date(staff.last_login_at).toLocaleString("en-GB")}`
              : staff.pending
                ? "Invited — has not set a password yet"
                : "Has never signed in"}
          </p>
        </div>

        {canManage ? (
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={staff.role}
              disabled={busy}
              onChange={(e) => patch({ role: e.target.value })}
              className="w-auto text-sm"
              aria-label={`Role for ${staff.name || staff.email}`}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </Select>
            <Button variant="ghost" size="sm" disabled={busy} onClick={reissue}>
              <Link2 className="size-4" aria-hidden /> New link
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => patch({ active: !staff.active })}
            >
              {staff.active ? "Suspend" : "Restore"}
            </Button>
          </div>
        ) : (
          <div className="text-right">
            <Badge tone={staff.active ? "navy" : "neutral"}>
              {ROLE_LABEL[staff.role] ?? staff.role}
            </Badge>
            {!staff.active ? (
              <p className="mt-1 text-xs text-navy-400">Suspended</p>
            ) : null}
          </div>
        )}
      </div>

      {!staff.active && canManage ? (
        <p className="mt-2 text-xs font-semibold text-orange-600">
          Suspended — cannot sign in
        </p>
      ) : null}

      {error ? (
        <p className="mt-2 flex items-start gap-2 text-sm text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>{error}</span>
        </p>
      ) : null}

      {link ? (
        <p className="mt-2 break-all rounded-lg border border-brand-200 bg-brand-50/60 p-3 text-xs text-navy-700 dark:border-brand-500/30 dark:bg-brand-500/10">
          New link (shown once, any earlier one has stopped working):{" "}
          <code>{link}</code>
        </p>
      ) : null}
    </li>
  );
}
