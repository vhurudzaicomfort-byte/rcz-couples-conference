"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Loader2, AlertCircle, IdCard, CheckCircle2, Printer } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Issued credentials, and who has checked in.
 *
 * Previously a fixture of invented lanyards. On the day this is the screen
 * someone stands at a door with, so an invented row is a person waved
 * through who never registered.
 */
type Row = {
  code: string;
  person_ref: string;
  person_name: string;
  ref: string;
  couple: string;
  congregation: string;
  issued_at: string;
  checked_in_at: string | null;
};

export default function CredentialsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/credentials");
        const b = await res.json().catch(() => null);
        if (!res.ok) setError(b?.error ?? "Could not load credentials.");
        else setRows(b.credentials ?? []);
      } catch {
        setError("Could not reach the server.");
      }
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter(
      (r) =>
        r.person_name?.toLowerCase().includes(s) ||
        r.couple.toLowerCase().includes(s) ||
        r.ref.toLowerCase().includes(s) ||
        r.code.toLowerCase().includes(s),
    );
  }, [rows, q]);

  const checkedIn = rows.filter((r) => r.checked_in_at).length;

  return (
    <div>
      <PageHeader
        title="Lanyards & wristbands"
        description="Every credential issued, and who has arrived."
        actions={
          rows.length > 0 ? (
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" /> Print
            </Button>
          ) : null
        }
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Issued
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{rows.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Checked in
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">{checkedIn}</p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-navy-400">
            Still expected
          </p>
          <p className="mt-2 text-3xl font-extrabold text-navy-900">
            {rows.length - checkedIn}
          </p>
        </Card>
      </div>

      <Card className="mt-4 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-navy-400" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, couple, reference or code…"
            className="pl-10"
            aria-label="Search credentials"
          />
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-navy-500">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="mt-4 px-6 py-14 text-center">
          <IdCard className="mx-auto size-8 text-navy-300" />
          <p className="mt-3 font-semibold text-navy-800">
            {rows.length === 0 ? "No credentials issued yet" : "Nothing matches that search"}
          </p>
          <p className="mt-1 text-sm text-navy-500">
            {rows.length === 0
              ? "Credentials are issued automatically once a couple's payment is verified in full."
              : "Try a different term."}
          </p>
        </Card>
      ) : (
        <Card className="mt-4 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead>
                <tr className="text-xs font-semibold uppercase tracking-wide text-navy-400">
                  <th className="px-5 py-3">Person</th>
                  <th className="px-5 py-3">Couple</th>
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100 border-t border-navy-100">
                {filtered.map((r) => (
                  <tr key={r.code} className="transition-colors hover:bg-navy-50/60">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-navy-900">{r.person_name}</p>
                      <p className="text-xs text-navy-400">{r.congregation}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-sm text-navy-700">{r.couple}</p>
                      <p className="text-xs text-navy-400">{r.ref}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-sm text-navy-700">
                      {r.code}
                    </td>
                    <td className="px-5 py-3.5">
                      {r.checked_in_at ? (
                        <Badge tone="green">
                          <CheckCircle2 className="size-3.5" /> Checked in
                        </Badge>
                      ) : (
                        <Badge tone="navy">Issued</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
