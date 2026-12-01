"use client";

import { useState } from "react";
import { ShieldCheck, Plus, Mail, Check } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Field } from "@/components/ui/input";
import {
  ROLES,
  TEAM,
  type RoleKey,
  type TeamMember,
} from "@/lib/data/operations";
import { initials, cn } from "@/lib/utils";

export default function AdminRolesPage() {
  const [team, setTeam] = useState<TeamMember[]>(TEAM);
  const [inviting, setInviting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleKey>("registration");

  function invite() {
    setTeam((prev) => [
      ...prev,
      {
        name: name.trim(),
        email: email.trim(),
        role,
        status: "Invited",
        lastActive: "—",
      },
    ]);
    setInviting(false);
    setName("");
    setEmail("");
  }

  function changeRole(email: string, next: RoleKey) {
    setTeam((prev) =>
      prev.map((m) => (m.email === email ? { ...m, role: next } : m)),
    );
  }

  const roleName = (k: RoleKey) => ROLES.find((r) => r.key === k)?.name ?? k;

  return (
    <div>
      <PageHeader
        title="Roles & access"
        description="Who can do what. Every role is scoped to the smallest set of permissions that still lets the person do their job."
        actions={
          <Button variant="brand" size="sm" onClick={() => setInviting((v) => !v)}>
            <Plus className="size-4" /> Invite member
          </Button>
        }
      />

      {inviting && (
        <Card className="mb-6 p-5">
          <h2 className="text-lg font-bold text-navy-900">Invite a member</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <Field label="Full name" htmlFor="inv-name">
              <Input
                id="inv-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Grace Marufu"
              />
            </Field>
            <Field label="Email" htmlFor="inv-email">
              <Input
                id="inv-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.org"
              />
            </Field>
            <Field label="Role" htmlFor="inv-role">
              <Select
                id="inv-role"
                value={role}
                onChange={(e) => setRole(e.target.value as RoleKey)}
              >
                {ROLES.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setInviting(false)}>
              Cancel
            </Button>
            <Button
              variant="brand"
              onClick={invite}
              disabled={!name.trim() || !email.trim()}
            >
              <Mail className="size-4" /> Send invitation
            </Button>
          </div>
        </Card>
      )}

      {/* Team */}
      <Card className="p-0">
        <div className="border-b border-navy-100 p-5">
          <h2 className="text-lg font-bold text-navy-900">Team</h2>
          <p className="mt-0.5 text-sm text-navy-500">
            {team.length} people with access to the admin console.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-left text-xs font-semibold uppercase tracking-wider text-navy-400">
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Last active</th>
              </tr>
            </thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.email} className="border-b border-navy-50 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                        {initials(m.name)}
                      </span>
                      <div>
                        <p className="font-semibold text-navy-900">{m.name}</p>
                        <p className="text-xs text-navy-500">{m.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <Select
                      value={m.role}
                      onChange={(e) =>
                        changeRole(m.email, e.target.value as RoleKey)
                      }
                      aria-label={`Role for ${m.name}`}
                      className="w-52"
                    >
                      {ROLES.map((r) => (
                        <option key={r.key} value={r.key}>
                          {r.name}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-5 py-3">
                    <Badge tone={m.status === "Active" ? "green" : "orange"}>
                      {m.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-navy-600">{m.lastActive}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Role definitions */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {ROLES.map((r) => {
          const count = team.filter((m) => m.role === r.key).length;
          return (
            <Card key={r.key} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-xl",
                      r.key === "super_admin"
                        ? "bg-navy-100 text-navy-800"
                        : "bg-brand-50 text-brand-600",
                    )}
                  >
                    <ShieldCheck className="size-4" />
                  </span>
                  <h3 className="font-bold text-navy-900">{r.name}</h3>
                </div>
                <span className="text-sm font-semibold text-navy-400">
                  {count} assigned
                </span>
              </div>
              <p className="mt-2 text-sm text-navy-500">{r.description}</p>
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                {r.permissions.map((p) => (
                  <li
                    key={p}
                    className="flex items-center gap-1.5 font-mono text-xs text-navy-600"
                  >
                    <Check className="size-3 text-green-600" />
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>

      <p className="mt-6 text-xs text-navy-400">
        Roles shown here describe intent. They become enforced once
        authentication is in place — until then the admin console has no login.
      </p>
    </div>
  );
}
