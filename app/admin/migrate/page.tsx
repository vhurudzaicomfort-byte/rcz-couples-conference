"use client";

import { useEffect, useState } from "react";
import { Database, Check, Loader2, AlertCircle, Play } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Status = { id: string; applied: boolean; appliedAt: string | null };
type Result = { id: string; status: "applied" | "skipped"; error?: string };

/**
 * Database updates.
 *
 * Written for a church office, not a release engineer: it says what is
 * outstanding in plain words and applies it with one button. Running it
 * twice is safe, which is stated on the page so nobody has to wonder.
 */
export default function MigratePage() {
  const [status, setStatus] = useState<Status[]>([]);
  const [results, setResults] = useState<Result[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/admin/migrate");
      if (!res.ok) {
        const b = await res.json().catch(() => null);
        setError(b?.error ?? "Could not read the database state.");
      } else {
        setStatus((await res.json()).migrations ?? []);
        setError(null);
      }
    } catch {
      setError("Could not reach the server.");
    }
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function apply() {
    setRunning(true);
    setResults(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/migrate", { method: "POST" });
      const body = await res.json().catch(() => null);
      if (body?.results) setResults(body.results);
      if (!res.ok && !body?.results) setError(body?.error ?? "Update failed.");
      await load();
    } catch {
      setError("Could not reach the server.");
    }
    setRunning(false);
  }

  const pending = status.filter((s) => !s.applied);

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Database updates"
        description="Applies any structural changes a new release needs. Safe to run more than once — anything already applied is skipped."
      />

      {error ? (
        <Card className="mb-4 flex items-start gap-3 border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          {error}
        </Card>
      ) : null}

      <Card className="p-6">
        {loading ? (
          <div className="flex items-center justify-center py-8 text-navy-500">
            <Loader2 className="size-5 animate-spin" />
            <span className="ml-2 text-sm">Checking…</span>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Database className="size-5" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-navy-900">
                  {pending.length === 0
                    ? "The database is up to date"
                    : `${pending.length} update${pending.length === 1 ? "" : "s"} outstanding`}
                </p>
                <p className="mt-1 text-sm text-navy-500">
                  {pending.length === 0
                    ? "Nothing to apply."
                    : "Apply these before using the features in the latest release."}
                </p>
              </div>
            </div>

            <ul className="mt-6 divide-y divide-navy-100 border-y border-navy-100">
              {status.map((s) => (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  {s.applied ? (
                    <Check className="size-4 shrink-0 text-green-600" />
                  ) : (
                    <span className="size-4 shrink-0 rounded-full border-2 border-dashed border-navy-300" />
                  )}
                  <span className="flex-1 font-mono text-sm text-navy-800">{s.id}</span>
                  {s.applied ? (
                    <Badge tone="green">applied</Badge>
                  ) : (
                    <Badge tone="orange">outstanding</Badge>
                  )}
                </li>
              ))}
            </ul>

            <Button
              variant="brand"
              className="mt-6"
              onClick={() => void apply()}
              disabled={running || pending.length === 0}
            >
              {running ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Play className="size-4" />
              )}
              {running ? "Applying…" : "Apply updates"}
            </Button>

            {results ? (
              <div className="mt-5 rounded-xl bg-navy-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-500">
                  Result
                </p>
                <ul className="mt-2 space-y-1.5">
                  {results.map((r) => (
                    <li key={r.id} className="text-sm">
                      <span className="font-mono text-navy-800">{r.id}</span>{" "}
                      {r.error ? (
                        <span className="text-red-700">failed — {r.error}</span>
                      ) : (
                        <span className="text-navy-600">{r.status}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}
